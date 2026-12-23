import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';
import firebaseConfig from './firebase-applet-config.json' with { type: 'json' };
import { CmsPagesStore } from './serverCmsPages.ts';

dotenv.config();

const PORT = Number(process.env['PORT'] || 3000);
const DIST_DIR = path.resolve(process.cwd(), 'dist');
const HAS_DIST_BUILD = fs.existsSync(path.join(DIST_DIR, 'index.html'));
const IS_PROD =
  process.env['NODE_ENV'] === 'production' ||
  ((process.env['npm_lifecycle_event'] === 'start' ||
    process.env['npm_lifecycle_event'] === 'preview') &&
    HAS_DIST_BUILD);
const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');
const DATA_DIR = path.resolve(process.cwd(), 'data');
const CMS_OVERRIDES_FILE = path.join(DATA_DIR, 'cms-overrides.json');
const LOCAL_AUTH_FILE = path.join(DATA_DIR, 'local-auth.json');
const LOCAL_ENGAGEMENT_FILE = path.join(DATA_DIR, 'local-engagement.json');
fs.mkdirSync(UPLOADS_DIR, { recursive: true });
fs.mkdirSync(DATA_DIR, { recursive: true });
const cmsPagesStore = new CmsPagesStore(DATA_DIR);

const ALLOWED_CONFIG_TYPES = ['main', 'seo', 'homepage', 'biography', 'videos', 'ecommerce'] as const;
type ConfigTypeKey = (typeof ALLOWED_CONFIG_TYPES)[number];

const ALLOWED_LIST_COLLECTIONS = ['projects', 'skills', 'blog_posts', 'media_assets'] as const;
type ListCollectionKey = (typeof ALLOWED_LIST_COLLECTIONS)[number];

interface CmsOverridesStore {
  configs: Partial<Record<ConfigTypeKey, { payload: Record<string, unknown>; updatedAtMs: number }>>;
  lists: Partial<Record<ListCollectionKey, { items: Array<Record<string, unknown>>; updatedAtMs: number }>>;
}

const VALID_SERVER_ACCENTS = [
  'modern-tech-blue',
  'midnight-dark',
  'luxury-gold',
  'new-year-special',
  'ramadan-special',
] as const;

function normalizeServerThemeAccent(raw: unknown): (typeof VALID_SERVER_ACCENTS)[number] {
  if (typeof raw !== 'string') return 'modern-tech-blue';
  const v = raw.trim().toLowerCase();
  if ((VALID_SERVER_ACCENTS as readonly string[]).includes(v)) {
    return v as (typeof VALID_SERVER_ACCENTS)[number];
  }
  if (v === 'blue') return 'modern-tech-blue';
  if (v === 'dark') return 'midnight-dark';
  if (v === 'gold') return 'luxury-gold';
  if (v === 'pink') return 'new-year-special';
  return 'modern-tech-blue';
}

function sanitizeOptionalHexColor(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  return /^#[0-9a-fA-F]{6}$/.test(trimmed) ? trimmed : '';
}

function normalizeServerMainPayload(raw: Record<string, unknown>): Record<string, unknown> {
  const accent = normalizeServerThemeAccent(raw['themeAccent']);
  const mode = raw['themeDefault'] === 'dark' ? 'dark' : 'light';
  const rawBg =
    raw['themeBackgrounds'] && typeof raw['themeBackgrounds'] === 'object'
      ? (raw['themeBackgrounds'] as Record<string, unknown>)
      : {};
  const nextBg: Record<string, string> = {};
  for (const [k, val] of Object.entries(rawBg)) {
    if (typeof val === 'string' && val.trim()) {
      const normKey = normalizeServerThemeAccent(k);
      if (!nextBg[normKey]) nextBg[normKey] = val;
    }
  }
  return {
    ...raw,
    themeAccent: accent,
    themeDefault: mode,
    themeAnimationEnabled: raw['themeAnimationEnabled'] !== false,
    themeAnimationIntensity:
      raw['themeAnimationIntensity'] === 'low' ||
      raw['themeAnimationIntensity'] === 'medium' ||
      raw['themeAnimationIntensity'] === 'high'
        ? raw['themeAnimationIntensity']
        : 'medium',
    themePrimaryColor: sanitizeOptionalHexColor(raw['themePrimaryColor']),
    themeSecondaryColor: sanitizeOptionalHexColor(raw['themeSecondaryColor']),
    themeBgColor: sanitizeOptionalHexColor(raw['themeBgColor']),
    themeSurfaceColor: sanitizeOptionalHexColor(raw['themeSurfaceColor']),
    themeTextColor: sanitizeOptionalHexColor(raw['themeTextColor']),
    themeButtonTextColor: sanitizeOptionalHexColor(raw['themeButtonTextColor']),
    themeBackgrounds: nextBg,
  };
}

function loadCmsOverrides(): CmsOverridesStore {
  try {
    if (fs.existsSync(CMS_OVERRIDES_FILE)) {
      const raw = fs.readFileSync(CMS_OVERRIDES_FILE, 'utf8');
      const parsed = JSON.parse(raw) as Partial<CmsOverridesStore>;
      const configs = parsed.configs && typeof parsed.configs === 'object' ? parsed.configs : {};
      if (configs.main?.payload) {
        configs.main = {
          ...configs.main,
          payload: normalizeServerMainPayload(configs.main.payload),
        };
      }
      return {
        configs,
        lists: parsed.lists && typeof parsed.lists === 'object' ? parsed.lists : {},
      };
    }
  } catch (err) {
    console.warn('Could not load cms-overrides.json, starting fresh:', err);
  }
  return { configs: {}, lists: {} };
}

const cmsOverrides: CmsOverridesStore = loadCmsOverrides();

function persistCmsOverrides(): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(CMS_OVERRIDES_FILE, JSON.stringify(cmsOverrides, null, 2), 'utf8');
}

// --- Local Engagement (Contacts, Analytics, Comments) ---
interface LocalContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'unread' | 'read' | 'replied';
  createdAt: string;
  updatedAt: string;
}

interface LocalAnalyticsEvent {
  id: string;
  path: string;
  pageTitle: string;
  deviceType: 'desktop' | 'tablet' | 'mobile';
  createdAt: string;
}

interface LocalBlogComment {
  id: string;
  postId: string;
  postSlug: string;
  authorUid: string;
  authorName: string;
  content: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  updatedAt: string;
}

interface LocalEngagementStore {
  contacts: LocalContactMessage[];
  analytics: LocalAnalyticsEvent[];
  comments: LocalBlogComment[];
}

function loadLocalEngagement(): LocalEngagementStore {
  try {
    if (fs.existsSync(LOCAL_ENGAGEMENT_FILE)) {
      const raw = fs.readFileSync(LOCAL_ENGAGEMENT_FILE, 'utf8');
      const parsed = JSON.parse(raw) as Partial<LocalEngagementStore>;
      return {
        contacts: Array.isArray(parsed.contacts) ? parsed.contacts : [],
        analytics: Array.isArray(parsed.analytics) ? parsed.analytics : [],
        comments: Array.isArray(parsed.comments) ? parsed.comments : [],
      };
    }
  } catch (err) {
    console.warn('Could not load local-engagement.json, starting fresh:', err);
  }
  return { contacts: [], analytics: [], comments: [] };
}

const localEngagement: LocalEngagementStore = loadLocalEngagement();

function persistLocalEngagement(): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(LOCAL_ENGAGEMENT_FILE, JSON.stringify(localEngagement, null, 2), 'utf8');
}

// --- Security & Session Primitives (Disk-Persisted for Node.js) ---
interface StoredUser {
  id: string;
  email: string;
  username?: string;
  displayName: string;
  role: 'admin' | 'user';
  passwordHash: string;
  salt: string;
  hashAlgorithm?: 'bcrypt' | 'scrypt';
  mustChangePassword: boolean;
  isActive: boolean;
  photoUrl: string;
  bio: string;
  notifyNewsletter: boolean;
  notifyCommentReplies: boolean;
  createdAt: string;
  updatedAt?: string;
}

interface LocalAuthFileData {
  version?: number;
  sessionSecret?: string;
  adminSetupCompleted?: boolean;
  setupLocked?: boolean;
  adminInitializedAt?: string | null;
  adminPrimaryId?: string | null;
  users?: StoredUser[];
}

interface LoadedAuthState {
  sessionSecret: string;
  adminSetupCompleted: boolean;
  setupLocked: boolean;
  adminInitializedAt: string | null;
  adminPrimaryId: string | null;
  users: StoredUser[];
  needsMetadataMigration: boolean;
}

function loadLocalAuth(): LoadedAuthState {
  try {
    if (fs.existsSync(LOCAL_AUTH_FILE)) {
      const raw = fs.readFileSync(LOCAL_AUTH_FILE, 'utf8');
      const parsed = JSON.parse(raw) as LocalAuthFileData;
      const secret =
        process.env['SESSION_SECRET'] && process.env['SESSION_SECRET'].length >= 16
          ? process.env['SESSION_SECRET']
          : parsed.sessionSecret && parsed.sessionSecret.length >= 16
            ? parsed.sessionSecret
            : crypto.randomBytes(32).toString('hex');
      const users = Array.isArray(parsed.users) ? parsed.users : [];
      const existingAdmin = users.find((u) => u && u.role === 'admin' && u.isActive);
      const isAlreadyInitialized = Boolean(
        parsed.adminSetupCompleted === true || parsed.setupLocked === true || existingAdmin,
      );
      const adminInitializedAt = isAlreadyInitialized
        ? parsed.adminInitializedAt || existingAdmin?.createdAt || new Date().toISOString()
        : null;
      const adminPrimaryId = isAlreadyInitialized
        ? parsed.adminPrimaryId || existingAdmin?.id || 'admin_primary'
        : null;
      const needsMetadataMigration =
        isAlreadyInitialized &&
        (parsed.adminSetupCompleted !== true || parsed.setupLocked !== true || !parsed.adminInitializedAt);

      return {
        sessionSecret: secret,
        adminSetupCompleted: isAlreadyInitialized,
        setupLocked: isAlreadyInitialized,
        adminInitializedAt,
        adminPrimaryId,
        users,
        needsMetadataMigration,
      };
    }
  } catch (err) {
    console.warn('Could not load local-auth.json, starting fresh:', err);
  }
  const secret =
    process.env['SESSION_SECRET'] && process.env['SESSION_SECRET'].length >= 16
      ? process.env['SESSION_SECRET']
      : crypto.randomBytes(32).toString('hex');
  return {
    sessionSecret: secret,
    adminSetupCompleted: false,
    setupLocked: false,
    adminInitializedAt: null,
    adminPrimaryId: null,
    users: [],
    needsMetadataMigration: false,
  };
}

const initialLocalAuth = loadLocalAuth();
const SESSION_SECRET = initialLocalAuth.sessionSecret;

const localAuthMeta = {
  adminSetupCompleted: initialLocalAuth.adminSetupCompleted,
  setupLocked: initialLocalAuth.setupLocked,
  adminInitializedAt: initialLocalAuth.adminInitializedAt,
  adminPrimaryId: initialLocalAuth.adminPrimaryId,
};

const ENV_ADMIN_EMAIL = (process.env['ADMIN_INITIAL_EMAIL'] || '').trim().toLowerCase();
const ENV_ADMIN_PASSWORD = (process.env['ADMIN_INITIAL_PASSWORD'] || '').trim();

const BOOTSTRAP_ADMIN_EMAILS = new Set([
  'globalvoyageenterprise@gmail.com',
  'nazmulanammollah@gmail.com',
  ...(ENV_ADMIN_EMAIL ? [ENV_ADMIN_EMAIL] : []),
]);

interface SessionPayload {
  uid: string;
  email: string;
  role: 'admin' | 'user';
  exp: number;
}

const usersByEmail = new Map<string, StoredUser>();
const usersByUsername = new Map<string, StoredUser>();

function indexStoredUser(u: StoredUser): void {
  if (u && typeof u.email === 'string' && u.email.trim()) {
    usersByEmail.set(u.email.trim().toLowerCase(), u);
  }
  if (u && typeof u.username === 'string' && u.username.trim()) {
    usersByUsername.set(u.username.trim().toLowerCase(), u);
  }
}

for (const u of initialLocalAuth.users) {
  indexStoredUser(u);
}

function findUserByIdentifier(identifier: string): StoredUser | undefined {
  const normalized = identifier.trim().toLowerCase();
  if (!normalized) return undefined;
  return usersByEmail.get(normalized) || usersByUsername.get(normalized);
}

function persistLocalAuth(): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmpFile = `${LOCAL_AUTH_FILE}.tmp.${process.pid}`;
  fs.writeFileSync(
    tmpFile,
    JSON.stringify(
      {
        version: 2,
        sessionSecret: SESSION_SECRET,
        adminSetupCompleted: localAuthMeta.adminSetupCompleted,
        setupLocked: localAuthMeta.setupLocked,
        adminInitializedAt: localAuthMeta.adminInitializedAt,
        adminPrimaryId: localAuthMeta.adminPrimaryId,
        users: Array.from(usersByEmail.values()),
      },
      null,
      2,
    ),
    'utf8',
  );
  fs.renameSync(tmpFile, LOCAL_AUTH_FILE);
}

// Ensure persisted session secret & metadata exist without touching existing user credentials
if (!fs.existsSync(LOCAL_AUTH_FILE) || initialLocalAuth.needsMetadataMigration) {
  persistLocalAuth();
}

function hasAnyLocalAdmin(): boolean {
  return Array.from(usersByEmail.values()).some((u) => u.role === 'admin' && u.isActive);
}

function isAdminSetupLocked(): boolean {
  return Boolean(localAuthMeta.adminSetupCompleted || localAuthMeta.setupLocked || hasAnyLocalAdmin());
}

const BCRYPT_ROUNDS = 12;

async function hashPasswordBcrypt(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_ROUNDS);
}

async function verifyPasswordSmart(password: string, user: StoredUser): Promise<boolean> {
  if (!user.passwordHash) return false;
  if (
    user.passwordHash.startsWith('$2a$') ||
    user.passwordHash.startsWith('$2b$') ||
    user.passwordHash.startsWith('$2y$')
  ) {
    return bcrypt.compare(password, user.passwordHash);
  }
  if (!user.salt) return false;
  const derived = crypto.scryptSync(password, user.salt, 64);
  const storedBuf = Buffer.from(user.passwordHash, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

function signToken(payload: SessionPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token: string): SessionPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionPayload;
    if (!parsed.exp || Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

// Seed initial admin ONLY on pristine first install if ENV_ADMIN_PASSWORD & ENV_ADMIN_EMAIL are set and setup is NOT locked
if (
  !isAdminSetupLocked() &&
  ENV_ADMIN_EMAIL &&
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(ENV_ADMIN_EMAIL) &&
  ENV_ADMIN_PASSWORD.length >= 8
) {
  const hash = bcrypt.hashSync(ENV_ADMIN_PASSWORD, BCRYPT_ROUNDS);
  const nowIso = new Date().toISOString();
  const envAdmin: StoredUser = {
    id: 'admin_primary',
    email: ENV_ADMIN_EMAIL,
    username: ENV_ADMIN_EMAIL.split('@')[0],
    displayName: 'Nazmul Anam Mollah',
    role: 'admin',
    passwordHash: hash,
    salt: '',
    hashAlgorithm: 'bcrypt',
    mustChangePassword: true,
    isActive: true,
    photoUrl: '',
    bio: 'Creative Technologist, UI/UX Architect & Full-Stack Builder.',
    notifyNewsletter: true,
    notifyCommentReplies: true,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
  indexStoredUser(envAdmin);
  localAuthMeta.adminSetupCompleted = true;
  localAuthMeta.setupLocked = true;
  localAuthMeta.adminInitializedAt = nowIso;
  localAuthMeta.adminPrimaryId = envAdmin.id;
  persistLocalAuth();
}

function sanitizeUser(u: StoredUser) {
  return {
    id: u.id,
    email: u.email,
    username: u.username || '',
    displayName: u.displayName,
    role: u.role,
    mustChangePassword: u.mustChangePassword,
    isActive: u.isActive,
    photoUrl: u.photoUrl,
    bio: u.bio,
    notifyNewsletter: u.notifyNewsletter,
    notifyCommentReplies: u.notifyCommentReplies,
    createdAt: u.createdAt,
  };
}

interface AuthedRequest extends Request {
  authUser?: {
    uid: string;
    email: string;
    role: 'admin' | 'user';
    source: 'session' | 'firebase';
  };
}

async function verifyFirebaseIdToken(idToken: string): Promise<{ uid: string; email: string; emailVerified: boolean } | null> {
  try {
    const res = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseConfig.apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      },
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      users?: Array<{ localId?: string; email?: string; emailVerified?: boolean }>;
    };
    const fbUser = data.users?.[0];
    if (!fbUser?.localId || !fbUser?.email) return null;
    return {
      uid: fbUser.localId,
      email: fbUser.email.toLowerCase(),
      emailVerified: Boolean(fbUser.emailVerified),
    };
  } catch {
    return null;
  }
}

async function requireSessionOrFirebaseAuth(
  req: AuthedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  const session = verifyToken(token);
  if (session) {
    const user = findUserByIdentifier(session.email);
    if (!user || !user.isActive) {
      res.status(403).json({ error: 'Account inactive or unavailable' });
      return;
    }
    req.authUser = {
      uid: session.uid,
      email: user.email,
      role: session.role,
      source: 'session',
    };
    next();
    return;
  }

  const fbUser = await verifyFirebaseIdToken(token);
  if (fbUser && fbUser.emailVerified) {
    const role: 'admin' | 'user' = BOOTSTRAP_ADMIN_EMAILS.has(fbUser.email) ? 'admin' : 'user';
    req.authUser = {
      uid: fbUser.uid,
      email: fbUser.email,
      role,
      source: 'firebase',
    };
    next();
    return;
  }

  res.status(401).json({ error: 'Invalid or expired authentication token' });
}

// --- Dynamic SEO State ---
let seoCache = {
  baseUrl: process.env['APP_URL'] || 'https://nazmulanammollah.dev',
  robotsTxt: `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /adminnazmul\nDisallow: /dashboard\nSitemap: ${(process.env['APP_URL'] || 'https://nazmulanammollah.dev').replace(/\/$/, '')}/sitemap.xml`,
  projectSlugs: [
    'nexus-spatial-analytics',
    'aether-digital-platform',
    'prism-editorial-identity',
    'chronos-commerce-engine',
    'vanguard-security-portal',
    'lumina-design-system',
  ],
  blogSlugs: [
    'architecting-future-human-interfaces',
    'seo-architecture-for-modern-spas',
    'design-systems-at-scale',
    'performance-engineering-core-web-vitals',
  ],
};

// --- Rate limit & brute-force lockout protection ---
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(key);
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxRequests) return false;
  entry.count += 1;
  return true;
}

const loginLockoutMap = new Map<string, { failures: number; lockedUntil: number; firstFailureAt: number }>();
function isLoginLockedOut(key: string): number {
  const entry = loginLockoutMap.get(key);
  if (!entry) return 0;
  const now = Date.now();
  if (entry.lockedUntil > now) {
    return Math.ceil((entry.lockedUntil - now) / 1000);
  }
  if (now - entry.firstFailureAt > 15 * 60_000) {
    loginLockoutMap.delete(key);
  }
  return 0;
}

function recordLoginFailure(key: string): void {
  const now = Date.now();
  const prev = loginLockoutMap.get(key);
  if (!prev || now - prev.firstFailureAt > 15 * 60_000) {
    loginLockoutMap.set(key, { failures: 1, lockedUntil: 0, firstFailureAt: now });
    return;
  }
  const failures = prev.failures + 1;
  const lockedUntil = failures >= 8 ? now + 5 * 60_000 : 0;
  loginLockoutMap.set(key, { failures, lockedUntil, firstFailureAt: prev.firstFailureAt });
}

function clearLoginFailures(key: string): void {
  loginLockoutMap.delete(key);
}

let adminClaimInProgress = false;

const ALLOWED_MIME_TYPES: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/svg+xml': '.svg',
  'application/pdf': '.pdf',
};

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '6mb' }));

  // Serve uploaded files safely
  app.use('/uploads', express.static(UPLOADS_DIR, { maxAge: '7d', dotfiles: 'deny' }));

  // Health
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // --- Auth Endpoints ---
  app.get('/api/auth/admin-status', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    const adminExists = hasAnyLocalAdmin();
    const setupLocked = isAdminSetupLocked();
    res.json({
      claimed: setupLocked,
      adminInitialized: adminExists,
      adminSetupCompleted: Boolean(localAuthMeta.adminSetupCompleted || adminExists),
      setupLocked,
      accountCreatedAt: localAuthMeta.adminInitializedAt,
      envConfigured: ENV_ADMIN_PASSWORD.length >= 8,
    });
  });

  app.post('/api/auth/claim-admin', async (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(`claim:${ip}`, 10, 15 * 60_000)) {
      res.status(429).json({ error: 'Too many setup attempts. Please try again later.' });
      return;
    }

    // Atomic check & synchronous lock acquisition before any async operation
    if (adminClaimInProgress || isAdminSetupLocked()) {
      res.status(403).json({
        error: 'Initial administrator setup is permanently completed and locked. Please sign in.',
        setupLocked: true,
      });
      return;
    }
    adminClaimInProgress = true;

    try {
      if (isAdminSetupLocked()) {
        res.status(403).json({
          error: 'Initial administrator setup is permanently completed and locked. Please sign in.',
          setupLocked: true,
        });
        return;
      }

      const { email, username, identifier, password, confirmPassword, displayName } = req.body as {
        email?: string;
        username?: string;
        identifier?: string;
        password?: string;
        confirmPassword?: string;
        displayName?: string;
      };

      const rawIdentifier = (identifier || email || username || '').trim().toLowerCase();
      if (!rawIdentifier) {
        res.status(400).json({ error: 'Administrator email or username is required.' });
        return;
      }

      const isEmail = rawIdentifier.includes('@');
      if (isEmail) {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawIdentifier) || rawIdentifier.length > 160) {
          res.status(400).json({ error: 'Please enter a valid administrator email address.' });
          return;
        }
      } else {
        if (!/^[a-z0-9._-]{3,64}$/.test(rawIdentifier)) {
          res.status(400).json({
            error: 'Username must be 3–64 characters using letters, numbers, dots, underscores, or hyphens.',
          });
          return;
        }
      }

      if (typeof password !== 'string' || password.length < 8 || password.length > 128) {
        res.status(400).json({ error: 'Password must be between 8 and 128 characters.' });
        return;
      }
      if (!password.trim()) {
        res.status(400).json({ error: 'Password cannot be blank or whitespace only.' });
        return;
      }
      if (typeof confirmPassword !== 'string' || password !== confirmPassword) {
        res.status(400).json({ error: 'Password and confirm password do not match.' });
        return;
      }

      const hash = await hashPasswordBcrypt(password);
      const nowIso = new Date().toISOString();
      const storedEmail = rawIdentifier;
      const storedUsername = isEmail ? rawIdentifier.split('@')[0] : rawIdentifier;

      const adminUser: StoredUser = {
        id: 'admin_primary',
        email: storedEmail,
        username: storedUsername,
        displayName: (displayName || 'Nazmul Anam Mollah').trim().slice(0, 80) || 'Nazmul Anam Mollah',
        role: 'admin',
        passwordHash: hash,
        salt: '',
        hashAlgorithm: 'bcrypt',
        mustChangePassword: false,
        isActive: true,
        photoUrl: '',
        bio: 'Mobile Phone & Software Technician, UI/UX Architect & China Mobile Parts Importer.',
        notifyNewsletter: true,
        notifyCommentReplies: true,
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      indexStoredUser(adminUser);
      localAuthMeta.adminSetupCompleted = true;
      localAuthMeta.setupLocked = true;
      localAuthMeta.adminInitializedAt = nowIso;
      localAuthMeta.adminPrimaryId = adminUser.id;
      persistLocalAuth();

      const token = signToken({
        uid: adminUser.id,
        email: adminUser.email,
        role: 'admin',
        exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
      });

      res.status(201).json({
        token,
        user: sanitizeUser(adminUser),
        setupStatus: {
          adminInitialized: true,
          adminSetupCompleted: true,
          setupLocked: true,
          accountCreatedAt: nowIso,
        },
      });
    } finally {
      adminClaimInProgress = false;
    }
  });

  app.post('/api/auth/register', async (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(`reg:${ip}`, 12, 60_000)) {
      res.status(429).json({ error: 'Too many registration attempts. Try again shortly.' });
      return;
    }
    const { email, password, displayName } = req.body as {
      email?: string;
      password?: string;
      displayName?: string;
    };
    const normalizedEmail = (email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    if (!password || password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Password must be at least 8 characters long.' });
      return;
    }
    if (!displayName || displayName.trim().length < 2) {
      res.status(400).json({ error: 'Display name must be at least 2 characters.' });
      return;
    }
    if (findUserByIdentifier(normalizedEmail)) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }
    const hash = await hashPasswordBcrypt(password);
    const nowIso = new Date().toISOString();
    const newUser: StoredUser = {
      id: `usr_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`,
      email: normalizedEmail,
      displayName: displayName.trim().slice(0, 80),
      role: 'user',
      passwordHash: hash,
      salt: '',
      hashAlgorithm: 'bcrypt',
      mustChangePassword: false,
      isActive: true,
      photoUrl: '',
      bio: '',
      notifyNewsletter: true,
      notifyCommentReplies: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    indexStoredUser(newUser);
    persistLocalAuth();
    const token = signToken({
      uid: newUser.id,
      email: newUser.email,
      role: 'user',
      exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
    });
    res.status(201).json({ token, user: sanitizeUser(newUser) });
  });

  app.post('/api/auth/login', async (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(`login:${ip}`, 20, 60_000)) {
      res.status(429).json({ error: 'Too many login attempts. Please wait a minute.' });
      return;
    }
    const { email, identifier, password } = req.body as {
      email?: string;
      identifier?: string;
      password?: string;
    };
    const normalizedIdentifier = (identifier || email || '').trim().toLowerCase();
    if (!normalizedIdentifier || !password) {
      res.status(400).json({ error: 'Email or username and password are required.' });
      return;
    }

    const lockoutKey = `${ip}:${normalizedIdentifier}`;
    const waitSeconds = isLoginLockedOut(lockoutKey);
    if (waitSeconds > 0) {
      res.setHeader('Retry-After', String(waitSeconds));
      res.status(429).json({
        error: `Too many failed login attempts. Please wait ${Math.ceil(waitSeconds / 60)} minute(s) before trying again.`,
      });
      return;
    }

    const user = findUserByIdentifier(normalizedIdentifier);
    if (!user || !(await verifyPasswordSmart(password, user))) {
      recordLoginFailure(lockoutKey);
      res.status(401).json({ error: 'Invalid credentials.' });
      return;
    }
    if (!user.isActive) {
      res.status(403).json({ error: 'Your account has been deactivated by an administrator.' });
      return;
    }
    clearLoginFailures(lockoutKey);
    const token = signToken({
      uid: user.id,
      email: user.email,
      role: user.role,
      exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
    });
    res.json({ token, user: sanitizeUser(user) });
  });

  app.get('/api/auth/me', requireSessionOrFirebaseAuth, (req: AuthedRequest, res) => {
    const email = req.authUser?.email || '';
    const stored = findUserByIdentifier(email);
    if (stored) {
      res.json({ user: sanitizeUser(stored) });
      return;
    }
    res.json({
      user: {
        id: req.authUser?.uid,
        email,
        displayName: email.split('@')[0],
        role: req.authUser?.role || 'user',
        mustChangePassword: false,
        isActive: true,
      },
    });
  });

  app.post('/api/auth/change-password', requireSessionOrFirebaseAuth, async (req: AuthedRequest, res) => {
    if (req.authUser?.source !== 'session') {
      res.status(400).json({ error: 'Password management is unavailable for this session type.' });
      return;
    }
    const { currentPassword, newPassword } = req.body as {
      currentPassword?: string;
      newPassword?: string;
    };
    if (!currentPassword || !newPassword || newPassword.length < 8 || newPassword.length > 128) {
      res.status(400).json({ error: 'New password must be between 8 and 128 characters.' });
      return;
    }
    const user = findUserByIdentifier(req.authUser.email);
    if (!user || !(await verifyPasswordSmart(currentPassword, user))) {
      res.status(401).json({ error: 'Current password is incorrect.' });
      return;
    }
    user.passwordHash = await hashPasswordBcrypt(newPassword);
    user.salt = '';
    user.hashAlgorithm = 'bcrypt';
    user.mustChangePassword = false;
    user.updatedAt = new Date().toISOString();
    persistLocalAuth();
    res.json({ user: sanitizeUser(user), message: 'Password updated successfully.' });
  });

  app.get('/api/admin/security-status', requireSessionOrFirebaseAuth, (req: AuthedRequest, res) => {
    if (req.authUser?.role !== 'admin') {
      res.status(403).json({ error: 'Administrator permission required.' });
      return;
    }
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    const primaryAdmin =
      Array.from(usersByEmail.values()).find((u) => u.id === localAuthMeta.adminPrimaryId) ||
      Array.from(usersByEmail.values()).find((u) => u.role === 'admin' && u.isActive);
    const mainCfg = (cmsOverrides.configs.main?.payload || {}) as Record<string, unknown>;
    const adminExists = Boolean(primaryAdmin) || req.authUser.source === 'firebase';
    res.json({
      adminInitialized: adminExists,
      adminSetupCompleted: Boolean(localAuthMeta.adminSetupCompleted || hasAnyLocalAdmin()),
      setupLocked: isAdminSetupLocked(),
      accountCreatedAt: localAuthMeta.adminInitializedAt || primaryAdmin?.createdAt || null,
      adminIdentifier: primaryAdmin?.email || req.authUser.email,
      adminUsername: primaryAdmin?.username || '',
      hashAlgorithm: primaryAdmin
        ? primaryAdmin.passwordHash.startsWith('$2')
          ? 'bcrypt'
          : 'scrypt'
        : 'firebase',
      authSource: req.authUser.source,
      appearance: {
        mode: mainCfg['themeDefault'] === 'dark' ? 'dark' : 'light',
        accent: normalizeServerThemeAccent(mainCfg['themeAccent']),
        animationEnabled: mainCfg['themeAnimationEnabled'] !== false,
        animationIntensity:
          mainCfg['themeAnimationIntensity'] === 'low' ||
          mainCfg['themeAnimationIntensity'] === 'high'
            ? mainCfg['themeAnimationIntensity']
            : 'medium',
      },
    });
  });

  app.patch('/api/auth/profile', requireSessionOrFirebaseAuth, (req: AuthedRequest, res) => {
    if (req.authUser?.source !== 'session') {
      res.status(200).json({ ok: true });
      return;
    }
    const user = usersByEmail.get(req.authUser.email);
    if (!user) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    const { displayName, bio, photoUrl, notifyNewsletter, notifyCommentReplies } = req.body as Partial<StoredUser>;
    if (typeof displayName === 'string' && displayName.trim().length >= 2) {
      user.displayName = displayName.trim().slice(0, 80);
    }
    if (typeof bio === 'string') {
      user.bio = bio.trim().slice(0, 400);
    }
    if (typeof photoUrl === 'string' && (photoUrl === '' || /^https?:\/\/|^\/uploads\/|^\/src\/assets\//.test(photoUrl))) {
      user.photoUrl = photoUrl.slice(0, 500);
    }
    if (typeof notifyNewsletter === 'boolean') user.notifyNewsletter = notifyNewsletter;
    if (typeof notifyCommentReplies === 'boolean') user.notifyCommentReplies = notifyCommentReplies;
    persistLocalAuth();
    res.json({ user: sanitizeUser(user) });
  });

  // Admin user directory (for session users)
  app.get('/api/admin/users', requireSessionOrFirebaseAuth, (req: AuthedRequest, res) => {
    if (req.authUser?.role !== 'admin') {
      res.status(403).json({ error: 'Administrator permission required.' });
      return;
    }
    const list = Array.from(usersByEmail.values()).map(sanitizeUser);
    res.json({ users: list });
  });

  app.patch('/api/admin/users/:email', requireSessionOrFirebaseAuth, (req: AuthedRequest, res) => {
    if (req.authUser?.role !== 'admin') {
      res.status(403).json({ error: 'Administrator permission required.' });
      return;
    }
    const targetEmail = decodeURIComponent(req.params['email'] || '').toLowerCase();
    const target = usersByEmail.get(targetEmail);
    if (!target) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    const { role, isActive } = req.body as { role?: 'admin' | 'user'; isActive?: boolean };
    if (target.id !== 'admin_primary' && target.email !== req.authUser.email) {
      if (role === 'admin' || role === 'user') {
        target.role = role;
      }
      if (typeof isActive === 'boolean') {
        target.isActive = isActive;
      }
      persistLocalAuth();
    }
    res.json({ user: sanitizeUser(target) });
  });

  // --- Secure Media Upload Endpoint ---
  app.post('/api/media/upload', requireSessionOrFirebaseAuth, (req: AuthedRequest, res) => {
    if (req.authUser?.role !== 'admin') {
      res.status(403).json({ error: 'Only administrators can upload media assets.' });
      return;
    }
    const { filename, mimeType, base64Data } = req.body as {
      filename?: string;
      mimeType?: string;
      base64Data?: string;
    };
    if (!mimeType || !ALLOWED_MIME_TYPES[mimeType]) {
      res.status(400).json({ error: 'Unsupported file type. Allowed: JPEG, PNG, WebP, SVG, PDF.' });
      return;
    }
    if (!base64Data || typeof base64Data !== 'string') {
      res.status(400).json({ error: 'Missing file content.' });
      return;
    }
    const cleanBase64 = base64Data.includes(',') ? base64Data.split(',')[1] || '' : base64Data;
    const buffer = Buffer.from(cleanBase64, 'base64');
    if (buffer.length === 0 || buffer.length > 4 * 1024 * 1024) {
      res.status(400).json({ error: 'File size must be between 1 byte and 4 MB.' });
      return;
    }

    const baseSafe = (filename || 'asset')
      .replace(/\.[^/.]+$/, '')
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .slice(0, 48);
    const ext = ALLOWED_MIME_TYPES[mimeType];
    const finalName = `${baseSafe}_${crypto.randomBytes(6).toString('hex')}${ext}`;
    const resolvedTarget = path.resolve(UPLOADS_DIR, finalName);
    if (!resolvedTarget.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid upload path.' });
      return;
    }
    fs.writeFileSync(resolvedTarget, buffer);
    res.status(201).json({
      url: `/uploads/${finalName}`,
      name: finalName,
      mimeType,
      sizeBytes: buffer.length,
    });
  });

  // --- Dynamic YouTube Channel Sync Helper & Proxy (Auto-syncs every 10 minutes + SEO titles) ---
  const YOUTUBE_AUTO_SYNC_INTERVAL_MS = 10 * 60 * 1000;

  const formatSeoVideoTitleServer = (rawTitle: string, channelTitle = 'Anamz Tech Zone'): string => {
    const original = String(rawTitle || '').trim();
    if (!original) return `${channelTitle} Tech Tutorial`;

    let cleaned = original
      .replace(/\|\s*(?:ATZ|Anamz\s*Tech\s*Zone)\s*\|?/gi, ' ')
      .replace(/\[\s*(?:ATZ|Anamz\s*Tech\s*Zone)\s*\]/gi, ' ')
      .replace(/\s*\/\s*/g, ' – ')
      .replace(/[|]+/g, ' – ')
      .replace(/!{2,}/g, '!')
      .replace(/\s*[–—-]{2,}\s*/g, ' – ')
      .replace(/\s{2,}/g, ' ')
      .replace(/^[\s–—\-:|]+|[\s–—\-:|]+$/g, '')
      .trim()
      .replace(/\s+([?,.:!])/g, '$1');

    const lower = cleaned.toLowerCase();
    if (cleaned.length < 44 && !lower.includes('anamz') && !lower.includes('nazmul')) {
      cleaned = `${cleaned} – ${channelTitle}`;
    } else if (cleaned.length > 96) {
      cleaned = `${cleaned.slice(0, 93).replace(/\s+\S*$/, '').trim()}…`;
    }
    return cleaned || original;
  };

  interface SyncedVideoRecord {
    id: string;
    title: string;
    rawTitle?: string;
    youtubeUrl: string;
    videoId: string;
    category: string;
    description: string;
    publishedAt: string;
    duration: string;
    thumbnailUrl: string;
    featured: boolean;
  }

  const fetchYouTubeChannelFeed = async (
    rawUrl: string,
    rawHandle: string,
  ): Promise<{
    ok: boolean;
    error?: string;
    status?: number;
    channelId?: string;
    channelUrl: string;
    channelHandle: string;
    channelInfo?: {
      title: string;
      description: string;
      avatarUrl: string;
      handle: string;
      channelUrl: string;
    };
    videos: SyncedVideoRecord[];
    syncedAt?: string;
  }> => {
    let targetPageUrl = '';
    let directChannelId = '';
    let parsedHandle = '';

    if (rawUrl) {
      try {
        const parsed = new URL(rawUrl.startsWith('http') ? rawUrl : `https://${rawUrl}`);
        const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
        if (host !== 'youtube.com' && host !== 'm.youtube.com') {
          return {
            ok: false,
            status: 400,
            error: 'Please provide a valid youtube.com channel link.',
            channelUrl: '',
            channelHandle: rawHandle,
            videos: [],
          };
        }
        const pathParts = parsed.pathname.split('/').filter(Boolean);
        if (pathParts[0] === 'channel' && pathParts[1] && /^UC[a-zA-Z0-9_-]{20,30}$/.test(pathParts[1])) {
          directChannelId = pathParts[1];
          targetPageUrl = `https://www.youtube.com/channel/${directChannelId}`;
        } else if (pathParts[0] && pathParts[0].startsWith('@')) {
          parsedHandle = pathParts[0];
          targetPageUrl = `https://www.youtube.com/${encodeURIComponent(parsedHandle)}`;
        } else if (pathParts[0] === 'c' || pathParts[0] === 'user') {
          targetPageUrl = `https://www.youtube.com/${pathParts[0]}/${encodeURIComponent(pathParts[1] || '')}`;
        } else if (pathParts[0]) {
          targetPageUrl = `https://www.youtube.com/${encodeURIComponent(pathParts[0])}`;
        } else {
          targetPageUrl = 'https://www.youtube.com/@anamztechzone';
        }
      } catch {
        return {
          ok: false,
          status: 400,
          error: 'Invalid YouTube channel URL format.',
          channelUrl: '',
          channelHandle: rawHandle,
          videos: [],
        };
      }
    } else {
      const cleanHandle = (rawHandle || '@anamztechzone').trim();
      const normalizedHandle = cleanHandle.startsWith('@') ? cleanHandle : `@${cleanHandle}`;
      if (!/^@[a-zA-Z0-9._-]{2,60}$/.test(normalizedHandle)) {
        return {
          ok: false,
          status: 400,
          error: 'Invalid YouTube channel handle.',
          channelUrl: '',
          channelHandle: cleanHandle,
          videos: [],
        };
      }
      parsedHandle = normalizedHandle;
      targetPageUrl = `https://www.youtube.com/${encodeURIComponent(normalizedHandle)}`;
    }

    const decodeEntities = (s: string) =>
      s
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/\\u0026/g, '&')
        .trim();

    try {
      let channelId = directChannelId;
      let channelTitle = '';
      let channelDescription = '';
      let channelAvatar = '';
      let html = '';

      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 6500);
        const pageRes = await fetch(targetPageUrl, {
          headers: {
            'User-Agent':
              'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
            'Accept-Language': 'en-US,en;q=0.9',
            Cookie: 'SOCS=CAI',
          },
          signal: controller.signal,
        });
        clearTimeout(timer);
        if (pageRes.ok) {
          html = await pageRes.text();
          if (!channelId) {
            const cidMatch =
              html.match(/<link[^>]+rel="canonical"[^>]+href="https?:\/\/www\.youtube\.com\/channel\/(UC[a-zA-Z0-9_-]{20,30})"/) ||
              html.match(/"externalId":"(UC[a-zA-Z0-9_-]{20,30})"/) ||
              html.match(/"channelId":"(UC[a-zA-Z0-9_-]{20,30})"/) ||
              html.match(/"browseId":"(UC[a-zA-Z0-9_-]{20,30})"/) ||
              html.match(/<meta[^>]+itemprop="identifier"[^>]+content="(UC[a-zA-Z0-9_-]{20,30})"/) ||
              html.match(/youtube\.com\/channel\/(UC[a-zA-Z0-9_-]{20,30})/);
            channelId = cidMatch?.[1] || '';
          }

          const titleMatch =
            html.match(/<meta[^>]+property="og:title"[^>]+content="([^"]+)"/) ||
            html.match(/<meta[^>]+name="title"[^>]+content="([^"]+)"/);
          const descMatch =
            html.match(/<meta[^>]+property="og:description"[^>]+content="([^"]*)"/) ||
            html.match(/<meta[^>]+name="description"[^>]+content="([^"]*)"/);
          const imgMatch =
            html.match(/<meta[^>]+property="og:image"[^>]+content="([^"]+)"/) ||
            html.match(/<link[^>]+rel="image_src"[^>]+href="([^"]+)"/);
          const handleMatch = html.match(/"canonicalBaseUrl":"\/(@[^"]+)"/);

          if (titleMatch?.[1]) channelTitle = decodeEntities(titleMatch[1]);
          if (descMatch?.[1]) channelDescription = decodeEntities(descMatch[1]);
          if (imgMatch?.[1]) channelAvatar = decodeEntities(imgMatch[1]);
          if (!parsedHandle && handleMatch?.[1]) parsedHandle = handleMatch[1];
        }
      } catch {
        // Proceed if channelId was directly known from URL
      }

      if (!channelId) {
        return {
          ok: false,
          channelUrl: targetPageUrl,
          channelHandle: parsedHandle,
          videos: [],
        };
      }

      let videos: SyncedVideoRecord[] = [];
      const brandLabel = channelTitle || 'Anamz Tech Zone';

      try {
        const feedController = new AbortController();
        const feedTimer = setTimeout(() => feedController.abort(), 5500);
        const feedRes = await fetch(
          `https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(channelId)}`,
          { signal: feedController.signal },
        );
        clearTimeout(feedTimer);
        if (feedRes.ok) {
          const xml = await feedRes.text();
          if (!channelTitle) {
            const rssAuthor = xml.match(/<feed[\s\S]*?<title>([^<]+)<\/title>/);
            if (rssAuthor?.[1]) channelTitle = decodeEntities(rssAuthor[1]);
          }
          const entries = xml.match(/<entry>[\s\S]*?<\/entry>/g) || [];
          videos = entries
            .slice(0, 15)
            .map((entry, idx) => {
              const vidMatch = entry.match(/<yt:videoId>([^<]+)<\/yt:videoId>/);
              const titleMatch = entry.match(/<title>([^<]+)<\/title>/);
              const pubMatch = entry.match(/<published>([^<]+)<\/published>/);
              const descMatch = entry.match(/<media:description>([\s\S]*?)<\/media:description>/);
              const videoId = (vidMatch?.[1] || '').trim();
              if (!/^[a-zA-Z0-9_-]{6,20}$/.test(videoId)) return null;
              const rawVideoTitle = decodeEntities(titleMatch?.[1] || `${brandLabel} Video`);
              return {
                id: `yt_${videoId}`,
                title: formatSeoVideoTitleServer(rawVideoTitle, channelTitle || brandLabel),
                rawTitle: rawVideoTitle,
                youtubeUrl: `https://www.youtube.com/watch?v=${videoId}`,
                videoId,
                category: channelTitle || parsedHandle || 'YouTube Upload',
                description: decodeEntities(descMatch?.[1] || '').slice(0, 260),
                publishedAt: (pubMatch?.[1] || '').slice(0, 10),
                duration: 'YouTube',
                thumbnailUrl: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
                featured: idx < 2,
              };
            })
            .filter((v): v is NonNullable<typeof v> => Boolean(v));
        }
      } catch {
        // Try HTML ytInitialData extraction below
      }

      if (videos.length === 0 && html) {
        const videoMatches = html.matchAll(
          /"videoRenderer":\{"videoId":"([a-zA-Z0-9_-]{11})"[\s\S]{0,1600}?"title":\{"runs":\[\{"text":"([^"]{1,180})"/g,
        );
        const seenIds = new Set<string>();
        for (const match of videoMatches) {
          const vid = match[1];
          const rawVideoTitle = decodeEntities(match[2] || 'YouTube Video');
          if (!vid || seenIds.has(vid)) continue;
          seenIds.add(vid);
          videos.push({
            id: `yt_${vid}`,
            title: formatSeoVideoTitleServer(rawVideoTitle, channelTitle || brandLabel),
            rawTitle: rawVideoTitle,
            youtubeUrl: `https://www.youtube.com/watch?v=${vid}`,
            videoId: vid,
            category: channelTitle || parsedHandle || 'YouTube Upload',
            description:
              channelDescription.slice(0, 260) || `Watch on ${channelTitle || parsedHandle}`,
            publishedAt: new Date().toISOString().slice(0, 10),
            duration: 'YouTube',
            thumbnailUrl: `https://i.ytimg.com/vi/${vid}/hqdefault.jpg`,
            featured: videos.length < 2,
          });
          if (videos.length >= 12) break;
        }
      }

      return {
        ok: true,
        channelId,
        channelUrl: targetPageUrl,
        channelHandle: parsedHandle,
        channelInfo: {
          title: channelTitle,
          description: channelDescription,
          avatarUrl: channelAvatar,
          handle: parsedHandle,
          channelUrl: targetPageUrl,
        },
        videos,
        syncedAt: new Date().toISOString(),
      };
    } catch {
      return {
        ok: false,
        channelUrl: targetPageUrl,
        channelHandle: parsedHandle,
        videos: [],
      };
    }
  };

  let youtubeSyncRunning = false;
  const runServerYoutubeAutoSync = async () => {
    if (youtubeSyncRunning) return;
    youtubeSyncRunning = true;
    try {
      const existingPayload = (cmsOverrides.configs.videos?.payload || {}) as Record<string, unknown>;
      const channelUrl = String(existingPayload['channelUrl'] || 'https://www.youtube.com/@anamztechzone');
      const channelHandle = String(existingPayload['channelHandle'] || '@anamztechzone');
      const result = await fetchYouTubeChannelFeed(channelUrl, channelHandle);
      if (!result.ok || result.videos.length === 0) return;

      const existingVideos = Array.isArray(existingPayload['videos'])
        ? (existingPayload['videos'] as SyncedVideoRecord[])
        : [];
      const syncedIds = new Set(result.videos.map((v) => v.videoId));
      const preservedManual = existingVideos.filter((v) => v && v.videoId && !syncedIds.has(v.videoId));
      const mergedVideos = [...result.videos, ...preservedManual].slice(0, 40);

      cmsOverrides.configs.videos = {
        payload: {
          ...existingPayload,
          channelUrl: String(existingPayload['channelUrl'] || result.channelUrl),
          channelHandle: result.channelInfo?.handle || result.channelHandle || channelHandle,
          channelTitle: result.channelInfo?.title || existingPayload['channelTitle'] || 'Anamz Tech Zone',
          channelAvatar: result.channelInfo?.avatarUrl || existingPayload['channelAvatar'] || '',
          sectionTitle:
            String(existingPayload['sectionTitle'] || '') ||
            `${result.channelInfo?.title || 'Anamz Tech Zone'} · Video Channel`,
          sectionSubtitle:
            String(existingPayload['sectionSubtitle'] || '') ||
            result.channelInfo?.description?.slice(0, 260) ||
            '',
          lastSyncedAt: result.syncedAt || new Date().toISOString(),
          videos: mergedVideos,
        },
        updatedAtMs: Date.now(),
      };
      persistCmsOverrides();
      console.log(
        `[YouTube Auto-Sync] Synced ${result.videos.length} videos for ${result.channelHandle || channelHandle}`,
      );
    } catch {
      // Keep existing videos untouched on transient network failures
    } finally {
      youtubeSyncRunning = false;
    }
  };

  app.get('/api/youtube/channel', async (req, res) => {
    const rawUrl = String(req.query['url'] || '').trim();
    const rawHandle = String(req.query['handle'] || '').trim();
    const result = await fetchYouTubeChannelFeed(rawUrl, rawHandle);
    if (result.status && !result.ok) {
      res.status(result.status).json(result);
      return;
    }
    res.json(result);
  });

  // --- Dynamic SEO Endpoints (Sitemap & Robots.txt) ---
  app.post('/api/seo/sync', requireSessionOrFirebaseAuth, (req: AuthedRequest, res) => {
    if (req.authUser?.role !== 'admin') {
      res.status(403).json({ error: 'Administrator permission required.' });
      return;
    }
    const { baseUrl, robotsTxt, projectSlugs, blogSlugs } = req.body as Partial<typeof seoCache>;
    if (typeof baseUrl === 'string' && /^https?:\/\//.test(baseUrl)) {
      seoCache.baseUrl = baseUrl.replace(/\/$/, '');
    }
    if (typeof robotsTxt === 'string') {
      seoCache.robotsTxt = robotsTxt.slice(0, 4000);
    }
    if (Array.isArray(projectSlugs)) {
      seoCache.projectSlugs = projectSlugs
        .filter((s): s is string => typeof s === 'string' && /^[a-z0-9-]+$/.test(s))
        .slice(0, 200);
    }
    if (Array.isArray(blogSlugs)) {
      seoCache.blogSlugs = blogSlugs
        .filter((s): s is string => typeof s === 'string' && /^[a-z0-9-]+$/.test(s))
        .slice(0, 500);
    }
    res.json({ ok: true, seoCache });
  });

  app.get('/robots.txt', (_req, res) => {
    res.type('text/plain').send(seoCache.robotsTxt);
  });

  app.get('/sitemap.xml', (req, res) => {
    const origin =
      process.env['APP_URL'] ||
      `${req.protocol}://${req.get('host')}` ||
      seoCache.baseUrl;
    const cleanOrigin = origin.replace(/\/$/, '');
    const now = new Date().toISOString().split('T')[0];

    const baseStaticPaths = [
      '/',
      '/biography',
      '/portfolio',
      '/skills',
      '/videos',
      '/store',
      '/blog',
      '/contact',
    ];
    const staticPaths = Array.from(
      new Set([...baseStaticPaths, ...cmsPagesStore.getPublishedSitemapPaths()]),
    );
    const persistedProjectSlugs = Array.isArray(cmsOverrides.lists.projects?.items)
      ? cmsOverrides.lists.projects.items
          .map((item) => (typeof item['slug'] === 'string' ? item['slug'].trim() : ''))
          .filter((s) => /^[a-z0-9-]+$/.test(s))
      : [];
    const persistedBlogSlugs = Array.isArray(cmsOverrides.lists.blog_posts?.items)
      ? cmsOverrides.lists.blog_posts.items
          .filter((item) => item['status'] === 'published')
          .map((item) => (typeof item['slug'] === 'string' ? item['slug'].trim() : ''))
          .filter((s) => /^[a-z0-9-]+$/.test(s))
      : [];
    const mergedProjectSlugs = Array.from(new Set([...persistedProjectSlugs, ...seoCache.projectSlugs]));
    const mergedBlogSlugs = Array.from(new Set([...persistedBlogSlugs, ...seoCache.blogSlugs]));

    const dynamicPaths = [
      ...mergedProjectSlugs.map((slug) => `/portfolio/${slug}`),
      ...mergedBlogSlugs.map((slug) => `/blog/${slug}`),
    ];

    const urls = [...staticPaths, ...dynamicPaths]
      .map(
        (p) => `  <url>
    <loc>${cleanOrigin}${p}</loc>
    <lastmod>${now}</lastmod>
    <changefreq>${p === '/' || p === '/blog' ? 'weekly' : 'monthly'}</changefreq>
    <priority>${p === '/' ? '1.0' : '0.8'}</priority>
  </url>`,
      )
      .join('\n');

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;
    res.type('application/xml').send(xml);
  });

  // --- Persistent Site Config & CMS Lists (for Session Admins & Cross-Auth Sync) ---
  app.get('/api/site-config', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    res.json({ configs: cmsOverrides.configs });
  });

  app.post('/api/admin/site-config/:configType', requireSessionOrFirebaseAuth, (req: AuthedRequest, res) => {
    if (req.authUser?.role !== 'admin') {
      res.status(403).json({ error: 'Administrator permission required.' });
      return;
    }
    const configType = req.params['configType'] as ConfigTypeKey;
    if (!ALLOWED_CONFIG_TYPES.includes(configType)) {
      res.status(400).json({ error: 'Invalid configuration type.' });
      return;
    }
    const { payload } = req.body as { payload?: unknown };
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
      res.status(400).json({ error: 'Configuration payload must be a valid object.' });
      return;
    }
    const updatedAtMs = Date.now();
    let rawObj = { ...(payload as Record<string, unknown>) };
    if (configType === 'main') {
      const existingMain = (cmsOverrides.configs.main?.payload || {}) as Record<string, unknown>;
      const existingBg =
        existingMain['themeBackgrounds'] && typeof existingMain['themeBackgrounds'] === 'object'
          ? (existingMain['themeBackgrounds'] as Record<string, unknown>)
          : {};
      const incomingBg =
        rawObj['themeBackgrounds'] && typeof rawObj['themeBackgrounds'] === 'object'
          ? (rawObj['themeBackgrounds'] as Record<string, unknown>)
          : {};
      rawObj = normalizeServerMainPayload({
        ...rawObj,
        themeBackgrounds: { ...existingBg, ...incomingBg },
      });
      rawObj['themeUpdatedAt'] = Math.max(Number(rawObj['themeUpdatedAt'] || 0), updatedAtMs);
    }
    cmsOverrides.configs[configType] = {
      payload: rawObj,
      updatedAtMs,
    };
    persistCmsOverrides();
    res.json({ ok: true, configType, updatedAtMs, payload: rawObj });
  });

  app.get('/api/cms-lists', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    let isAdminCaller = false;
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.slice('Bearer '.length).trim();
      const session = verifyToken(token);
      if (session && session.role === 'admin' && usersByEmail.get(session.email)?.isActive) {
        isAdminCaller = true;
      } else {
        const fbUser = await verifyFirebaseIdToken(token);
        if (fbUser && fbUser.emailVerified && BOOTSTRAP_ADMIN_EMAILS.has(fbUser.email)) {
          isAdminCaller = true;
        }
      }
    }

    const rawLists = cmsOverrides.lists;
    const filteredBlog = rawLists.blog_posts
      ? {
          ...rawLists.blog_posts,
          items: isAdminCaller
            ? rawLists.blog_posts.items
            : rawLists.blog_posts.items.filter((item) => item['status'] === 'published'),
        }
      : undefined;

    res.json({
      lists: {
        ...rawLists,
        ...(filteredBlog ? { blog_posts: filteredBlog } : {}),
      },
    });
  });

  app.post('/api/admin/cms-lists/:collection', requireSessionOrFirebaseAuth, (req: AuthedRequest, res) => {
    if (req.authUser?.role !== 'admin') {
      res.status(403).json({ error: 'Administrator permission required.' });
      return;
    }
    const colName = req.params['collection'] as ListCollectionKey;
    if (!ALLOWED_LIST_COLLECTIONS.includes(colName)) {
      res.status(400).json({ error: 'Invalid CMS collection name.' });
      return;
    }
    const { items } = req.body as { items?: unknown };
    if (!Array.isArray(items) || items.length > 200) {
      res.status(400).json({ error: 'Items must be an array of at most 200 entries.' });
      return;
    }
    const validItems = items.filter(
      (item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object' && !Array.isArray(item),
    );
    const updatedAtMs = Date.now();
    cmsOverrides.lists[colName] = {
      items: validItems,
      updatedAtMs,
    };
    persistCmsOverrides();
    res.json({ ok: true, collection: colName, updatedAtMs });
  });

  // --- Complete Website Page CMS & Versioning Endpoints ---
  const resolveAdminActor = (req: AuthedRequest): { displayName: string; email: string } => {
    const email = req.authUser?.email || 'admin@site.local';
    const localUser = findUserByIdentifier(email);
    return {
      displayName: localUser?.displayName || email.split('@')[0] || 'Administrator',
      email,
    };
  };

  app.get('/api/pages', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    res.json({ pages: cmsPagesStore.getPublicPagesMap() });
  });

  app.get('/api/admin/pages', requireSessionOrFirebaseAuth, (req: AuthedRequest, res) => {
    if (req.authUser?.role !== 'admin') {
      res.status(403).json({ error: 'Administrator permission required.' });
      return;
    }
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    res.json({ pages: cmsPagesStore.getAllAdminRecords() });
  });

  app.post('/api/admin/pages', requireSessionOrFirebaseAuth, (req: AuthedRequest, res) => {
    if (req.authUser?.role !== 'admin') {
      res.status(403).json({ error: 'Administrator permission required.' });
      return;
    }
    const body = (req.body || {}) as {
      titleEn?: string;
      titleBn?: string;
      slug?: string;
      subtitleEn?: string;
      subtitleBn?: string;
    };
    try {
      const page = cmsPagesStore.createCustomPage(
        {
          titleEn: String(body.titleEn || ''),
          titleBn: typeof body.titleBn === 'string' ? body.titleBn : undefined,
          slug: String(body.slug || ''),
          subtitleEn: typeof body.subtitleEn === 'string' ? body.subtitleEn : undefined,
          subtitleBn: typeof body.subtitleBn === 'string' ? body.subtitleBn : undefined,
        },
        resolveAdminActor(req),
      );
      res.status(201).json({ ok: true, page });
    } catch (err) {
      const code = err instanceof Error ? err.message : 'CREATE_FAILED';
      if (code === 'INVALID_TITLE') {
        res.status(400).json({ error: 'Page title must be at least 2 characters.' });
        return;
      }
      if (code === 'INVALID_SLUG') {
        res.status(400).json({ error: 'Invalid or reserved URL slug.' });
        return;
      }
      if (code === 'SLUG_CONFLICT') {
        res.status(409).json({ error: 'Another page is already using this URL slug.' });
        return;
      }
      res.status(400).json({ error: 'Unable to create custom page.' });
    }
  });

  app.put('/api/admin/pages/:pageId/draft', requireSessionOrFirebaseAuth, (req: AuthedRequest, res) => {
    if (req.authUser?.role !== 'admin') {
      res.status(403).json({ error: 'Administrator permission required.' });
      return;
    }
    const pageId = String(req.params['pageId'] || '');
    const { draft } = (req.body || {}) as { draft?: unknown };
    if (!draft || typeof draft !== 'object' || Array.isArray(draft)) {
      res.status(400).json({ error: 'Draft snapshot object is required.' });
      return;
    }
    try {
      const page = cmsPagesStore.saveDraft(pageId, draft, resolveAdminActor(req));
      res.json({ ok: true, page });
    } catch (err) {
      const code = err instanceof Error ? err.message : 'SAVE_FAILED';
      if (code === 'PAGE_NOT_FOUND') {
        res.status(404).json({ error: 'CMS page not found.' });
        return;
      }
      res.status(400).json({ error: 'Unable to save draft.' });
    }
  });

  app.post('/api/admin/pages/:pageId/publish', requireSessionOrFirebaseAuth, (req: AuthedRequest, res) => {
    if (req.authUser?.role !== 'admin') {
      res.status(403).json({ error: 'Administrator permission required.' });
      return;
    }
    const pageId = String(req.params['pageId'] || '');
    const { snapshot, summary } = (req.body || {}) as { snapshot?: unknown; summary?: unknown };
    try {
      const page = cmsPagesStore.publishPage(
        pageId,
        snapshot && typeof snapshot === 'object' && !Array.isArray(snapshot) ? snapshot : null,
        typeof summary === 'string' ? summary : '',
        resolveAdminActor(req),
      );
      res.json({ ok: true, page });
    } catch (err) {
      const code = err instanceof Error ? err.message : 'PUBLISH_FAILED';
      if (code === 'PAGE_NOT_FOUND') {
        res.status(404).json({ error: 'CMS page not found.' });
        return;
      }
      if (code === 'SLUG_CONFLICT') {
        res.status(409).json({ error: 'Another page is already using this URL slug.' });
        return;
      }
      res.status(400).json({ error: 'Unable to publish page changes.' });
    }
  });

  app.post('/api/admin/pages/:pageId/restore', requireSessionOrFirebaseAuth, (req: AuthedRequest, res) => {
    if (req.authUser?.role !== 'admin') {
      res.status(403).json({ error: 'Administrator permission required.' });
      return;
    }
    const pageId = String(req.params['pageId'] || '');
    const { versionId, mode } = (req.body || {}) as { versionId?: unknown; mode?: unknown };
    if (typeof versionId !== 'string' || !versionId.trim()) {
      res.status(400).json({ error: 'Valid versionId is required.' });
      return;
    }
    const restoreMode: 'draft' | 'publish' = mode === 'publish' ? 'publish' : 'draft';
    try {
      const page = cmsPagesStore.restoreVersion(
        pageId,
        versionId.trim(),
        restoreMode,
        resolveAdminActor(req),
      );
      res.json({ ok: true, page });
    } catch (err) {
      const code = err instanceof Error ? err.message : 'RESTORE_FAILED';
      if (code === 'PAGE_NOT_FOUND') {
        res.status(404).json({ error: 'CMS page not found.' });
        return;
      }
      if (code === 'VERSION_NOT_FOUND') {
        res.status(404).json({ error: 'Selected version snapshot was not found.' });
        return;
      }
      res.status(400).json({ error: 'Unable to restore version.' });
    }
  });

  app.delete('/api/admin/pages/:pageId', requireSessionOrFirebaseAuth, (req: AuthedRequest, res) => {
    if (req.authUser?.role !== 'admin') {
      res.status(403).json({ error: 'Administrator permission required.' });
      return;
    }
    const pageId = String(req.params['pageId'] || '');
    try {
      cmsPagesStore.deleteCustomPage(pageId);
      res.json({ ok: true });
    } catch (err) {
      const code = err instanceof Error ? err.message : 'DELETE_FAILED';
      if (code === 'CORE_PAGE_PROTECTED') {
        res.status(400).json({ error: 'Core built-in pages cannot be deleted.' });
        return;
      }
      if (code === 'PAGE_NOT_FOUND') {
        res.status(404).json({ error: 'CMS page not found.' });
        return;
      }
      res.status(400).json({ error: 'Unable to delete page.' });
    }
  });

  // --- Local Engagement Endpoints (Contacts, Analytics, Comments for Node.js Local Admin) ---
  app.post('/api/contact', (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(`contact:${ip}`, 10, 60_000)) {
      res.status(429).json({ error: 'Too many messages. Please wait a minute.' });
      return;
    }
    const { name, email, subject, message } = req.body as Partial<LocalContactMessage>;
    if (!name || name.trim().length < 2 || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      res.status(400).json({ error: 'Valid name and email are required.' });
      return;
    }
    if (!subject || subject.trim().length < 2 || !message || message.trim().length < 5) {
      res.status(400).json({ error: 'Subject and message body are required.' });
      return;
    }
    const nowIso = new Date().toISOString();
    const record: LocalContactMessage = {
      id: `msg_${crypto.randomBytes(6).toString('hex')}`,
      name: name.trim().slice(0, 100),
      email: email.trim().slice(0, 160),
      subject: subject.trim().slice(0, 180),
      message: message.trim().slice(0, 5000),
      status: 'unread',
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    localEngagement.contacts.unshift(record);
    localEngagement.contacts = localEngagement.contacts.slice(0, 300);
    persistLocalEngagement();
    res.status(201).json({ ok: true, id: record.id });
  });

  app.get('/api/admin/contacts', requireSessionOrFirebaseAuth, (req: AuthedRequest, res) => {
    if (req.authUser?.role !== 'admin') {
      res.status(403).json({ error: 'Administrator permission required.' });
      return;
    }
    res.json({ contacts: localEngagement.contacts });
  });

  app.patch('/api/admin/contacts/:id', requireSessionOrFirebaseAuth, (req: AuthedRequest, res) => {
    if (req.authUser?.role !== 'admin') {
      res.status(403).json({ error: 'Administrator permission required.' });
      return;
    }
    const id = req.params['id'];
    const { status } = req.body as { status?: 'unread' | 'read' | 'replied' };
    if (status !== 'unread' && status !== 'read' && status !== 'replied') {
      res.status(400).json({ error: 'Invalid status.' });
      return;
    }
    const item = localEngagement.contacts.find((c) => c.id === id);
    if (!item) {
      res.status(404).json({ error: 'Message not found.' });
      return;
    }
    item.status = status;
    item.updatedAt = new Date().toISOString();
    persistLocalEngagement();
    res.json({ ok: true });
  });

  app.delete('/api/admin/contacts/:id', requireSessionOrFirebaseAuth, (req: AuthedRequest, res) => {
    if (req.authUser?.role !== 'admin') {
      res.status(403).json({ error: 'Administrator permission required.' });
      return;
    }
    const id = req.params['id'];
    localEngagement.contacts = localEngagement.contacts.filter((c) => c.id !== id);
    persistLocalEngagement();
    res.json({ ok: true });
  });

  app.post('/api/analytics/view', (req, res) => {
    const { path: pathUrl, pageTitle, deviceType } = req.body as Partial<LocalAnalyticsEvent>;
    if (!pathUrl || typeof pathUrl !== 'string') {
      res.status(400).json({ ok: false });
      return;
    }
    const validDevice: 'desktop' | 'tablet' | 'mobile' =
      deviceType === 'mobile' || deviceType === 'tablet' ? deviceType : 'desktop';
    localEngagement.analytics.push({
      id: `pv_${crypto.randomBytes(5).toString('hex')}`,
      path: pathUrl.slice(0, 200),
      pageTitle: String(pageTitle || '').slice(0, 160),
      deviceType: validDevice,
      createdAt: new Date().toISOString(),
    });
    if (localEngagement.analytics.length > 1000) {
      localEngagement.analytics = localEngagement.analytics.slice(-1000);
    }
    persistLocalEngagement();
    res.json({ ok: true });
  });

  app.get('/api/admin/analytics', requireSessionOrFirebaseAuth, (req: AuthedRequest, res) => {
    if (req.authUser?.role !== 'admin') {
      res.status(403).json({ error: 'Administrator permission required.' });
      return;
    }
    const byDevice: Record<string, number> = { desktop: 0, tablet: 0, mobile: 0 };
    const pathCounts: Record<string, number> = {};
    for (const ev of localEngagement.analytics) {
      byDevice[ev.deviceType] = (byDevice[ev.deviceType] || 0) + 1;
      pathCounts[ev.path] = (pathCounts[ev.path] || 0) + 1;
    }
    const topPaths = Object.entries(pathCounts)
      .map(([p, count]) => ({ path: p, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
    res.json({
      totalViews: localEngagement.analytics.length,
      byDevice,
      topPaths,
    });
  });

  app.get('/api/admin/comments', requireSessionOrFirebaseAuth, (req: AuthedRequest, res) => {
    if (req.authUser?.role !== 'admin') {
      res.status(403).json({ error: 'Administrator permission required.' });
      return;
    }
    res.json({ comments: localEngagement.comments });
  });

  app.patch('/api/admin/comments/:id', requireSessionOrFirebaseAuth, (req: AuthedRequest, res) => {
    if (req.authUser?.role !== 'admin') {
      res.status(403).json({ error: 'Administrator permission required.' });
      return;
    }
    const { status } = req.body as { status?: 'approved' | 'rejected' | 'pending' };
    if (status !== 'approved' && status !== 'rejected' && status !== 'pending') {
      res.status(400).json({ error: 'Invalid status.' });
      return;
    }
    const item = localEngagement.comments.find((c) => c.id === req.params['id']);
    if (!item) {
      res.status(404).json({ error: 'Comment not found.' });
      return;
    }
    item.status = status;
    item.updatedAt = new Date().toISOString();
    persistLocalEngagement();
    res.json({ ok: true });
  });

  app.delete('/api/admin/comments/:id', requireSessionOrFirebaseAuth, (req: AuthedRequest, res) => {
    if (req.authUser?.role !== 'admin') {
      res.status(403).json({ error: 'Administrator permission required.' });
      return;
    }
    localEngagement.comments = localEngagement.comments.filter((c) => c.id !== req.params['id']);
    persistLocalEngagement();
    res.json({ ok: true });
  });

  // Ensure unmatched /api routes and /api errors ALWAYS return JSON (never HTML <!DOCTYPE>)
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });
  app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
    if (req.path.startsWith('/api')) {
      const message = err instanceof Error ? err.message : 'Internal server error.';
      res.status(500).json({ error: message });
      return;
    }
    next(err);
  });

  const httpServer = http.createServer(app);

  // --- Vite Dev Middleware / Production Static Serving ---
  if (!IS_PROD) {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        ws: { server: httpServer },
        watch: process.env.DISABLE_HMR === 'true' ? null : {},
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(DIST_DIR, { maxAge: '7d' }));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(DIST_DIR, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
    // Initial background YouTube sync + recurring 10-minute auto-sync
    const initialTimer = setTimeout(() => {
      void runServerYoutubeAutoSync();
    }, 5000);
    initialTimer.unref();
    const intervalTimer = setInterval(() => {
      void runServerYoutubeAutoSync();
    }, YOUTUBE_AUTO_SYNC_INTERVAL_MS);
    intervalTimer.unref();
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
