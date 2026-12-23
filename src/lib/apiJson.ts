export interface SafeApiResult<T> {
  ok: boolean;
  status: number;
  isHtmlFallback: boolean;
  data: T | null;
  errorMessage?: string;
}

export async function parseApiJson<T = Record<string, unknown>>(
  res: Response,
): Promise<SafeApiResult<T>> {
  const raw = await res.text();
  const trimmed = raw.trimStart();
  if (trimmed.startsWith('<')) {
    return {
      ok: false,
      status: res.status,
      isHtmlFallback: true,
      data: null,
      errorMessage: 'Local API server is offline; using saved browser storage.',
    };
  }
  if (!trimmed) {
    return {
      ok: res.ok,
      status: res.status,
      isHtmlFallback: false,
      data: {} as T,
    };
  }
  try {
    const parsed = JSON.parse(trimmed) as T;
    return {
      ok: res.ok,
      status: res.status,
      isHtmlFallback: false,
      data: parsed,
    };
  } catch {
    return {
      ok: false,
      status: res.status,
      isHtmlFallback: false,
      data: null,
      errorMessage: `Invalid server response (HTTP ${res.status}).`,
    };
  }
}

// Browser-local WebCrypto fallback helpers when static Vite server runs without Express backend
export interface BrowserStoredUser {
  id: string;
  email: string;
  displayName: string;
  role: 'admin' | 'user';
  salt: string;
  passwordHash: string;
  mustChangePassword: boolean;
  isActive: boolean;
  photoUrl: string;
  bio: string;
  notifyNewsletter: boolean;
  notifyCommentReplies: boolean;
  createdAt: string;
}

const BROWSER_USERS_KEY = 'nam_browser_local_users_v1';
const BROWSER_SESSION_PREFIX = 'browser_local:';

export function isBrowserSessionToken(token: string | null | undefined): boolean {
  return Boolean(token && token.startsWith(BROWSER_SESSION_PREFIX));
}

export function getBrowserUsers(): BrowserStoredUser[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(BROWSER_USERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as BrowserStoredUser[]) : [];
  } catch {
    return [];
  }
}

function saveBrowserUsers(users: BrowserStoredUser[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(BROWSER_USERS_KEY, JSON.stringify(users));
  } catch {
    // ignore storage limits
  }
}

export async function hashBrowserPassword(password: string, existingSalt?: string): Promise<{ salt: string; hash: string }> {
  const salt =
    existingSalt ||
    Array.from(crypto.getRandomValues(new Uint8Array(16)))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  const data = new TextEncoder().encode(`${salt}:${password}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  const hash = Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return { salt, hash };
}

export function makeBrowserSessionToken(email: string): string {
  return `${BROWSER_SESSION_PREFIX}${btoa(unescape(encodeURIComponent(email.toLowerCase())))}`;
}

export function getBrowserUserFromToken(token: string): BrowserStoredUser | null {
  if (!isBrowserSessionToken(token)) return null;
  try {
    const encoded = token.slice(BROWSER_SESSION_PREFIX.length);
    const email = decodeURIComponent(escape(atob(encoded))).toLowerCase();
    return getBrowserUsers().find((u) => u.email.toLowerCase() === email && u.isActive) || null;
  } catch {
    return null;
  }
}

export async function registerBrowserUser(
  displayName: string,
  email: string,
  password: string,
): Promise<{ token: string; user: BrowserStoredUser }> {
  const users = getBrowserUsers();
  const normalized = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
    throw new Error('Please provide a valid email address.');
  }
  if (!password || password.length < 8) {
    throw new Error('Password must be at least 8 characters long.');
  }
  if (users.some((u) => u.email.toLowerCase() === normalized)) {
    throw new Error('An account with this email already exists.');
  }
  const { salt, hash } = await hashBrowserPassword(password);
  const newUser: BrowserStoredUser = {
    id: `usr_${Math.random().toString(36).slice(2, 10)}`,
    email: normalized,
    displayName: displayName.trim().slice(0, 80) || 'Member',
    role: 'user',
    salt,
    passwordHash: hash,
    mustChangePassword: false,
    isActive: true,
    photoUrl: '',
    bio: '',
    notifyNewsletter: true,
    notifyCommentReplies: true,
    createdAt: new Date().toISOString(),
  };
  users.push(newUser);
  saveBrowserUsers(users);
  return { token: makeBrowserSessionToken(normalized), user: newUser };
}

export async function loginBrowserUser(
  email: string,
  password: string,
): Promise<{ token: string; user: BrowserStoredUser }> {
  const users = getBrowserUsers();
  const normalized = email.trim().toLowerCase();
  const found = users.find((u) => u.email.toLowerCase() === normalized);
  if (!found) {
    throw new Error('Invalid email or password.');
  }
  const { hash } = await hashBrowserPassword(password, found.salt);
  if (hash !== found.passwordHash) {
    throw new Error('Invalid email or password.');
  }
  if (!found.isActive) {
    throw new Error('Your account has been deactivated.');
  }
  return { token: makeBrowserSessionToken(normalized), user: found };
}

export async function updateBrowserUserPassword(
  token: string,
  currentPassword: string,
  newPassword: string,
): Promise<BrowserStoredUser> {
  const current = getBrowserUserFromToken(token);
  if (!current) throw new Error('Session expired.');
  const { hash: checkHash } = await hashBrowserPassword(currentPassword, current.salt);
  if (checkHash !== current.passwordHash) {
    throw new Error('Current password is incorrect.');
  }
  if (newPassword.length < 8) {
    throw new Error('New password must be at least 8 characters.');
  }
  const { salt, hash } = await hashBrowserPassword(newPassword);
  const users = getBrowserUsers().map((u) =>
    u.email === current.email
      ? { ...u, salt, passwordHash: hash, mustChangePassword: false }
      : u,
  );
  saveBrowserUsers(users);
  return users.find((u) => u.email === current.email)!;
}

export function updateBrowserUserProfile(
  token: string,
  updates: Partial<Pick<BrowserStoredUser, 'displayName' | 'bio' | 'photoUrl' | 'notifyNewsletter' | 'notifyCommentReplies'>>,
): BrowserStoredUser {
  const current = getBrowserUserFromToken(token);
  if (!current) throw new Error('Session expired.');
  const users = getBrowserUsers().map((u) =>
    u.email === current.email ? { ...u, ...updates } : u,
  );
  saveBrowserUsers(users);
  return users.find((u) => u.email === current.email)!;
}

export interface FallbackYoutubeResult {
  ok: boolean;
  channelId?: string;
  channelHandle?: string;
  channelUrl?: string;
  channelInfo?: {
    title?: string;
    description?: string;
    avatarUrl?: string;
    handle?: string;
    channelUrl?: string;
  };
  videos: Array<{
    id: string;
    title: string;
    youtubeUrl: string;
    videoId: string;
    category: string;
    description: string;
    publishedAt: string;
    duration: string;
    thumbnailUrl: string;
    featured: boolean;
  }>;
}

const KNOWN_CHANNEL_IDS: Record<
  string,
  { channelId: string; title: string; avatarUrl: string; description: string }
> = {
  '@anamztechzone': {
    channelId: 'UC4faJbtqm23KFLH0dUCYV8Q',
    title: 'Anamz Tech Zone',
    avatarUrl:
      'https://yt3.googleusercontent.com/eu45uvAOt3Y0OXZq7tNuf0bZLtBICnmN4gnKzgOkt9KUJAR3XWwd_69oe7TCHE6cUQR3G9NWnw=s900-c-k-c0x00ffffff-no-rj',
    description:
      'Anamz Tech Zone (ATZ) — technology tips, tricks, tutorials, mobile software guides, and tech problem solutions.',
  },
};

export async function syncYouTubeClientFallback(
  channelUrl: string,
  channelHandle: string,
): Promise<FallbackYoutubeResult | null> {
  const cleanHandle = (channelHandle || '').trim().toLowerCase();
  const urlChannelMatch = channelUrl.match(/youtube\.com\/channel\/(UC[a-zA-Z0-9_-]{20,30})/i);
  const urlHandleMatch = channelUrl.match(/youtube\.com\/(@[a-zA-Z0-9._-]+)/i);
  const resolvedHandle = urlHandleMatch?.[1]?.toLowerCase() || cleanHandle;
  const known = KNOWN_CHANNEL_IDS[resolvedHandle];
  const channelId = urlChannelMatch?.[1] || known?.channelId || '';
  if (!channelId) return null;

  try {
    const rssUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(channelId)}`;
    const res = await fetch(
      `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(rssUrl)}`,
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      status?: string;
      feed?: { title?: string; image?: string; description?: string };
      items?: Array<{
        title?: string;
        link?: string;
        pubDate?: string;
        description?: string;
        thumbnail?: string;
      }>;
    };
    if (data.status !== 'ok' || !Array.isArray(data.items) || data.items.length === 0) {
      return null;
    }

    const title = data.feed?.title || known?.title || resolvedHandle || 'YouTube Channel';
    const videos = data.items
      .map((item, idx) => {
        const link = item.link || '';
        const vidMatch = link.match(/[?&]v=([a-zA-Z0-9_-]{6,20})/);
        const videoId = vidMatch?.[1] || '';
        if (!videoId) return null;
        return {
          id: `yt_${videoId}`,
          title: item.title || `${title} Video`,
          youtubeUrl: `https://www.youtube.com/watch?v=${videoId}`,
          videoId,
          category: title,
          description: (item.description || '').replace(/<[^>]+>/g, ' ').trim().slice(0, 260),
          publishedAt: (item.pubDate || '').slice(0, 10),
          duration: 'YouTube',
          thumbnailUrl: item.thumbnail || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
          featured: idx < 2,
        };
      })
      .filter((v): v is NonNullable<typeof v> => Boolean(v));

    if (videos.length === 0) return null;

    return {
      ok: true,
      channelId,
      channelHandle: resolvedHandle || channelHandle,
      channelUrl:
        channelUrl || `https://www.youtube.com/${resolvedHandle || `channel/${channelId}`}`,
      channelInfo: {
        title,
        description: data.feed?.description || known?.description || '',
        avatarUrl: data.feed?.image || known?.avatarUrl || '',
        handle: resolvedHandle || channelHandle,
        channelUrl: channelUrl || `https://www.youtube.com/${resolvedHandle}`,
      },
      videos,
    };
  } catch {
    return null;
  }
}

