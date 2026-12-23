import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  DEFAULT_BIOGRAPHY_CONFIG,
  DEFAULT_BLOG_POSTS,
  DEFAULT_ECOMMERCE_CONFIG,
  DEFAULT_HOMEPAGE_CONFIG,
  DEFAULT_MAIN_CONFIG,
  DEFAULT_MEDIA_ASSETS,
  DEFAULT_PROJECTS,
  DEFAULT_SEO_CONFIG,
  DEFAULT_SKILLS,
  DEFAULT_THEME_BACKGROUNDS,
  DEFAULT_VIDEOS_CONFIG,
} from '../data/seedData';
import { DEFAULT_CMS_PAGES } from '../data/defaultCmsPages';
import { normalizeThemeId } from '../context/ThemeContext';
import { isBrowserSessionToken, parseApiJson } from '../lib/apiJson';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import type {
  BiographyConfig,
  BlogCommentItem,
  BlogPostItem,
  CmsPageCategory,
  CmsPageRecord,
  CmsPageSnapshot,
  ContactMessageItem,
  EcommerceConfig,
  HomepageConfig,
  MediaAssetItem,
  ProjectItem,
  SavedItem,
  SeoConfig,
  SiteMainConfig,
  SkillItem,
  UserActivityItem,
  VideosConfig,
} from '../types';

type SiteConfigKey = 'main' | 'seo' | 'homepage' | 'biography' | 'videos' | 'ecommerce';
type CmsListKey = 'projects' | 'skills' | 'blog_posts' | 'media_assets';

function makeId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function toMillis(ts: unknown): number {
  if (!ts) return 0;
  if (typeof ts === 'number') return ts;
  if (typeof ts === 'object' && ts !== null && 'toMillis' in ts) {
    const fn = (ts as { toMillis?: () => number }).toMillis;
    if (typeof fn === 'function') return fn.call(ts);
  }
  return 0;
}

const BROWSER_CMS_CONFIGS_KEY = 'nam_browser_cms_configs_v1';
const BROWSER_CMS_LISTS_KEY = 'nam_browser_cms_lists_v1';

function readBrowserCmsConfigs(): Partial<
  Record<SiteConfigKey, { payload: Record<string, unknown>; updatedAtMs: number }>
> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(BROWSER_CMS_CONFIGS_KEY);
    return raw ? (JSON.parse(raw) as Partial<Record<SiteConfigKey, { payload: Record<string, unknown>; updatedAtMs: number }>>) : {};
  } catch {
    return {};
  }
}

function normalizeBackgroundMap(
  raw?: Record<string, unknown> | null,
): Partial<Record<import('../types').ThemeAccent, string>> {
  if (!raw || typeof raw !== 'object') return {};
  const mapped: Partial<Record<import('../types').ThemeAccent, string>> = {};
  for (const [k, v] of Object.entries(raw)) {
    if (typeof v === 'string' && v.trim()) {
      const normalizedKey = normalizeThemeId(k);
      if (!mapped[normalizedKey]) {
        mapped[normalizedKey] = v;
      }
    }
  }
  return mapped;
}

function cleanHexColor(val: unknown): string {
  if (typeof val !== 'string') return '';
  const trimmed = val.trim();
  return /^#[0-9a-fA-F]{6}$/.test(trimmed) ? trimmed : '';
}

function mergeMainConfig(
  base: SiteMainConfig,
  incoming?: Partial<SiteMainConfig> | null,
): SiteMainConfig {
  const merged = incoming ? { ...base, ...incoming } : { ...base };
  const normalizedAccent = normalizeThemeId(merged.themeAccent);
  const normalizedIntensity =
    merged.themeAnimationIntensity === 'low' ||
    merged.themeAnimationIntensity === 'medium' ||
    merged.themeAnimationIntensity === 'high'
      ? merged.themeAnimationIntensity
      : 'medium';

  const resolvedThemeDefault: 'light' | 'dark' =
    merged.themeDefault === 'dark'
      ? 'dark'
      : merged.themeDefault === 'light'
        ? 'light'
        : base.themeDefault === 'dark'
          ? 'dark'
          : 'light';

  return {
    ...merged,
    themeAccent: normalizedAccent,
    themeDefault: resolvedThemeDefault,
    themeAnimationEnabled: merged.themeAnimationEnabled !== false,
    themeAnimationIntensity: normalizedIntensity,
    themePrimaryColor: cleanHexColor(merged.themePrimaryColor),
    themeSecondaryColor: cleanHexColor(merged.themeSecondaryColor),
    themeBgColor: cleanHexColor(merged.themeBgColor),
    themeSurfaceColor: cleanHexColor(merged.themeSurfaceColor),
    themeTextColor: cleanHexColor(merged.themeTextColor),
    themeButtonTextColor: cleanHexColor(merged.themeButtonTextColor),
    themeBackgrounds: {
      ...DEFAULT_THEME_BACKGROUNDS,
      ...normalizeBackgroundMap(base.themeBackgrounds as Record<string, unknown> | undefined),
      ...normalizeBackgroundMap(incoming?.themeBackgrounds as Record<string, unknown> | undefined),
    },
  };
}

function getMainEntryTimestamp(
  entry?: { payload?: Record<string, unknown>; updatedAtMs?: number } | null,
): number {
  if (!entry) return 0;
  return Math.max(Number(entry.updatedAtMs || 0), Number(entry.payload?.['themeUpdatedAt'] || 0));
}

function writeBrowserCmsConfig(
  configType: SiteConfigKey,
  payload: Record<string, unknown>,
  updatedAtMs = Date.now(),
): void {
  if (typeof window === 'undefined') return;
  try {
    const all = readBrowserCmsConfigs();
    all[configType] = { payload, updatedAtMs };
    window.localStorage.setItem(BROWSER_CMS_CONFIGS_KEY, JSON.stringify(all));
  } catch {
    // ignore
  }
}

function readBrowserCmsLists(): Partial<
  Record<CmsListKey, { items: Array<Record<string, unknown>>; updatedAtMs: number }>
> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(BROWSER_CMS_LISTS_KEY);
    return raw ? (JSON.parse(raw) as Partial<Record<CmsListKey, { items: Array<Record<string, unknown>>; updatedAtMs: number }>>) : {};
  } catch {
    return {};
  }
}

function writeBrowserCmsList(collectionName: CmsListKey, items: Array<Record<string, unknown>>): void {
  if (typeof window === 'undefined') return;
  try {
    const all = readBrowserCmsLists();
    all[collectionName] = { items, updatedAtMs: Date.now() };
    window.localStorage.setItem(BROWSER_CMS_LISTS_KEY, JSON.stringify(all));
  } catch {
    // ignore
  }
}

async function fetchServerSiteConfigs(): Promise<
  Partial<Record<SiteConfigKey, { payload: Record<string, unknown>; updatedAtMs: number }>>
> {
  const localFallback = readBrowserCmsConfigs();
  try {
    const res = await fetch('/api/site-config', { cache: 'no-store' });
    const parsed = await parseApiJson<{
      configs?: Partial<Record<SiteConfigKey, { payload: Record<string, unknown>; updatedAtMs: number }>>;
    }>(res);
    if (!parsed.ok || !parsed.data?.configs) return localFallback;

    const merged: Partial<
      Record<SiteConfigKey, { payload: Record<string, unknown>; updatedAtMs: number }>
    > = {};
    const keys: SiteConfigKey[] = ['main', 'seo', 'homepage', 'biography', 'videos', 'ecommerce'];
    for (const key of keys) {
      const localEntry = localFallback[key];
      const serverEntry = parsed.data.configs[key];
      if (!localEntry && !serverEntry) continue;
      if (!localEntry) {
        merged[key] = serverEntry;
        continue;
      }
      if (!serverEntry) {
        merged[key] = localEntry;
        continue;
      }
      const localTs =
        key === 'main' ? getMainEntryTimestamp(localEntry) : Number(localEntry.updatedAtMs || 0);
      const serverTs =
        key === 'main' ? getMainEntryTimestamp(serverEntry) : Number(serverEntry.updatedAtMs || 0);
      merged[key] = serverTs >= localTs ? serverEntry : localEntry;
    }
    return merged;
  } catch {
    return localFallback;
  }
}

async function postServerSiteConfig(
  configType: SiteConfigKey,
  payload: unknown,
  bearerToken: string,
  timestampMs = Date.now(),
): Promise<number> {
  if (isBrowserSessionToken(bearerToken)) {
    writeBrowserCmsConfig(configType, payload as Record<string, unknown>, timestampMs);
    return timestampMs;
  }
  const res = await fetch(`/api/admin/site-config/${encodeURIComponent(configType)}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${bearerToken}`,
    },
    body: JSON.stringify({ payload }),
  });
  const parsed = await parseApiJson<{ error?: string; updatedAtMs?: number; payload?: Record<string, unknown> }>(res);
  if (parsed.isHtmlFallback) {
    writeBrowserCmsConfig(configType, payload as Record<string, unknown>, timestampMs);
    return timestampMs;
  }
  if (!parsed.ok) {
    throw new Error(parsed.data?.error || parsed.errorMessage || 'Failed to save configuration.');
  }
  const savedAt = Number(parsed.data?.updatedAtMs || timestampMs);
  writeBrowserCmsConfig(
    configType,
    (parsed.data?.payload || payload) as Record<string, unknown>,
    savedAt,
  );
  return savedAt;
}

async function fetchServerCmsLists(bearerToken?: string | null): Promise<
  Partial<Record<CmsListKey, { items: Array<Record<string, unknown>>; updatedAtMs: number }>>
> {
  const localFallback = readBrowserCmsLists();
  try {
    const headers: Record<string, string> = {};
    if (bearerToken && !isBrowserSessionToken(bearerToken)) {
      headers['Authorization'] = `Bearer ${bearerToken}`;
    }
    const res = await fetch('/api/cms-lists', { headers, cache: 'no-store' });
    const parsed = await parseApiJson<{
      lists?: Partial<Record<CmsListKey, { items: Array<Record<string, unknown>>; updatedAtMs: number }>>;
    }>(res);
    if (!parsed.ok || !parsed.data?.lists) return localFallback;
    return { ...localFallback, ...parsed.data.lists };
  } catch {
    return localFallback;
  }
}

async function postServerCmsList(
  collectionName: CmsListKey,
  items: unknown[],
  bearerToken: string,
): Promise<void> {
  if (isBrowserSessionToken(bearerToken)) {
    writeBrowserCmsList(collectionName, items as Array<Record<string, unknown>>);
    return;
  }
  const res = await fetch(`/api/admin/cms-lists/${encodeURIComponent(collectionName)}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${bearerToken}`,
    },
    body: JSON.stringify({ items }),
  });
  const parsed = await parseApiJson<{ error?: string }>(res);
  if (parsed.isHtmlFallback) {
    writeBrowserCmsList(collectionName, items as Array<Record<string, unknown>>);
    return;
  }
  if (!parsed.ok) {
    throw new Error(parsed.data?.error || parsed.errorMessage || 'Failed to save content list.');
  }
  writeBrowserCmsList(collectionName, items as Array<Record<string, unknown>>);
}

// --- Site Configuration ---
export async function fetchSiteConfigs(): Promise<{
  main: SiteMainConfig;
  seo: SeoConfig;
  homepage: HomepageConfig;
  biography: BiographyConfig;
  videos: VideosConfig;
  ecommerce: EcommerceConfig;
}> {
  const result = {
    main: mergeMainConfig(DEFAULT_MAIN_CONFIG),
    seo: DEFAULT_SEO_CONFIG,
    homepage: DEFAULT_HOMEPAGE_CONFIG,
    biography: DEFAULT_BIOGRAPHY_CONFIG,
    videos: DEFAULT_VIDEOS_CONFIG,
    ecommerce: DEFAULT_ECOMMERCE_CONFIG,
  };
  const firestoreTimestamps: Partial<Record<SiteConfigKey, number>> = {};

  try {
    const snap = await getDocs(query(collection(db, 'site_config'), limit(20)));
    snap.forEach((docSnap) => {
      const data = docSnap.data() as {
        configType?: string;
        payload?: Record<string, unknown>;
        updatedAt?: unknown;
      };
      const rawUpdatedMs = toMillis(data.updatedAt);
      if (data.configType === 'main' && data.payload) {
        const payload = data.payload as unknown as Partial<SiteMainConfig>;
        const fsTs = Math.max(rawUpdatedMs, Number(payload.themeUpdatedAt || 0), 1);
        result.main = mergeMainConfig(DEFAULT_MAIN_CONFIG, payload);
        firestoreTimestamps.main = fsTs;
      } else if (data.configType === 'seo' && data.payload) {
        result.seo = { ...DEFAULT_SEO_CONFIG, ...(data.payload as unknown as Partial<SeoConfig>) };
        firestoreTimestamps.seo = Math.max(rawUpdatedMs, 1);
      } else if (data.configType === 'homepage' && data.payload) {
        result.homepage = {
          ...DEFAULT_HOMEPAGE_CONFIG,
          ...(data.payload as unknown as Partial<HomepageConfig>),
        };
        firestoreTimestamps.homepage = Math.max(rawUpdatedMs, 1);
      } else if (data.configType === 'biography' && data.payload) {
        result.biography = {
          ...DEFAULT_BIOGRAPHY_CONFIG,
          ...(data.payload as unknown as Partial<BiographyConfig>),
        };
        firestoreTimestamps.biography = Math.max(rawUpdatedMs, 1);
      } else if (data.configType === 'videos' && data.payload) {
        result.videos = {
          ...DEFAULT_VIDEOS_CONFIG,
          ...(data.payload as unknown as Partial<VideosConfig>),
        };
        firestoreTimestamps.videos = Math.max(rawUpdatedMs, 1);
      } else if (data.configType === 'ecommerce' && data.payload) {
        result.ecommerce = {
          ...DEFAULT_ECOMMERCE_CONFIG,
          ...(data.payload as unknown as Partial<EcommerceConfig>),
        };
        firestoreTimestamps.ecommerce = Math.max(rawUpdatedMs, 1);
      }
    });
  } catch (error) {
    console.warn('Using default site configuration fallback:', error);
  }

  const serverConfigs = await fetchServerSiteConfigs();
  const mainServerTs = getMainEntryTimestamp(serverConfigs.main);
  const mainFsTs = firestoreTimestamps.main || 0;
  if (serverConfigs.main?.payload && mainServerTs >= mainFsTs) {
    result.main = mergeMainConfig(
      DEFAULT_MAIN_CONFIG,
      serverConfigs.main.payload as unknown as Partial<SiteMainConfig>,
    );
  } else if (mainFsTs > mainServerTs) {
    writeBrowserCmsConfig('main', result.main as unknown as Record<string, unknown>, mainFsTs);
  }

  if (serverConfigs.seo?.payload && (serverConfigs.seo.updatedAtMs || 0) >= (firestoreTimestamps.seo || 0)) {
    result.seo = {
      ...DEFAULT_SEO_CONFIG,
      ...(serverConfigs.seo.payload as unknown as Partial<SeoConfig>),
    };
  }
  if (
    serverConfigs.homepage?.payload &&
    (serverConfigs.homepage.updatedAtMs || 0) >= (firestoreTimestamps.homepage || 0)
  ) {
    result.homepage = {
      ...DEFAULT_HOMEPAGE_CONFIG,
      ...(serverConfigs.homepage.payload as unknown as Partial<HomepageConfig>),
    };
  }
  if (
    serverConfigs.biography?.payload &&
    (serverConfigs.biography.updatedAtMs || 0) >= (firestoreTimestamps.biography || 0)
  ) {
    result.biography = {
      ...DEFAULT_BIOGRAPHY_CONFIG,
      ...(serverConfigs.biography.payload as unknown as Partial<BiographyConfig>),
    };
  }
  if (
    serverConfigs.videos?.payload &&
    (serverConfigs.videos.updatedAtMs || 0) >= (firestoreTimestamps.videos || 0)
  ) {
    result.videos = {
      ...DEFAULT_VIDEOS_CONFIG,
      ...(serverConfigs.videos.payload as unknown as Partial<VideosConfig>),
    };
  }
  if (
    serverConfigs.ecommerce?.payload &&
    (serverConfigs.ecommerce.updatedAtMs || 0) >= (firestoreTimestamps.ecommerce || 0)
  ) {
    result.ecommerce = {
      ...DEFAULT_ECOMMERCE_CONFIG,
      ...(serverConfigs.ecommerce.payload as unknown as Partial<EcommerceConfig>),
    };
  }

  return result;
}

export async function saveSiteConfig(
  configType: SiteConfigKey,
  payload:
    | SiteMainConfig
    | SeoConfig
    | HomepageConfig
    | BiographyConfig
    | VideosConfig
    | EcommerceConfig,
  bearerToken?: string | null,
): Promise<void> {
  const now = Date.now();
  const normalizedPayload =
    configType === 'main'
      ? {
          ...mergeMainConfig(DEFAULT_MAIN_CONFIG, payload as SiteMainConfig),
          themeUpdatedAt: now,
        }
      : payload;

  if (!auth.currentUser) {
    if (!bearerToken) {
      throw new Error('Administrator session expired. Please sign in again to save changes.');
    }
    await postServerSiteConfig(configType, normalizedPayload, bearerToken, now);
    return;
  }

  const path = `site_config/${configType}`;
  try {
    await setDoc(doc(db, 'site_config', configType), {
      configType,
      payload: normalizedPayload,
      updatedAt: serverTimestamp(),
    });
    writeBrowserCmsConfig(configType, normalizedPayload as unknown as Record<string, unknown>, now);
    const mirrorToken = bearerToken || (await auth.currentUser.getIdToken().catch(() => null));
    if (mirrorToken) {
      await postServerSiteConfig(configType, normalizedPayload, mirrorToken, now).catch(() => {});
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function resetSiteThemeToDefault(
  currentMain: SiteMainConfig,
  bearerToken?: string | null,
): Promise<SiteMainConfig> {
  const nextMain: SiteMainConfig = {
    ...currentMain,
    themeDefault: 'light',
    themeAccent: 'modern-tech-blue',
    themeAnimation: 'auto',
    themeAnimationEnabled: true,
    themeAnimationIntensity: 'medium',
    themePrimaryColor: '',
    themeSecondaryColor: '',
    themeBgColor: '',
    themeSurfaceColor: '',
    themeTextColor: '',
    themeButtonTextColor: '',
    themeBackgrounds: { ...DEFAULT_THEME_BACKGROUNDS },
    themeUpdatedAt: Date.now(),
  };
  await saveSiteConfig('main', nextMain, bearerToken);
  return nextMain;
}

// --- Projects ---
export async function fetchProjects(): Promise<ProjectItem[]> {
  let fsItems: ProjectItem[] = [];
  let maxFsUpdated = 0;

  try {
    const snap = await getDocs(query(collection(db, 'projects'), orderBy('orderIndex', 'asc'), limit(100)));
    if (!snap.empty) {
      fsItems = snap.docs.map((d) => {
        const data = d.data() as ProjectItem & { updatedAt?: unknown };
        maxFsUpdated = Math.max(maxFsUpdated, toMillis(data.updatedAt));
        return { ...data, id: d.id };
      });
    }
  } catch (error) {
    console.warn('Using default projects fallback:', error);
  }

  const serverLists = await fetchServerCmsLists();
  const serverProj = serverLists.projects;
  if (serverProj && Array.isArray(serverProj.items) && serverProj.updatedAtMs >= maxFsUpdated) {
    return serverProj.items as unknown as ProjectItem[];
  }

  return fsItems.length > 0 ? fsItems : DEFAULT_PROJECTS;
}

export async function saveProject(
  project: Omit<ProjectItem, 'createdAt' | 'updatedAt'>,
  isNew: boolean,
  bearerToken?: string | null,
): Promise<string> {
  const id = project.id || makeId('proj');
  const body = {
    title: project.title.slice(0, 140),
    slug: project.slug.slice(0, 140),
    category: project.category,
    summary: project.summary.slice(0, 320),
    description: project.description.slice(0, 12000),
    featuredImage: (project.featuredImage || '').slice(0, 600),
    gallery: (project.gallery || []).slice(0, 8),
    technologies: (project.technologies || []).slice(0, 15),
    liveUrl: (project.liveUrl || '').slice(0, 500),
    sourceUrl: (project.sourceUrl || '').slice(0, 500),
    completionDate: (project.completionDate || '').slice(0, 40),
    featured: Boolean(project.featured),
    clientName: (project.clientName || '').slice(0, 120),
    impactMetric: (project.impactMetric || '').slice(0, 120),
    orderIndex: Number(project.orderIndex || 0),
  };

  if (!auth.currentUser) {
    if (!bearerToken) {
      throw new Error('Administrator session expired. Please sign in again.');
    }
    const current = await fetchProjects();
    const record: ProjectItem = { ...body, id };
    const next = current.some((p) => p.id === id)
      ? current.map((p) => (p.id === id ? record : p))
      : [...current, record];
    await postServerCmsList('projects', next, bearerToken);
    return id;
  }

  const path = `projects/${id}`;
  try {
    const ref = doc(db, 'projects', id);
    if (isNew) {
      await setDoc(ref, {
        ...body,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const existingSnap = await getDoc(ref);
      const createdAt = existingSnap.exists() ? existingSnap.data()['createdAt'] : serverTimestamp();
      await setDoc(ref, {
        ...body,
        createdAt,
        updatedAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteProjectById(id: string, bearerToken?: string | null): Promise<void> {
  if (!auth.currentUser) {
    if (!bearerToken) {
      throw new Error('Administrator session expired. Please sign in again.');
    }
    const current = await fetchProjects();
    const next = current.filter((p) => p.id !== id);
    await postServerCmsList('projects', next, bearerToken);
    return;
  }

  const path = `projects/${id}`;
  try {
    await deleteDoc(doc(db, 'projects', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Skills ---
export async function fetchSkills(): Promise<SkillItem[]> {
  let fsItems: SkillItem[] = [];
  let maxFsUpdated = 0;

  try {
    const snap = await getDocs(query(collection(db, 'skills'), orderBy('orderIndex', 'asc'), limit(60)));
    if (!snap.empty) {
      fsItems = snap.docs.map((d) => {
        const data = d.data() as SkillItem & { updatedAt?: unknown };
        maxFsUpdated = Math.max(maxFsUpdated, toMillis(data.updatedAt));
        return { ...data, id: d.id };
      });
    }
  } catch (error) {
    console.warn('Using default skills fallback:', error);
  }

  const serverLists = await fetchServerCmsLists();
  const serverSkills = serverLists.skills;
  if (serverSkills && Array.isArray(serverSkills.items) && serverSkills.updatedAtMs >= maxFsUpdated) {
    return serverSkills.items as unknown as SkillItem[];
  }

  return fsItems.length > 0 ? fsItems : DEFAULT_SKILLS;
}

export async function saveSkill(
  skill: Omit<SkillItem, 'updatedAt'>,
  bearerToken?: string | null,
): Promise<string> {
  const id = skill.id || makeId('skill');
  const body = {
    name: skill.name.slice(0, 80),
    category: skill.category,
    proficiency: Math.max(0, Math.min(100, Number(skill.proficiency || 0))),
    description: (skill.description || '').slice(0, 240),
    orderIndex: Number(skill.orderIndex || 0),
  };

  if (!auth.currentUser) {
    if (!bearerToken) {
      throw new Error('Administrator session expired. Please sign in again.');
    }
    const current = await fetchSkills();
    const record: SkillItem = { ...body, id };
    const next = current.some((s) => s.id === id)
      ? current.map((s) => (s.id === id ? record : s))
      : [...current, record];
    await postServerCmsList('skills', next, bearerToken);
    return id;
  }

  const path = `skills/${id}`;
  try {
    await setDoc(doc(db, 'skills', id), {
      ...body,
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteSkillById(id: string, bearerToken?: string | null): Promise<void> {
  if (!auth.currentUser) {
    if (!bearerToken) {
      throw new Error('Administrator session expired. Please sign in again.');
    }
    const current = await fetchSkills();
    const next = current.filter((s) => s.id !== id);
    await postServerCmsList('skills', next, bearerToken);
    return;
  }

  const path = `skills/${id}`;
  try {
    await deleteDoc(doc(db, 'skills', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Blog Posts ---
export async function fetchBlogPosts(
  includeUnpublished: boolean,
  bearerToken?: string | null,
): Promise<BlogPostItem[]> {
  let fsItems: BlogPostItem[] = [];
  let maxFsUpdated = 0;

  try {
    const canQueryAll = includeUnpublished && Boolean(auth.currentUser);
    const q = canQueryAll
      ? query(collection(db, 'blog_posts'), limit(100))
      : query(collection(db, 'blog_posts'), where('status', '==', 'published'), limit(100));
    const snap = await getDocs(q);
    if (!snap.empty) {
      fsItems = snap.docs.map((d) => {
        const data = d.data() as BlogPostItem & { updatedAt?: unknown };
        maxFsUpdated = Math.max(maxFsUpdated, toMillis(data.updatedAt));
        return { ...data, id: d.id };
      });
    }
  } catch (error) {
    console.warn('Using default blog posts fallback:', error);
  }

  const serverLists = await fetchServerCmsLists(bearerToken);
  const serverPosts = serverLists.blog_posts;
  if (serverPosts && Array.isArray(serverPosts.items) && serverPosts.updatedAtMs >= maxFsUpdated) {
    const typed = serverPosts.items as unknown as BlogPostItem[];
    return includeUnpublished ? typed : typed.filter((p) => p.status === 'published');
  }

  return fsItems.length > 0 ? fsItems : DEFAULT_BLOG_POSTS;
}

export async function saveBlogPost(
  post: Omit<BlogPostItem, 'createdAt' | 'updatedAt'>,
  isNew: boolean,
  bearerToken?: string | null,
): Promise<string> {
  const id = post.id || makeId('post');
  const body = {
    title: post.title.slice(0, 180),
    ...(post.titleBn ? { titleBn: post.titleBn.slice(0, 200) } : {}),
    ...(post.titleEn ? { titleEn: post.titleEn.slice(0, 200) } : {}),
    slug: post.slug.slice(0, 160),
    excerpt: post.excerpt.slice(0, 400),
    ...(post.excerptBn ? { excerptBn: post.excerptBn.slice(0, 500) } : {}),
    ...(post.excerptEn ? { excerptEn: post.excerptEn.slice(0, 500) } : {}),
    content: post.content.slice(0, 50000),
    ...(post.contentBn ? { contentBn: post.contentBn.slice(0, 50000) } : {}),
    ...(post.contentEn ? { contentEn: post.contentEn.slice(0, 50000) } : {}),
    featuredImage: (post.featuredImage || '').slice(0, 600),
    ...(post.featuredImageLink ? { featuredImageLink: post.featuredImageLink.slice(0, 600) } : {}),
    imageAlt: (post.imageAlt || '').slice(0, 200),
    ...(post.postType ? { postType: post.postType } : {}),
    category: post.category.slice(0, 80),
    ...(post.categoryBn ? { categoryBn: post.categoryBn.slice(0, 80) } : {}),
    ...(post.categoryEn ? { categoryEn: post.categoryEn.slice(0, 80) } : {}),
    tags: (post.tags || []).slice(0, 12),
    keywords: (post.keywords || []).slice(0, 15),
    seoTitle: (post.seoTitle || '').slice(0, 160),
    seoDescription: (post.seoDescription || '').slice(0, 320),
    readingTimeMinutes: Math.max(1, Number(post.readingTimeMinutes || 3)),
    authorName: (post.authorName || 'Nazmul Anam Mollah').slice(0, 100),
    status: post.status,
    publishedAt: (post.publishedAt || '').slice(0, 60),
    scheduledFor: (post.scheduledFor || '').slice(0, 60),
    featured: Boolean(post.featured),
  };

  if (!auth.currentUser) {
    if (!bearerToken) {
      throw new Error('Administrator session expired. Please sign in again.');
    }
    const current = await fetchBlogPosts(true, bearerToken);
    const record: BlogPostItem = { ...body, id };
    const next = current.some((p) => p.id === id)
      ? current.map((p) => (p.id === id ? record : p))
      : [record, ...current];
    await postServerCmsList('blog_posts', next, bearerToken);
    return id;
  }

  const path = `blog_posts/${id}`;
  try {
    const ref = doc(db, 'blog_posts', id);
    if (isNew) {
      await setDoc(ref, {
        ...body,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const existingSnap = await getDoc(ref);
      const createdAt = existingSnap.exists() ? existingSnap.data()['createdAt'] : serverTimestamp();
      await setDoc(ref, {
        ...body,
        createdAt,
        updatedAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteBlogPostById(id: string, bearerToken?: string | null): Promise<void> {
  if (!auth.currentUser) {
    if (!bearerToken) {
      throw new Error('Administrator session expired. Please sign in again.');
    }
    const current = await fetchBlogPosts(true, bearerToken);
    const next = current.filter((p) => p.id !== id);
    await postServerCmsList('blog_posts', next, bearerToken);
    return;
  }

  const path = `blog_posts/${id}`;
  try {
    await deleteDoc(doc(db, 'blog_posts', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Blog Comments ---
export async function fetchCommentsForPost(postId: string, isAdmin: boolean, currentUid?: string): Promise<BlogCommentItem[]> {
  try {
    if (isAdmin && auth.currentUser) {
      const snap = await getDocs(
        query(collection(db, 'blog_comments'), where('postId', '==', postId), limit(100)),
      );
      return snap.docs.map((d) => ({ ...(d.data() as BlogCommentItem), id: d.id }));
    }
    const approvedSnap = await getDocs(
      query(
        collection(db, 'blog_comments'),
        where('postId', '==', postId),
        where('status', '==', 'approved'),
        limit(100),
      ),
    );
    const items = approvedSnap.docs.map((d) => ({ ...(d.data() as BlogCommentItem), id: d.id }));
    if (currentUid && auth.currentUser) {
      const ownSnap = await getDocs(
        query(
          collection(db, 'blog_comments'),
          where('postId', '==', postId),
          where('authorUid', '==', currentUid),
          limit(50),
        ),
      );
      ownSnap.docs.forEach((d) => {
        if (!items.some((i) => i.id === d.id)) {
          items.push({ ...(d.data() as BlogCommentItem), id: d.id });
        }
      });
    }
    return items;
  } catch (error) {
    console.warn('Unable to load comments:', error);
    return [];
  }
}

export async function fetchAllComments(bearerToken?: string | null): Promise<BlogCommentItem[]> {
  if (!auth.currentUser) {
    if (!bearerToken || isBrowserSessionToken(bearerToken)) return [];
    try {
      const res = await fetch('/api/admin/comments', {
        headers: { Authorization: `Bearer ${bearerToken}` },
      });
      const parsed = await parseApiJson<{ comments?: BlogCommentItem[] }>(res);
      return parsed.ok && parsed.data?.comments ? parsed.data.comments : [];
    } catch {
      return [];
    }
  }
  const path = 'blog_comments';
  try {
    const snap = await getDocs(query(collection(db, path), limit(150)));
    return snap.docs.map((d) => ({ ...(d.data() as BlogCommentItem), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchUserComments(uid: string): Promise<BlogCommentItem[]> {
  if (!auth.currentUser) return [];
  const path = 'blog_comments';
  try {
    const snap = await getDocs(
      query(collection(db, path), where('authorUid', '==', uid), limit(100)),
    );
    return snap.docs.map((d) => ({ ...(d.data() as BlogCommentItem), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function submitBlogComment(input: {
  postId: string;
  postSlug: string;
  authorUid: string;
  authorName: string;
  content: string;
}): Promise<string> {
  if (!auth.currentUser) {
    throw new Error('Please sign in to submit a comment.');
  }
  const id = makeId('cmt');
  const path = `blog_comments/${id}`;
  try {
    await setDoc(doc(db, 'blog_comments', id), {
      postId: input.postId,
      postSlug: input.postSlug.slice(0, 160),
      authorUid: input.authorUid,
      authorName: input.authorName.slice(0, 100),
      content: input.content.slice(0, 2000),
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function moderateBlogComment(
  id: string,
  status: 'approved' | 'rejected' | 'pending',
  bearerToken?: string | null,
): Promise<void> {
  if (!auth.currentUser) {
    if (!bearerToken) {
      throw new Error('Administrator session required.');
    }
    const res = await fetch(`/api/admin/comments/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${bearerToken}`,
      },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) throw new Error('Unable to update comment status.');
    return;
  }
  const path = `blog_comments/${id}`;
  try {
    await updateDoc(doc(db, 'blog_comments', id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteBlogComment(id: string, bearerToken?: string | null): Promise<void> {
  if (!auth.currentUser) {
    if (!bearerToken) {
      throw new Error('Administrator session required.');
    }
    const res = await fetch(`/api/admin/comments/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${bearerToken}` },
    });
    if (!res.ok) throw new Error('Unable to delete comment.');
    return;
  }
  const path = `blog_comments/${id}`;
  try {
    await deleteDoc(doc(db, 'blog_comments', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Contact Messages ---
export async function submitContactMessage(input: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<string> {
  const id = makeId('msg');
  const trimmed = {
    name: input.name.trim().slice(0, 100),
    email: input.email.trim().slice(0, 160),
    subject: input.subject.trim().slice(0, 180),
    message: input.message.trim().slice(0, 5000),
  };

  // Always persist to local Node.js backend so local Admin Messages receives inquiries
  let serverSaved = false;
  try {
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(trimmed),
    });
    if (res.ok) serverSaved = true;
  } catch {
    // Continue to Firestore fallback
  }

  try {
    await setDoc(doc(db, 'contact_messages', id), {
      ...trimmed,
      status: 'unread',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    if (serverSaved) return id;
    handleFirestoreError(error, OperationType.CREATE, `contact_messages/${id}`);
  }
}

export async function fetchContactMessages(bearerToken?: string | null): Promise<ContactMessageItem[]> {
  if (!auth.currentUser) {
    if (!bearerToken || isBrowserSessionToken(bearerToken)) return [];
    try {
      const res = await fetch('/api/admin/contacts', {
        headers: { Authorization: `Bearer ${bearerToken}` },
      });
      const parsed = await parseApiJson<{ contacts?: ContactMessageItem[] }>(res);
      return parsed.ok && parsed.data?.contacts ? parsed.data.contacts : [];
    } catch {
      return [];
    }
  }
  const path = 'contact_messages';
  try {
    const snap = await getDocs(query(collection(db, path), orderBy('createdAt', 'desc'), limit(100)));
    return snap.docs.map((d) => ({ ...(d.data() as ContactMessageItem), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateContactMessageStatus(
  id: string,
  status: 'unread' | 'read' | 'replied',
  bearerToken?: string | null,
): Promise<void> {
  if (!auth.currentUser) {
    if (!bearerToken) {
      throw new Error('Administrator session required.');
    }
    const res = await fetch(`/api/admin/contacts/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${bearerToken}`,
      },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) throw new Error('Unable to update message status.');
    return;
  }
  const path = `contact_messages/${id}`;
  try {
    await updateDoc(doc(db, 'contact_messages', id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteContactMessage(id: string, bearerToken?: string | null): Promise<void> {
  if (!auth.currentUser) {
    if (!bearerToken) {
      throw new Error('Administrator session required.');
    }
    const res = await fetch(`/api/admin/contacts/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${bearerToken}` },
    });
    if (!res.ok) throw new Error('Unable to delete message.');
    return;
  }
  const path = `contact_messages/${id}`;
  try {
    await deleteDoc(doc(db, 'contact_messages', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Newsletter ---
export async function subscribeNewsletter(email: string): Promise<void> {
  const id = makeId('sub');
  const path = `newsletter_subscribers/${id}`;
  try {
    await setDoc(doc(db, 'newsletter_subscribers', id), {
      email: email.trim().toLowerCase().slice(0, 160),
      status: 'active',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// --- Media Library ---
export async function fetchMediaAssets(): Promise<MediaAssetItem[]> {
  let fsItems: MediaAssetItem[] = [];
  let maxFsCreated = 0;

  try {
    const snap = await getDocs(query(collection(db, 'media_assets'), limit(100)));
    if (!snap.empty) {
      fsItems = snap.docs.map((d) => {
        const data = d.data() as MediaAssetItem & { createdAt?: unknown };
        maxFsCreated = Math.max(maxFsCreated, toMillis(data.createdAt));
        return { ...data, id: d.id };
      });
    }
  } catch (error) {
    console.warn('Using default media fallback:', error);
  }

  const serverLists = await fetchServerCmsLists();
  const serverMedia = serverLists.media_assets;
  if (serverMedia && Array.isArray(serverMedia.items) && serverMedia.updatedAtMs >= maxFsCreated) {
    return serverMedia.items as unknown as MediaAssetItem[];
  }

  return fsItems.length > 0 ? fsItems : DEFAULT_MEDIA_ASSETS;
}

export async function saveMediaAssetRecord(
  asset: Omit<MediaAssetItem, 'createdAt'>,
  bearerToken?: string | null,
): Promise<string> {
  const id = asset.id || makeId('med');
  const body = {
    name: asset.name.slice(0, 140),
    url: asset.url.slice(0, 600),
    mimeType: asset.mimeType.slice(0, 100),
    sizeBytes: Number(asset.sizeBytes || 0),
    folder: asset.folder.slice(0, 80),
    altText: (asset.altText || '').slice(0, 200),
    uploadedByUid: asset.uploadedByUid.slice(0, 128),
  };

  if (!auth.currentUser) {
    if (!bearerToken) {
      throw new Error('Administrator session expired. Please sign in again.');
    }
    const current = await fetchMediaAssets();
    const record: MediaAssetItem = { ...body, id };
    const next = current.some((m) => m.id === id)
      ? current.map((m) => (m.id === id ? record : m))
      : [record, ...current];
    await postServerCmsList('media_assets', next, bearerToken);
    return id;
  }

  const path = `media_assets/${id}`;
  try {
    await setDoc(doc(db, 'media_assets', id), {
      ...body,
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteMediaAsset(id: string, bearerToken?: string | null): Promise<void> {
  if (!auth.currentUser) {
    if (!bearerToken) {
      throw new Error('Administrator session expired. Please sign in again.');
    }
    const current = await fetchMediaAssets();
    const next = current.filter((m) => m.id !== id);
    await postServerCmsList('media_assets', next, bearerToken);
    return;
  }

  const path = `media_assets/${id}`;
  try {
    await deleteDoc(doc(db, 'media_assets', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- User Saved Projects, Bookmarks & Activities ---
export async function fetchUserSavedItems(
  uid: string,
  subcollection: 'saved_projects' | 'bookmarks',
): Promise<SavedItem[]> {
  if (!auth.currentUser) return [];
  const path = `users/${uid}/${subcollection}`;
  try {
    const snap = await getDocs(query(collection(db, 'users', uid, subcollection), limit(100)));
    return snap.docs.map((d) => ({ ...(d.data() as SavedItem), itemId: d.id }));
  } catch (error) {
    console.warn(`Could not load ${path}:`, error);
    return [];
  }
}

export async function toggleUserSavedItem(
  uid: string,
  subcollection: 'saved_projects' | 'bookmarks',
  item: { itemId: string; title: string; slug?: string; category?: string; image?: string },
  currentlySaved: boolean,
): Promise<boolean> {
  if (!auth.currentUser) {
    throw new Error('Please sign in to save favorites.');
  }
  const path = `users/${uid}/${subcollection}/${item.itemId}`;
  try {
    const ref = doc(db, 'users', uid, subcollection, item.itemId);
    if (currentlySaved) {
      await deleteDoc(ref);
      await logUserActivity(uid, `Removed ${subcollection === 'saved_projects' ? 'favorite' : 'bookmark'}`, item.title, subcollection);
      return false;
    }
    await setDoc(ref, {
      itemId: item.itemId,
      title: item.title.slice(0, 180),
      slug: (item.slug || '').slice(0, 160),
      category: (item.category || '').slice(0, 80),
      image: (item.image || '').slice(0, 600),
      createdAt: serverTimestamp(),
    });
    await logUserActivity(uid, `Saved ${subcollection === 'saved_projects' ? 'project' : 'article'}`, item.title, subcollection);
    return true;
  } catch (error) {
    handleFirestoreError(error, currentlySaved ? OperationType.DELETE : OperationType.CREATE, path);
  }
}

export async function fetchUserActivities(uid: string): Promise<UserActivityItem[]> {
  if (!auth.currentUser) return [];
  try {
    const snap = await getDocs(
      query(collection(db, 'users', uid, 'activities'), orderBy('createdAt', 'desc'), limit(40)),
    );
    return snap.docs.map((d) => ({ ...(d.data() as UserActivityItem), id: d.id }));
  } catch (error) {
    console.warn('Unable to load activities:', error);
    return [];
  }
}

export async function logUserActivity(
  uid: string,
  action: string,
  targetTitle: string,
  targetType: string,
): Promise<void> {
  if (!auth.currentUser) return;
  const id = makeId('act');
  try {
    await setDoc(doc(db, 'users', uid, 'activities', id), {
      action: action.slice(0, 80),
      targetTitle: targetTitle.slice(0, 180),
      targetType: targetType.slice(0, 40),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    console.warn('Activity log skipped:', error);
  }
}

// --- Analytics ---
export async function trackPageView(pathUrl: string, pageTitle: string): Promise<void> {
  const id = makeId('pv');
  const width = typeof window !== 'undefined' ? window.innerWidth : 1440;
  const deviceType = width < 768 ? 'mobile' : width < 1024 ? 'tablet' : 'desktop';
  fetch('/api/analytics/view', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      path: pathUrl.slice(0, 200),
      pageTitle: pageTitle.slice(0, 160),
      deviceType,
    }),
  }).catch(() => {});

  try {
    await setDoc(doc(db, 'analytics_events', id), {
      path: pathUrl.slice(0, 200),
      pageTitle: pageTitle.slice(0, 160),
      deviceType,
      createdAt: serverTimestamp(),
    });
  } catch {
    // Non-blocking analytics
  }
}

export async function fetchAnalyticsSummary(bearerToken?: string | null): Promise<{
  totalViews: number;
  byDevice: Record<string, number>;
  topPaths: Array<{ path: string; count: number }>;
}> {
  if (!auth.currentUser) {
    if (!bearerToken || isBrowserSessionToken(bearerToken)) {
      return { totalViews: 0, byDevice: { desktop: 0, tablet: 0, mobile: 0 }, topPaths: [] };
    }
    try {
      const res = await fetch('/api/admin/analytics', {
        headers: { Authorization: `Bearer ${bearerToken}` },
      });
      const parsed = await parseApiJson<{
        totalViews: number;
        byDevice: Record<string, number>;
        topPaths: Array<{ path: string; count: number }>;
      }>(res);
      if (parsed.ok && parsed.data) {
        return parsed.data;
      }
    } catch {
      // fallback below
    }
    return { totalViews: 0, byDevice: { desktop: 0, tablet: 0, mobile: 0 }, topPaths: [] };
  }
  try {
    const snap = await getDocs(query(collection(db, 'analytics_events'), limit(300)));
    const byDevice: Record<string, number> = { desktop: 0, tablet: 0, mobile: 0 };
    const pathCounts: Record<string, number> = {};
    snap.docs.forEach((d) => {
      const data = d.data() as { path?: string; deviceType?: string };
      if (data.deviceType) {
        byDevice[data.deviceType] = (byDevice[data.deviceType] || 0) + 1;
      }
      if (data.path) {
        pathCounts[data.path] = (pathCounts[data.path] || 0) + 1;
      }
    });
    const topPaths = Object.entries(pathCounts)
      .map(([path, count]) => ({ path, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
    return { totalViews: snap.size, byDevice, topPaths };
  } catch (error) {
    console.warn('Unable to load analytics:', error);
    return { totalViews: 0, byDevice: { desktop: 0, tablet: 0, mobile: 0 }, topPaths: [] };
  }
}

// --- Admin Users Registry (Firestore) ---
export async function fetchFirestoreUsers(): Promise<
  Array<{
    uid: string;
    displayName: string;
    photoUrl: string;
    bio: string;
    role: 'admin' | 'user';
    isActive: boolean;
  }>
> {
  if (!auth.currentUser) return [];
  const path = 'users';
  try {
    const snap = await getDocs(query(collection(db, path), limit(100)));
    return snap.docs.map((d) => d.data() as {
      uid: string;
      displayName: string;
      photoUrl: string;
      bio: string;
      role: 'admin' | 'user';
      isActive: boolean;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateFirestoreUserStatus(
  uid: string,
  updates: { role?: 'admin' | 'user'; isActive?: boolean },
): Promise<void> {
  if (!auth.currentUser) {
    throw new Error('Connect Google Sign-In in Admin to modify Firestore user roles.');
  }
  const path = `users/${uid}`;
  try {
    const ref = doc(db, 'users', uid);
    const snap = await getDoc(ref);
    if (!snap.exists()) return;
    const existing = snap.data();
    await setDoc(ref, {
      uid: existing['uid'],
      displayName: existing['displayName'],
      photoUrl: existing['photoUrl'] || '',
      bio: existing['bio'] || '',
      role: updates.role || existing['role'],
      isActive: typeof updates.isActive === 'boolean' ? updates.isActive : existing['isActive'],
      createdAt: existing['createdAt'],
      updatedAt: serverTimestamp(),
    });
    if (updates.role === 'admin') {
      await setDoc(doc(db, 'admins', uid), {
        uid,
        createdAt: serverTimestamp(),
      });
    } else if (updates.role === 'user') {
      await deleteDoc(doc(db, 'admins', uid)).catch(() => {});
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// --- One-Click Seed Defaults into Firestore or Session Persistence (Admin Action) ---
export async function seedAllDefaultsToFirestore(
  adminUid: string,
  bearerToken?: string | null,
): Promise<void> {
  const existing = await fetchSiteConfigs();
  const existingAccent = normalizeThemeId(existing.main.themeAccent || DEFAULT_MAIN_CONFIG.themeAccent);
  const existingDefaultMode: 'light' | 'dark' = existing.main.themeDefault === 'dark' ? 'dark' : 'light';
  const mainWithPreservedTheme: SiteMainConfig = {
    ...DEFAULT_MAIN_CONFIG,
    themeDefault: existingDefaultMode,
    themeAccent: existingAccent,
    themeAnimation: existing.main.themeAnimation || DEFAULT_MAIN_CONFIG.themeAnimation,
    themeAnimationEnabled: existing.main.themeAnimationEnabled !== false,
    themeAnimationIntensity: existing.main.themeAnimationIntensity || 'medium',
    themePrimaryColor: existing.main.themePrimaryColor || '',
    themeSecondaryColor: existing.main.themeSecondaryColor || '',
    themeBackgrounds: {
      ...DEFAULT_THEME_BACKGROUNDS,
      ...(existing.main.themeBackgrounds || {}),
    },
    ...(existing.main.themeUpdatedAt ? { themeUpdatedAt: existing.main.themeUpdatedAt } : {}),
  };

  await saveSiteConfig('main', mainWithPreservedTheme, bearerToken);
  await saveSiteConfig('seo', DEFAULT_SEO_CONFIG, bearerToken);
  await saveSiteConfig('homepage', DEFAULT_HOMEPAGE_CONFIG, bearerToken);
  await saveSiteConfig('biography', DEFAULT_BIOGRAPHY_CONFIG, bearerToken);
  await saveSiteConfig('videos', DEFAULT_VIDEOS_CONFIG, bearerToken);
  await saveSiteConfig('ecommerce', DEFAULT_ECOMMERCE_CONFIG, bearerToken);

  if (!auth.currentUser) {
    if (!bearerToken) {
      throw new Error('Administrator session expired. Please sign in again.');
    }
    await postServerCmsList('projects', DEFAULT_PROJECTS, bearerToken);
    await postServerCmsList('skills', DEFAULT_SKILLS, bearerToken);
    await postServerCmsList('blog_posts', DEFAULT_BLOG_POSTS, bearerToken);
    await postServerCmsList(
      'media_assets',
      DEFAULT_MEDIA_ASSETS.map((asset) => ({ ...asset, uploadedByUid: adminUid })),
      bearerToken,
    );
    return;
  }

  for (const proj of DEFAULT_PROJECTS) {
    await saveProject(proj, true);
  }
  for (const skill of DEFAULT_SKILLS) {
    await saveSkill(skill);
  }
  for (const post of DEFAULT_BLOG_POSTS) {
    await saveBlogPost(post, true);
  }
  for (const asset of DEFAULT_MEDIA_ASSETS) {
    await saveMediaAssetRecord({ ...asset, uploadedByUid: adminUid });
  }
}

// --- Complete Website Page CMS & Versioning (Server-Persisted Database) ---
export interface PublicCmsPageEntry {
  id: string;
  category: CmsPageCategory;
  isCore: boolean;
  published: CmsPageSnapshot;
  lastPublishedAt: string;
  currentVersionNumber: number;
}

function buildDefaultPublicCmsPagesMap(): Record<string, PublicCmsPageEntry> {
  const out: Record<string, PublicCmsPageEntry> = {};
  for (const page of DEFAULT_CMS_PAGES) {
    out[page.id] = {
      id: page.id,
      category: page.category,
      isCore: page.isCore,
      published: page.published,
      lastPublishedAt: page.lastPublishedAt,
      currentVersionNumber: page.currentVersionNumber,
    };
  }
  return out;
}

export async function fetchPublicCmsPages(): Promise<Record<string, PublicCmsPageEntry>> {
  const fallback = buildDefaultPublicCmsPagesMap();
  try {
    const res = await fetch('/api/pages', { cache: 'no-store' });
    const parsed = await parseApiJson<{ pages?: Record<string, PublicCmsPageEntry> }>(res);
    if (parsed.ok && parsed.data?.pages && typeof parsed.data.pages === 'object') {
      return { ...fallback, ...parsed.data.pages };
    }
  } catch {
    // Fall back read-only when server API is unreachable
  }
  return fallback;
}

export async function fetchAdminCmsPages(bearerToken: string): Promise<CmsPageRecord[]> {
  if (!bearerToken || isBrowserSessionToken(bearerToken)) {
    throw new Error('Administrator server session is required to load page records.');
  }
  const res = await fetch('/api/admin/pages', {
    headers: { Authorization: `Bearer ${bearerToken}` },
    cache: 'no-store',
  });
  const parsed = await parseApiJson<{ pages?: CmsPageRecord[]; error?: string }>(res);
  if (!parsed.ok || !Array.isArray(parsed.data?.pages)) {
    throw new Error(parsed.data?.error || parsed.errorMessage || 'Failed to load CMS pages.');
  }
  return parsed.data.pages;
}

export async function saveCmsPageDraft(
  pageId: string,
  draft: CmsPageSnapshot,
  bearerToken: string,
): Promise<CmsPageRecord> {
  if (!bearerToken || isBrowserSessionToken(bearerToken)) {
    throw new Error('Administrator server session expired. Please sign in again.');
  }
  const res = await fetch(`/api/admin/pages/${encodeURIComponent(pageId)}/draft`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${bearerToken}`,
    },
    body: JSON.stringify({ draft }),
  });
  const parsed = await parseApiJson<{ page?: CmsPageRecord; error?: string }>(res);
  if (!parsed.ok || !parsed.data?.page) {
    throw new Error(parsed.data?.error || parsed.errorMessage || 'Failed to save draft.');
  }
  return parsed.data.page;
}

export async function publishCmsPage(
  pageId: string,
  snapshot: CmsPageSnapshot | null,
  summary: string,
  bearerToken: string,
): Promise<CmsPageRecord> {
  if (!bearerToken || isBrowserSessionToken(bearerToken)) {
    throw new Error('Administrator server session expired. Please sign in again.');
  }
  const res = await fetch(`/api/admin/pages/${encodeURIComponent(pageId)}/publish`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${bearerToken}`,
    },
    body: JSON.stringify({ snapshot, summary }),
  });
  const parsed = await parseApiJson<{ page?: CmsPageRecord; error?: string }>(res);
  if (!parsed.ok || !parsed.data?.page) {
    throw new Error(parsed.data?.error || parsed.errorMessage || 'Failed to publish page changes.');
  }
  return parsed.data.page;
}

export async function restoreCmsPageVersion(
  pageId: string,
  versionId: string,
  mode: 'draft' | 'publish',
  bearerToken: string,
): Promise<CmsPageRecord> {
  if (!bearerToken || isBrowserSessionToken(bearerToken)) {
    throw new Error('Administrator server session expired. Please sign in again.');
  }
  const res = await fetch(`/api/admin/pages/${encodeURIComponent(pageId)}/restore`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${bearerToken}`,
    },
    body: JSON.stringify({ versionId, mode }),
  });
  const parsed = await parseApiJson<{ page?: CmsPageRecord; error?: string }>(res);
  if (!parsed.ok || !parsed.data?.page) {
    throw new Error(parsed.data?.error || parsed.errorMessage || 'Failed to restore version.');
  }
  return parsed.data.page;
}

export async function createCmsCustomPage(
  input: {
    titleEn: string;
    titleBn?: string;
    slug: string;
    subtitleEn?: string;
    subtitleBn?: string;
  },
  bearerToken: string,
): Promise<CmsPageRecord> {
  if (!bearerToken || isBrowserSessionToken(bearerToken)) {
    throw new Error('Administrator server session expired. Please sign in again.');
  }
  const res = await fetch('/api/admin/pages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${bearerToken}`,
    },
    body: JSON.stringify(input),
  });
  const parsed = await parseApiJson<{ page?: CmsPageRecord; error?: string }>(res);
  if (!parsed.ok || !parsed.data?.page) {
    throw new Error(parsed.data?.error || parsed.errorMessage || 'Failed to create custom page.');
  }
  return parsed.data.page;
}

export async function deleteCmsCustomPage(pageId: string, bearerToken: string): Promise<void> {
  if (!bearerToken || isBrowserSessionToken(bearerToken)) {
    throw new Error('Administrator server session expired. Please sign in again.');
  }
  const res = await fetch(`/api/admin/pages/${encodeURIComponent(pageId)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${bearerToken}` },
  });
  const parsed = await parseApiJson<{ ok?: boolean; error?: string }>(res);
  if (!parsed.ok) {
    throw new Error(parsed.data?.error || parsed.errorMessage || 'Failed to delete custom page.');
  }
}
