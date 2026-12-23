import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  BarChart3,
  Briefcase,
  Building2,
  Check,
  Copy,
  Database,
  FileText,
  Link2,
  Wrench,
  Globe,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  MessageCircle,
  Moon,
  Palette,
  Package,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Sun,
  Trash2,
  Upload,
  Users,
  Youtube,
} from 'lucide-react';
import { PageCmsEditor } from '../components/PageCmsEditor';
import { SafeImage } from '../components/SharedUI';
import { parseTawkToInput } from '../components/TawkToWidget';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { normalizeThemeId, THEME_ACCENTS, useTheme } from '../context/ThemeContext';
import { DEFAULT_SERVICES, DEMO_PRODUCTS, JOURNAL_TOPICS } from '../data/seedData';
import {
  isBrowserSessionToken,
  parseApiJson,
  syncYouTubeClientFallback,
} from '../lib/apiJson';
import { formatSeoVideoTitle } from '../lib/seoVideo';
import { extractYouTubeId } from './VideosPage';
import {
  deleteBlogComment,
  deleteBlogPostById,
  deleteContactMessage,
  deleteMediaAsset,
  deleteProjectById,
  deleteSkillById,
  fetchAllComments,
  fetchAnalyticsSummary,
  fetchContactMessages,
  fetchFirestoreUsers,
  moderateBlogComment,
  resetSiteThemeToDefault,
  saveBlogPost,
  saveMediaAssetRecord,
  saveProject,
  saveSiteConfig,
  saveSkill,
  seedAllDefaultsToFirestore,
  updateContactMessageStatus,
  updateFirestoreUserStatus,
} from '../services/dataService';
import {
  PROJECT_CATEGORIES,
  SKILL_CATEGORIES,
  type BiographyConfig,
  type BlogCommentItem,
  type BlogPostItem,
  type BlogPostType,
  type ContactMessageItem,
  type EcommerceConfig,
  type EcommercePlatform,
  type HomepageConfig,
  type MediaAssetItem,
  type ProductItem,
  type ProjectCategory,
  type ProjectItem,
  type SeoConfig,
  type ServiceItem,
  type SiteMainConfig,
  type SkillCategory,
  type SkillItem,
  type ThemeAnimationIntensity,
  type ThemeAnimationStyle,
  type VideoItem,
  type VideosConfig,
} from '../types';

type AdminModule =
  | 'overview'
  | 'pages'
  | 'website'
  | 'portfolio'
  | 'blog'
  | 'media'
  | 'videos_store'
  | 'products'
  | 'contacts'
  | 'seo'
  | 'users'
  | 'theme'
  | 'settings';

interface AdminDashboardPageProps {
  mainConfig: SiteMainConfig;
  seoConfig: SeoConfig;
  homepage: HomepageConfig;
  biography: BiographyConfig;
  videosConfig: VideosConfig;
  ecommerceConfig: EcommerceConfig;
  projects: ProjectItem[];
  skills: SkillItem[];
  posts: BlogPostItem[];
  mediaAssets: MediaAssetItem[];
  onDataRefresh: () => Promise<void>;
  onMainConfigLiveUpdate?: (next: SiteMainConfig) => void;
  onNavigate: (path: string) => void;
}

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({
  mainConfig,
  seoConfig,
  homepage,
  biography,
  videosConfig,
  ecommerceConfig,
  projects,
  skills,
  posts,
  mediaAssets,
  onDataRefresh,
  onMainConfigLiveUpdate,
  onNavigate,
}) => {
  const {
    user,
    logout,
    getAuthHeaderToken,
    changePassword,
    loginWithPassword,
    claimInitialAdmin,
  } = useAuth();
  const {
    theme: liveTheme,
    accent: liveAccent,
    isPreviewActive,
    previewState,
    startPreview,
    discardPreview,
    applySavedTheme,
  } = useTheme();
  const { lang, t } = useLanguage();
  const [module, setModule] = useState<AdminModule>('overview');
  const [bannerState, setBannerState] = useState<{
    text: string;
    type: 'success' | 'error';
  } | null>(null);
  const [confirmThemeReset, setConfirmThemeReset] = useState(false);
  const [busy, setBusy] = useState(false);

  // Module-level remote data
  const [messages, setMessages] = useState<ContactMessageItem[]>([]);
  const [comments, setComments] = useState<BlogCommentItem[]>([]);
  const [analytics, setAnalytics] = useState<{
    totalViews: number;
    byDevice: Record<string, number>;
    topPaths: Array<{ path: string; count: number }>;
  }>({ totalViews: 0, byDevice: { desktop: 0, tablet: 0, mobile: 0 }, topPaths: [] });
  const [directoryUsers, setDirectoryUsers] = useState<
    Array<{
      uid: string;
      displayName: string;
      email?: string;
      role: 'admin' | 'user';
      isActive: boolean;
      source: 'firestore' | 'session';
    }>
  >([]);

  // Editable Forms State
  const [hpDraft, setHpDraft] = useState<HomepageConfig>(homepage);
  const [bioDraft, setBioDraft] = useState<BiographyConfig>(biography);
  const [mainDraft, setMainDraft] = useState<SiteMainConfig>(mainConfig);
  const [seoDraft, setSeoDraft] = useState<SeoConfig>(seoConfig);
  const [videosDraft, setVideosDraft] = useState<VideosConfig>(videosConfig);
  const [ecommerceDraft, setEcommerceDraft] = useState<EcommerceConfig>(ecommerceConfig);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [syncingYoutube, setSyncingYoutube] = useState(false);

  // Portfolio Editor
  const [editingProj, setEditingProj] = useState<Partial<ProjectItem> | null>(null);
  const [techInput, setTechInput] = useState('');

  // Skill Editor
  const [editingSkill, setEditingSkill] = useState<Partial<SkillItem> | null>(null);

  // Blog Editor
  const [editingPost, setEditingPost] = useState<Partial<BlogPostItem> | null>(null);
  const [blogCustomTopic, setBlogCustomTopic] = useState(false);
  const [tagsInput, setTagsInput] = useState('');
  const [keywordsInput, setKeywordsInput] = useState('');
  const [inlineImgUrl, setInlineImgUrl] = useState('');
  const [inlineImgLink, setInlineImgLink] = useState('');
  const [inlineImgAlt, setInlineImgAlt] = useState('');
  const [inlineImgTarget, setInlineImgTarget] = useState<'en' | 'bn'>('en');
  const [uploadingImageSlot, setUploadingImageSlot] = useState<string | null>(null);

  // Ensure hpDraft always has editable services array
  const effectiveServices: ServiceItem[] =
    hpDraft.services && hpDraft.services.length > 0 ? hpDraft.services : DEFAULT_SERVICES;

  // Media Upload
  const [uploadFolder, setUploadFolder] = useState('Portfolio');
  const [uploadAlt, setUploadAlt] = useState('');
  const [copiedUrl, setCopiedUrl] = useState('');

  // Password Change
  const [curPw, setCurPw] = useState('');
  const [nextPw, setNextPw] = useState('');

  // Tawk.to quick paste parser
  const [tawkRawInput, setTawkRawInput] = useState('');
  const [tawkFeedback, setTawkFeedback] = useState('');

  // Inline Local Admin Login / First-time Setup (Strict Server Lock — No localStorage bypass)
  const [localAdminClaimed, setLocalAdminClaimed] = useState<boolean | null>(null);
  const [adminStatusLoading, setAdminStatusLoading] = useState(true);
  const [adminStatusError, setAdminStatusError] = useState(false);
  const [localAuthEmail, setLocalAuthEmail] = useState('');
  const [localAuthName, setLocalAuthName] = useState('Nazmul Anam Mollah');
  const [localAuthPassword, setLocalAuthPassword] = useState('');
  const [localAuthConfirm, setLocalAuthConfirm] = useState('');
  const [localAuthError, setLocalAuthError] = useState('');
  const [localAuthBusy, setLocalAuthBusy] = useState(false);

  // Admin Security & System Configuration status
  const [securityStatus, setSecurityStatus] = useState<{
    adminInitialized: boolean;
    adminSetupCompleted: boolean;
    setupLocked: boolean;
    accountCreatedAt: string | null;
    adminIdentifier?: string;
    adminUsername?: string;
    hashAlgorithm?: string;
    authSource?: string;
    appearance?: {
      mode: 'light' | 'dark';
      accent: string;
      animationEnabled: boolean;
      animationIntensity: string;
    };
  } | null>(null);

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      let active = true;
      setAdminStatusLoading(true);
      fetch('/api/auth/admin-status', { cache: 'no-store' })
        .then((r) =>
          parseApiJson<{
            claimed: boolean;
            adminInitialized?: boolean;
            adminSetupCompleted?: boolean;
            setupLocked?: boolean;
          }>(r),
        )
        .then((parsed) => {
          if (!active) return;
          if (parsed.ok && parsed.data) {
            const setupOpen =
              parsed.data.adminSetupCompleted === false &&
              parsed.data.setupLocked === false &&
              parsed.data.claimed === false;
            setLocalAdminClaimed(!setupOpen);
            setAdminStatusError(false);
          } else {
            setLocalAdminClaimed(true);
            setAdminStatusError(true);
          }
        })
        .catch(() => {
          if (!active) return;
          setLocalAdminClaimed(true);
          setAdminStatusError(true);
        })
        .finally(() => {
          if (active) setAdminStatusLoading(false);
        });
      return () => {
        active = false;
      };
    }
  }, [user]);

  useEffect(() => {
    setHpDraft(homepage);
    setBioDraft(biography);
    setMainDraft(mainConfig);
    setSeoDraft(seoConfig);
    setVideosDraft(videosConfig);
    setEcommerceDraft(ecommerceConfig);
  }, [homepage, biography, mainConfig, seoConfig, videosConfig, ecommerceConfig]);

  const loadAdminExtras = async () => {
    if (!user || user.role !== 'admin') return;
    const token = await getAuthHeaderToken();
    fetchContactMessages(token).then(setMessages).catch(() => {});
    fetchAllComments(token).then(setComments).catch(() => {});
    fetchAnalyticsSummary(token).then(setAnalytics).catch(() => {});
    if (user.authSource === 'firebase') {
      fetchFirestoreUsers()
        .then((u) => setDirectoryUsers(u.map((item) => ({ ...item, source: 'firestore' }))))
        .catch(() => {});
    }
    if (token && !isBrowserSessionToken(token)) {
      fetch('/api/admin/security-status', {
        cache: 'no-store',
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((r) =>
          parseApiJson<{
            adminInitialized: boolean;
            adminSetupCompleted: boolean;
            setupLocked: boolean;
            accountCreatedAt: string | null;
            adminIdentifier?: string;
            adminUsername?: string;
            hashAlgorithm?: string;
            authSource?: string;
            appearance?: {
              mode: 'light' | 'dark';
              accent: string;
              animationEnabled: boolean;
              animationIntensity: string;
            };
          }>(r),
        )
        .then((parsed) => {
          if (parsed.ok && parsed.data) {
            setSecurityStatus(parsed.data);
          }
        })
        .catch(() => {});

      fetch('/api/admin/users', { headers: { Authorization: `Bearer ${token}` } })
        .then((r) => parseApiJson<{ users?: Array<{ id: string; email: string; displayName: string; role: 'admin' | 'user'; isActive: boolean }> }>(r))
        .then((parsed) => {
          const d = parsed.ok ? parsed.data : null;
          if (d?.users) {
            setDirectoryUsers((prev) => {
              const map = new Map(prev.map((x) => [x.uid, x]));
              d.users!.forEach((su) => {
                map.set(su.id, {
                  uid: su.id,
                  displayName: su.displayName,
                  email: su.email,
                  role: su.role,
                  isActive: su.isActive,
                  source: 'session',
                });
              });
              return Array.from(map.values());
            });
          }
        })
        .catch(() => {});
    }
  };

  useEffect(() => {
    loadAdminExtras();
  }, [user?.uid, user?.role]);

  // Keyword density analyzer for Blog SEO
  const seoAnalysis = useMemo(() => {
    if (!editingPost) return null;
    const text = (editingPost.content || '').toLowerCase();
    const words = text.split(/\s+/).filter(Boolean);
    const wordCount = words.length;
    const kwList = keywordsInput
      .split(',')
      .map((k) => k.trim().toLowerCase())
      .filter(Boolean);
    const primaryKw = kwList[0] || '';
    let occurrences = 0;
    if (primaryKw && wordCount > 0) {
      const escaped = primaryKw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      occurrences = (text.match(new RegExp(escaped, 'g')) || []).length;
    }
    const density = wordCount > 0 ? ((occurrences / wordCount) * 100).toFixed(2) : '0.00';
    const titleLen = (editingPost.seoTitle || editingPost.title || '').length;
    const descLen = (editingPost.seoDescription || editingPost.excerpt || '').length;
    return { wordCount, primaryKw, occurrences, density, titleLen, descLen };
  }, [editingPost, keywordsInput]);

  if (!user || user.role !== 'admin') {
    const setupAllowed = localAdminClaimed === false && !adminStatusLoading && !adminStatusError;

    const handleLocalAdminSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setLocalAuthError('');
      setLocalAuthBusy(true);
      try {
        if (setupAllowed) {
          if (localAuthPassword.length < 8) {
            throw new Error(
              t('পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।', 'Password must be at least 8 characters.'),
            );
          }
          if (localAuthPassword !== localAuthConfirm) {
            throw new Error(t('পাসওয়ার্ড মিলেনি।', 'Passwords do not match.'));
          }
          await claimInitialAdmin(
            localAuthEmail.trim(),
            localAuthPassword,
            localAuthConfirm,
            localAuthName,
          );
          setLocalAdminClaimed(true);
        } else {
          await loginWithPassword(localAuthEmail.trim(), localAuthPassword);
        }
        await onDataRefresh();
      } catch (err) {
        setLocalAuthError(
          err instanceof Error ? err.message : t('লোকাল লগইন করা যায়নি।', 'Unable to sign in locally.'),
        );
      } finally {
        setLocalAuthBusy(false);
      }
    };

    return (
      <div className="max-w-md mx-auto px-6 py-16">
        <div className="rounded-3xl border theme-border theme-surface-solid p-8 space-y-5 shadow-lg">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold brand-text-accent inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" />
              <span>{t('লোকাল নোড.জেএস অ্যাডমিন স্টুডিও', 'Local Node.js Admin Studio')}</span>
            </p>
            <h1 className="font-display text-2xl font-bold theme-text-primary">
              {setupAllowed
                ? t('লোকাল অ্যাডমিন অ্যাকাউন্ট সেটআপ', 'Setup Local Admin Account')
                : t('অ্যাডমিন লোকাল সাইন ইন', 'Admin Local Sign In')}
            </h1>
            <p className="text-xs theme-text-muted leading-relaxed">
              {setupAllowed
                ? t(
                    'প্রথমবার ইনস্টলেশনের জন্য আপনার অ্যাডমিন ইমেইল বা ইউজারনেম ও পাসওয়ার্ড সেট করুন। একবার সেটআপ হলে এটি স্থায়ীভাবে লক হয়ে যাবে।',
                    'First-time installation only: set your Admin email or username & password. Once created, initial setup is permanently locked.',
                  )
                : t(
                    'আপনার লোকাল অ্যাডমিন ইমেইল বা ইউজারনেম ও পাসওয়ার্ড দিয়ে লগইন করুন।',
                    'Sign in using your local administrator email or username and password.',
                  )}
            </p>
          </div>

          {adminStatusError && (
            <div className="rounded-xl border theme-border brand-bg-soft px-3.5 py-2.5 text-xs theme-text-primary leading-relaxed">
              {t(
                'Node.js API সার্ভার (/api) চালু নেই। সরাসরি ইমেইল ও পাসওয়ার্ড দিয়ে লগইন করতে Node.js হোস্টে npm start রান করুন।',
                'The Node.js API backend (/api) is offline. Run npm start on a Node.js host for direct email and password login.',
              )}
            </div>
          )}

          <form onSubmit={handleLocalAdminSubmit} className="space-y-4">
            {setupAllowed && (
              <div className="space-y-1">
                <label className="block text-xs font-semibold theme-text-secondary">
                  {t('অ্যাডমিন প্রদর্শিত নাম', 'Admin Display Name')}
                </label>
                <input
                  type="text"
                  required
                  value={localAuthName}
                  onChange={(e) => setLocalAuthName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border theme-input text-sm"
                />
              </div>
            )}

            <div className="space-y-1">
              <label className="block text-xs font-semibold theme-text-secondary">
                {t('অ্যাডমিন ইমেইল বা ইউজারনেম', 'Admin Email or Username')}
              </label>
              <input
                type="text"
                required
                autoComplete="username"
                value={localAuthEmail}
                onChange={(e) => setLocalAuthEmail(e.target.value)}
                placeholder="admin@yourdomain.com or admin_user"
                className="w-full px-3.5 py-2.5 rounded-xl border theme-input text-sm"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold theme-text-secondary">
                {t('পাসওয়ার্ড', 'Password')}
              </label>
              <input
                type="password"
                required
                value={localAuthPassword}
                onChange={(e) => setLocalAuthPassword(e.target.value)}
                placeholder={t('কমপক্ষে ৮ অক্ষর', 'Minimum 8 characters')}
                className="w-full px-3.5 py-2.5 rounded-xl border theme-input text-sm"
              />
            </div>

            {setupAllowed && (
              <div className="space-y-1">
                <label className="block text-xs font-semibold theme-text-secondary">
                  {t('পাসওয়ার্ড নিশ্চিত করুন', 'Confirm Password')}
                </label>
                <input
                  type="password"
                  required
                  value={localAuthConfirm}
                  onChange={(e) => setLocalAuthConfirm(e.target.value)}
                  placeholder={t('পুনরায় পাসওয়ার্ড দিন', 'Repeat password')}
                  className="w-full px-3.5 py-2.5 rounded-xl border theme-input text-sm"
                />
              </div>
            )}

            {localAuthError && (
              <p className="text-xs font-medium text-rose-500">
                {localAuthError}
              </p>
            )}

            <button
              type="submit"
              disabled={localAuthBusy || adminStatusLoading}
              className="w-full py-3 rounded-xl brand-btn-primary text-sm font-semibold inline-flex items-center justify-center gap-2"
            >
              <Lock className="w-4 h-4" />
              <span>
                {adminStatusLoading
                  ? t('অবস্থা যাচাই হচ্ছে...', 'Checking system setup...')
                  : localAuthBusy
                    ? t('অপেক্ষা করুন...', 'Please wait...')
                    : setupAllowed
                      ? t('লোকাল অ্যাডমিন তৈরি করুন ও প্রবেশ করুন', 'Create Local Admin & Enter Studio')
                      : t('অ্যাডমিন স্টুডিওতে প্রবেশ করুন', 'Sign In to Admin Studio')}
              </span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (user.mustChangePassword) {
    onNavigate('/adminnazmul');
    return null;
  }

  const notify = (text: string, type: 'success' | 'error' = 'success') => {
    setBannerState({ text, type });
    window.setTimeout(() => {
      setBannerState((prev) => (prev?.text === text ? null : prev));
    }, 5000);
  };

  const handleSeedDatabase = async () => {
    setBusy(true);
    try {
      const token = await getAuthHeaderToken();
      await seedAllDefaultsToFirestore(user.uid, token);
      await onDataRefresh();
      notify(
        t(
          'ডিফল্ট পোর্টফোলিও, বায়োগ্রাফি, দক্ষতা এবং ব্লগ ডেটা সিংক হয়েছে (সংরক্ষিত থিম অক্ষুণ্ণ রয়েছে)।',
          'Default portfolio, biography, skills, and blog data synced (saved theme preserved).',
        ),
        'success',
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : t('ডিফল্ট ডেটা সিংক করা যায়নি।', 'Unable to sync defaults.'), 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveHomepageAndBio = async () => {
    setBusy(true);
    try {
      const token = await getAuthHeaderToken();
      // Preserve saved theme fields while saving Website Identity, Social Links, Hero, Bio, and SEO
      const mergedIdentityMain: SiteMainConfig = {
        ...mainConfig,
        siteTitle: mainDraft.siteTitle,
        logoText: mainDraft.logoText,
        tagline: mainDraft.tagline,
        taglineBn: mainDraft.taglineBn || '',
        siteDescription: mainDraft.siteDescription || '',
        siteDescriptionBn: mainDraft.siteDescriptionBn || '',
        socialLinks: mainDraft.socialLinks,
      };
      await saveSiteConfig('main', mergedIdentityMain, token);
      await saveSiteConfig('homepage', hpDraft, token);
      await saveSiteConfig('biography', bioDraft, token);
      await saveSiteConfig('seo', seoDraft, token);
      onMainConfigLiveUpdate?.(mergedIdentityMain);
      await onDataRefresh();
      notify(
        t(
          'ওয়েবসাইট পরিচিতি, হোমপেজ, বায়োগ্রাফি, SEO এবং সোশ্যাল লিংক সফলভাবে সংরক্ষিত হয়েছে।',
          'Website identity, homepage, biography, SEO keywords, and social links saved permanently.',
        ),
        'success',
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : t('সংরক্ষণ ব্যর্থ হয়েছে।', 'Save failed.'), 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProj) return;
    setBusy(true);
    try {
      const token = await getAuthHeaderToken();
      const slug =
        editingProj.slug?.trim() ||
        (editingProj.title || 'project')
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '');
      await saveProject(
        {
          id: editingProj.id || '',
          title: editingProj.title || 'Untitled Project',
          slug,
          category: (editingProj.category as ProjectCategory) || 'UI/UX Design',
          summary: editingProj.summary || '',
          description: editingProj.description || '',
          featuredImage: editingProj.featuredImage || '',
          gallery: editingProj.gallery || [],
          technologies: techInput
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean),
          liveUrl: editingProj.liveUrl || '',
          sourceUrl: editingProj.sourceUrl || '',
          completionDate: editingProj.completionDate || new Date().toISOString().slice(0, 7),
          featured: Boolean(editingProj.featured),
          clientName: editingProj.clientName || '',
          impactMetric: editingProj.impactMetric || '',
          orderIndex: Number(editingProj.orderIndex || projects.length + 1),
        },
        !editingProj.id,
        token,
      );
      setEditingProj(null);
      await onDataRefresh();
      notify(t('প্রজেক্ট সংরক্ষিত হয়েছে।', 'Project saved.'), 'success');
    } catch (err) {
      notify(
        err instanceof Error ? err.message : t('প্রজেক্ট সংরক্ষণ করা যায়নি।', 'Failed to save project.'),
        'error',
      );
    } finally {
      setBusy(false);
    }
  };

  const handleSaveSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSkill) return;
    setBusy(true);
    try {
      const token = await getAuthHeaderToken();
      await saveSkill(
        {
          id: editingSkill.id || '',
          name: editingSkill.name || 'New Skill',
          category: (editingSkill.category as SkillCategory) || 'Design & UX',
          proficiency: Number(editingSkill.proficiency ?? 85),
          description: editingSkill.description || '',
          orderIndex: Number(editingSkill.orderIndex ?? skills.length + 1),
        },
        token,
      );
      setEditingSkill(null);
      await onDataRefresh();
      notify(t('দক্ষতা সংরক্ষিত হয়েছে।', 'Skill saved.'), 'success');
    } catch (err) {
      notify(
        err instanceof Error ? err.message : t('দক্ষতা সংরক্ষণ করা যায়নি।', 'Failed to save skill.'),
        'error',
      );
    } finally {
      setBusy(false);
    }
  };

  const handleSavePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPost) return;
    setBusy(true);
    try {
      const token = await getAuthHeaderToken();
      const slug =
        editingPost.slug?.trim() ||
        (editingPost.title || 'article')
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '');
      const words = (editingPost.content || '').split(/\s+/).filter(Boolean).length;
      const readingTime = Math.max(1, Math.ceil(words / 200));
      const primaryTitle = editingPost.title || 'Untitled Article';
      const primaryExcerpt = editingPost.excerpt || '';
      const primaryContent = editingPost.content || '';
      const primaryCategory = editingPost.category || 'UI/UX Architecture';
      await saveBlogPost(
        {
          id: editingPost.id || '',
          title: primaryTitle,
          titleEn: primaryTitle,
          titleBn: editingPost.titleBn?.trim() || '',
          slug,
          excerpt: primaryExcerpt,
          excerptEn: primaryExcerpt,
          excerptBn: editingPost.excerptBn?.trim() || '',
          content: primaryContent,
          contentEn: primaryContent,
          contentBn: editingPost.contentBn?.trim() || '',
          featuredImage: editingPost.featuredImage || '',
          featuredImageLink: editingPost.featuredImageLink?.trim() || '',
          imageAlt: editingPost.imageAlt || primaryTitle,
          postType: (editingPost.postType || 'article') as BlogPostType,
          category: primaryCategory,
          categoryEn: primaryCategory,
          categoryBn: editingPost.categoryBn?.trim() || '',
          tags: tagsInput
            .split(',')
            .map((tag) => tag.trim())
            .filter(Boolean),
          keywords: keywordsInput
            .split(',')
            .map((k) => k.trim())
            .filter(Boolean),
          seoTitle: editingPost.seoTitle || primaryTitle,
          seoDescription: editingPost.seoDescription || primaryExcerpt,
          readingTimeMinutes: editingPost.readingTimeMinutes || readingTime,
          authorName: editingPost.authorName || mainConfig.siteTitle,
          status: editingPost.status || 'draft',
          publishedAt:
            editingPost.publishedAt ||
            (editingPost.status === 'published' ? new Date().toISOString().slice(0, 10) : ''),
          scheduledFor: editingPost.scheduledFor || '',
          featured: Boolean(editingPost.featured),
        },
        !editingPost.id,
        token,
      );
      setEditingPost(null);
      await onDataRefresh();
      notify(t('ব্লগ আর্টিকেল সংরক্ষিত হয়েছে।', 'Blog article saved.'), 'success');
    } catch (err) {
      notify(
        err instanceof Error ? err.message : t('আর্টিকেল সংরক্ষণ ব্যর্থ হয়েছে।', 'Failed to save article.'),
        'error',
      );
    } finally {
      setBusy(false);
    }
  };

  // Reusable direct image upload helper for Blog, Services, and Client Portraits
  const uploadDirectImage = async (
    file: File,
    folder: string,
    slotKey: string,
    altLabel?: string,
  ): Promise<string | null> => {
    setUploadingImageSlot(slotKey);
    try {
      const base64Data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Failed to read file.'));
        reader.readAsDataURL(file);
      });
      const token = await getAuthHeaderToken();
      if (!token) {
        throw new Error(t('অথেনটিকেশন টোকেন পাওয়া যায়নি।', 'Authentication token unavailable.'));
      }
      const res = await fetch('/api/media/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          filename: file.name,
          mimeType: file.type,
          base64Data,
        }),
      });
      const parsed = await parseApiJson<{
        url?: string;
        name?: string;
        mimeType?: string;
        sizeBytes?: number;
        error?: string;
      }>(res);
      let resolvedUrl = parsed.data?.url || '';
      const resolvedName = parsed.data?.name || file.name;
      if (parsed.isHtmlFallback) {
        resolvedUrl = base64Data;
      } else if (!parsed.ok || !resolvedUrl) {
        throw new Error(parsed.data?.error || parsed.errorMessage || t('আপলোড ব্যর্থ হয়েছে।', 'Upload failed.'));
      }
      await saveMediaAssetRecord(
        {
          id: '',
          name: resolvedName,
          url: resolvedUrl,
          mimeType: parsed.data?.mimeType || file.type,
          sizeBytes: parsed.data?.sizeBytes || file.size,
          folder,
          altText: altLabel || file.name,
          uploadedByUid: user.uid,
        },
        token,
      );
      await onDataRefresh();
      notify(t('ছবি সফলভাবে আপলোড হয়েছে।', 'Image uploaded successfully.'), 'success');
      return resolvedUrl;
    } catch (err) {
      notify(err instanceof Error ? err.message : t('আপলোড ব্যর্থ হয়েছে।', 'Upload failed.'), 'error');
      return null;
    } finally {
      setUploadingImageSlot(null);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const base64Data = String(reader.result || '');
          const token = await getAuthHeaderToken();
          if (!token) throw new Error(t('অথেনটিকেশন টোকেন পাওয়া যায়নি।', 'Authentication token unavailable.'));
          const res = await fetch('/api/media/upload', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              filename: file.name,
              mimeType: file.type,
              base64Data,
            }),
          });
          const parsed = await parseApiJson<{
            url?: string;
            name?: string;
            mimeType?: string;
            sizeBytes?: number;
            error?: string;
          }>(res);
          const data = parsed.data;
          let resolvedUrl = data?.url || '';
          let resolvedName = data?.name || file.name;
          let resolvedMime = data?.mimeType || file.type;
          let resolvedSize = data?.sizeBytes || file.size;

          if (parsed.isHtmlFallback) {
            resolvedUrl = base64Data;
          } else if (!parsed.ok || !resolvedUrl) {
            throw new Error(data?.error || parsed.errorMessage || t('আপলোড ব্যর্থ হয়েছে।', 'Upload failed.'));
          }
          await saveMediaAssetRecord(
            {
              id: '',
              name: resolvedName,
              url: resolvedUrl,
              mimeType: resolvedMime,
              sizeBytes: resolvedSize,
              folder: uploadFolder,
              altText: uploadAlt || file.name,
              uploadedByUid: user.uid,
            },
            token,
          );
          await onDataRefresh();
          setUploadAlt('');
          notify(
            t(
              `মিডিয়া লাইব্রেরিতে ${resolvedName} আপলোড হয়েছে।`,
              `Uploaded ${resolvedName} to Media Library.`,
            ),
            'success',
          );
        } catch (err) {
          notify(err instanceof Error ? err.message : t('আপলোড ব্যর্থ হয়েছে।', 'Upload failed.'), 'error');
        } finally {
          setBusy(false);
        }
      };
      reader.readAsDataURL(file);
    } catch {
      setBusy(false);
    }
  };

  const handleSaveSeo = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const token = await getAuthHeaderToken();
      await saveSiteConfig('seo', seoDraft, token);
      // Preserve saved theme fields so SEO save cannot clobber active theme with stale state
      const mergedMainForSeo: SiteMainConfig = {
        ...mainConfig,
        googleSearchConsoleCode: mainDraft.googleSearchConsoleCode,
        googleAnalyticsId: mainDraft.googleAnalyticsId,
      };
      await saveSiteConfig('main', mergedMainForSeo, token);
      if (token) {
        await fetch('/api/seo/sync', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            baseUrl: seoDraft.canonicalBaseUrl,
            robotsTxt: seoDraft.robotsTxt,
            projectSlugs: projects.map((p) => p.slug),
            blogSlugs: posts.filter((p) => p.status === 'published').map((p) => p.slug),
          }),
        });
      }
      await onDataRefresh();
      notify(
        t('SEO সেটিংস, সাইটম্যাপ ও robots.txt আপডেট হয়েছে।', 'SEO configuration, sitemap, and robots.txt updated.'),
        'success',
      );
    } catch (err) {
      notify(
        err instanceof Error ? err.message : t('SEO সেটিংস সংরক্ষণ করা যায়নি।', 'Failed to save SEO settings.'),
        'error',
      );
    } finally {
      setBusy(false);
    }
  };

  const persistThemeSelectionImmediate = async (nextMain: SiteMainConfig, successMessage: string) => {
    const normalizedAccent = normalizeThemeId(nextMain.themeAccent);
    const resolvedMode = nextMain.themeDefault === 'dark' ? 'dark' : 'light';
    const stampedMain: SiteMainConfig = {
      ...nextMain,
      themeAccent: normalizedAccent,
      themeDefault: resolvedMode,
      themeAnimationEnabled: nextMain.themeAnimationEnabled !== false,
      themeAnimationIntensity: nextMain.themeAnimationIntensity || 'medium',
      themeUpdatedAt: Date.now(),
    };
    setMainDraft(stampedMain);
    applySavedTheme(stampedMain, { clearVisitorOverride: true });
    onMainConfigLiveUpdate?.(stampedMain);
    setBusy(true);
    try {
      const token = await getAuthHeaderToken();
      await saveSiteConfig('main', stampedMain, token);
      await onDataRefresh();
      await loadAdminExtras();
      notify(successMessage, 'success');
    } catch (err) {
      setMainDraft(mainConfig);
      applySavedTheme(mainConfig, { clearVisitorOverride: true });
      onMainConfigLiveUpdate?.(mainConfig);
      notify(
        err instanceof Error
          ? err.message
          : t('থিম ডাটাবেসে সংরক্ষণ করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।', 'Failed to persist theme to database. Please try again.'),
        'error',
      );
    } finally {
      setBusy(false);
    }
  };

  const handleResetThemeToDefault = async () => {
    setBusy(true);
    try {
      const token = await getAuthHeaderToken();
      const resetMain = await resetSiteThemeToDefault(mainDraft, token);
      setMainDraft(resetMain);
      applySavedTheme(resetMain, { clearVisitorOverride: true });
      onMainConfigLiveUpdate?.(resetMain);
      setConfirmThemeReset(false);
      await onDataRefresh();
      await loadAdminExtras();
      notify(
        t(
          'থিম ডিফল্ট (Modern Tech Blue · লাইট মোড) সেটিংসে রিসেট করে স্থায়ীভাবে সংরক্ষণ করা হয়েছে।',
          'Theme reset to Modern Tech Blue (Light Mode) and saved permanently.',
        ),
        'success',
      );
    } catch (err) {
      notify(
        err instanceof Error ? err.message : t('থিম রিসেট করা যায়নি।', 'Unable to reset theme to default.'),
        'error',
      );
    } finally {
      setBusy(false);
    }
  };

  const handleSaveMainSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const normalizedAccent = normalizeThemeId(mainDraft.themeAccent);
    const resolvedMode = mainDraft.themeDefault === 'dark' ? 'dark' : 'light';
    const stampedMain: SiteMainConfig = {
      ...mainDraft,
      themeAccent: normalizedAccent,
      themeDefault: resolvedMode,
      themeAnimationEnabled: mainDraft.themeAnimationEnabled !== false,
      themeAnimationIntensity: mainDraft.themeAnimationIntensity || 'medium',
      themeUpdatedAt: Date.now(),
    };
    try {
      const token = await getAuthHeaderToken();
      await saveSiteConfig('main', stampedMain, token);
      setMainDraft(stampedMain);
      applySavedTheme(stampedMain, { clearVisitorOverride: true });
      onMainConfigLiveUpdate?.(stampedMain);
      await onDataRefresh();
      await loadAdminExtras();
      notify(
        t(
          'ওয়েবসাইট সেটিংস, থিম কালার, লাইট/ডার্ক মোড, ব্যাকগ্রাউন্ড ও Tawk.to সেটিংস স্থায়ীভাবে সংরক্ষিত হয়েছে।',
          'Site configuration, theme palette, Light/Dark mode, animations, and Tawk.to settings saved permanently.',
        ),
        'success',
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : t('সেটিংস সংরক্ষণ ব্যর্থ হয়েছে।', 'Failed to save settings.'), 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveVideosAndStore = async () => {
    setBusy(true);
    try {
      const token = await getAuthHeaderToken();
      await saveSiteConfig('videos', videosDraft, token);
      await saveSiteConfig('ecommerce', ecommerceDraft, token);
      await onDataRefresh();
      notify(
        t('ইউটিউব ভিডিও এবং স্টোর সেটিংস সংরক্ষিত হয়েছে।', 'YouTube channel videos and E-Commerce storefronts saved.'),
        'success',
      );
    } catch (err) {
      notify(
        err instanceof Error ? err.message : t('ভিডিও ও স্টোর সেটিংস সংরক্ষণ করা যায়নি।', 'Failed to save Videos & Store settings.'),
        'error',
      );
    } finally {
      setBusy(false);
    }
  };

  const handleSaveProducts = async (overrideProducts?: ProductItem[]) => {
    setBusy(true);
    const nextConfig: EcommerceConfig = {
      ...ecommerceDraft,
      products: overrideProducts ?? ecommerceDraft.products,
    };
    try {
      const token = await getAuthHeaderToken();
      await saveSiteConfig('ecommerce', nextConfig, token);
      setEcommerceDraft(nextConfig);
      await onDataRefresh();
      notify(
        t('প্রোডাক্ট লিস্ট স্থায়ীভাবে সংরক্ষিত হয়েছে।', 'Product list saved permanently.'),
        'success',
      );
    } catch (err) {
      notify(
        err instanceof Error ? err.message : t('প্রোডাক্ট লিস্ট সংরক্ষণ করা যায়নি।', 'Failed to save product list.'),
        'error',
      );
    } finally {
      setBusy(false);
    }
  };

  const handleAddDemoProducts = async () => {
    const existingIds = new Set(ecommerceDraft.products.map((p) => p.id));
    const toAdd = DEMO_PRODUCTS.filter((p) => !existingIds.has(p.id));
    if (toAdd.length === 0) {
      // Allow adding a fresh demo copy with timestamp if all starter demos already exist
      const cloned: ProductItem = {
        ...DEMO_PRODUCTS[0],
        id: `demo_prod_${Date.now()}`,
        title: `${DEMO_PRODUCTS[0].title} (Demo #${ecommerceDraft.products.length + 1})`,
      };
      const updated = [cloned, ...ecommerceDraft.products];
      setEcommerceDraft({ ...ecommerceDraft, products: updated });
      setEditingProductId(cloned.id);
      notify(
        t('নতুন একটি ডেমো প্রোডাক্ট তালিকায় যোগ করা হয়েছে। সেভ করুন।', 'Added a demo product to the list. Click Save to persist.'),
        'success',
      );
      return;
    }
    const updated = [...toAdd, ...ecommerceDraft.products];
    setEcommerceDraft({ ...ecommerceDraft, products: updated });
    notify(
      t(
        `${toAdd.length}টি ডেমো প্রোডাক্ট তালিকায় যোগ করা হয়েছে। সংরক্ষণ করতে "প্রোডাক্ট সেভ করুন" ক্লিক করুন।`,
        `Added ${toAdd.length} demo products to the list. Click "Save Products" to persist.`,
      ),
      'success',
    );
  };

  const handleDeleteProduct = (prodId: string) => {
    setEcommerceDraft({
      ...ecommerceDraft,
      products: ecommerceDraft.products.filter((p) => p.id !== prodId),
    });
    if (editingProductId === prodId) setEditingProductId(null);
  };

  const handleSyncYoutubeFromChannel = async () => {
    setSyncingYoutube(true);
    const channelUrl = videosDraft.channelUrl || '';
    const handle = videosDraft.channelHandle || '@anamztechzone';
    const applySyncedResult = (data: {
      channelHandle?: string;
      channelUrl?: string;
      channelInfo?: {
        title?: string;
        description?: string;
        avatarUrl?: string;
        handle?: string;
        channelUrl?: string;
      };
      videos?: VideoItem[];
    }) => {
      const syncedHandle = data.channelInfo?.handle || data.channelHandle || handle;
      const syncedUrl =
        videosDraft.channelUrl || data.channelUrl || `https://www.youtube.com/${syncedHandle}`;
      const syncedTitle = data.channelInfo?.title || syncedHandle;
      const seoFormattedVideos = (data.videos || []).map((v) => ({
        ...v,
        rawTitle: v.rawTitle || v.title,
        title: formatSeoVideoTitle(v.title, syncedTitle || 'Anamz Tech Zone'),
      }));
      const nextVideos = seoFormattedVideos.length > 0 ? seoFormattedVideos : videosDraft.videos;

      setVideosDraft({
        ...videosDraft,
        channelHandle: syncedHandle,
        channelUrl: syncedUrl,
        channelTitle: data.channelInfo?.title || videosDraft.channelTitle,
        channelAvatar: data.channelInfo?.avatarUrl || videosDraft.channelAvatar,
        lastSyncedAt: new Date().toISOString(),
        sectionTitle: data.channelInfo?.title
          ? `${data.channelInfo.title} · Video Channel`
          : videosDraft.sectionTitle,
        sectionSubtitle: data.channelInfo?.description
          ? data.channelInfo.description.slice(0, 260)
          : videosDraft.sectionSubtitle,
        videos: nextVideos,
      });
      notify(
        t(
          `${syncedTitle} থেকে ${nextVideos.length}টি ভিডিও ও চ্যানেল তথ্য সিংক হয়েছে। প্রকাশ করতে "ভিডিও ও স্টোর সংরক্ষণ করুন" ক্লিক করুন।`,
          `Synced ${nextVideos.length} videos & channel info for ${syncedTitle}. Click "Save Videos & Store" to publish.`,
        ),
        'success',
      );
    };

    try {
      const params = new URLSearchParams();
      if (channelUrl) params.set('url', channelUrl);
      if (handle) params.set('handle', handle);

      const res = await fetch(`/api/youtube/channel?${params.toString()}`);
      const parsed = await parseApiJson<{
        ok?: boolean;
        error?: string;
        channelHandle?: string;
        channelUrl?: string;
        channelInfo?: {
          title?: string;
          description?: string;
          avatarUrl?: string;
          handle?: string;
          channelUrl?: string;
        };
        videos?: VideoItem[];
      }>(res);

      if (parsed.ok && parsed.data?.ok && Array.isArray(parsed.data.videos)) {
        applySyncedResult(parsed.data);
        return;
      }

      const fallback = await syncYouTubeClientFallback(channelUrl, handle);
      if (fallback && fallback.videos.length > 0) {
        applySyncedResult(fallback);
        return;
      }

      notify(
        parsed.data?.error ||
          t(
            `${channelUrl || handle}-এর সংরক্ষিত তালিকা প্রস্তুত রয়েছে। নিচে ভিডিও লিংক যোগ করুন।`,
            `Saved catalog ready for ${channelUrl || handle}. Add individual video links below or run with Node.js (npm start) for live feed scraping.`,
          ),
        'error',
      );
    } catch {
      const fallback = await syncYouTubeClientFallback(channelUrl, handle);
      if (fallback && fallback.videos.length > 0) {
        applySyncedResult(fallback);
      } else {
        notify(
          t(
            `${channelUrl || handle}-এর সংরক্ষিত তালিকা প্রস্তুত রয়েছে।`,
            `Saved catalog ready for ${channelUrl || handle}. Add individual YouTube video links below or start the Node server.`,
          ),
          'error',
        );
      }
    } finally {
      setSyncingYoutube(false);
    }
  };

  const sidebarItems: Array<{ id: AdminModule; label: string; icon: React.ReactNode }> = [
    { id: 'overview', label: t('সংক্ষিপ্ত বিবরণ', 'Overview'), icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'pages', label: t('ওয়েবসাইট পেজ ও CMS', 'Website Pages CMS'), icon: <Layers className="w-4 h-4" /> },
    { id: 'website', label: t('ওয়েবসাইট ও বায়োগ্রাফি', 'Website & Bio'), icon: <Globe className="w-4 h-4" /> },
    { id: 'portfolio', label: t('পোর্টফোলিও', 'Portfolio'), icon: <Briefcase className="w-4 h-4" /> },
    { id: 'blog', label: t('ব্লগ ও মন্তব্য', 'Blog & Comments'), icon: <FileText className="w-4 h-4" /> },
    { id: 'media', label: t('মিডিয়া লাইব্রেরি', 'Media Library'), icon: <ImageIcon className="w-4 h-4" /> },
    { id: 'videos_store', label: t('ভিডিও ও স্টোর', 'Videos & Stores'), icon: <Youtube className="w-4 h-4" /> },
    { id: 'products', label: t('প্রোডাক্ট লিস্ট', 'Product List'), icon: <Package className="w-4 h-4" /> },
    { id: 'contacts', label: t('বার্তাসমূহ', 'Messages'), icon: <Mail className="w-4 h-4" /> },
    { id: 'seo', label: t('SEO ও সাইটম্যাপ', 'SEO & Sitemap'), icon: <Search className="w-4 h-4" /> },
    { id: 'users', label: t('ব্যবহারকারী ও রোল', 'Users & Roles'), icon: <Users className="w-4 h-4" /> },
    { id: 'theme', label: t('থিম ও কালার স্টুডিও', 'Theme & Colors'), icon: <Palette className="w-4 h-4" /> },
    { id: 'settings', label: t('সেটিংস', 'Settings'), icon: <Settings className="w-4 h-4" /> },
  ];

  const activeSavedAccent = normalizeThemeId(mainDraft.themeAccent);
  const activeSavedMode: 'light' | 'dark' = mainDraft.themeDefault === 'dark' ? 'dark' : 'light';

  const triggerLivePreview = (overrides: Partial<SiteMainConfig>) => {
    const merged: SiteMainConfig = { ...mainDraft, ...overrides };
    const nextAccent = normalizeThemeId(merged.themeAccent);
    const nextMode: 'light' | 'dark' = merged.themeDefault === 'dark' ? 'dark' : 'light';
    setMainDraft({ ...merged, themeAccent: nextAccent, themeDefault: nextMode });
    startPreview({
      themeDefault: nextMode,
      themeAccent: nextAccent,
      themeAnimation: merged.themeAnimation || 'auto',
      themeAnimationEnabled: merged.themeAnimationEnabled !== false,
      themeAnimationIntensity: merged.themeAnimationIntensity || 'medium',
      themePrimaryColor: merged.themePrimaryColor || '',
      themeSecondaryColor: merged.themeSecondaryColor || '',
      themeBgColor: merged.themeBgColor || '',
      themeSurfaceColor: merged.themeSurfaceColor || '',
      themeTextColor: merged.themeTextColor || '',
      themeButtonTextColor: merged.themeButtonTextColor || '',
    });
  };

  const renderSecurityStatusPanel = () => {
    const isInitialized = securityStatus
      ? securityStatus.adminInitialized
      : user.role === 'admin';
    const isSetupCompleted = securityStatus
      ? securityStatus.adminSetupCompleted
      : user.authSource === 'session'
        ? true
        : true;
    const isSetupLocked = securityStatus ? securityStatus.setupLocked : true;
    const createdDisplay = securityStatus?.accountCreatedAt
      ? new Date(securityStatus.accountCreatedAt).toLocaleString(
          lang === 'bn' ? 'bn-BD' : 'en-US',
          { dateStyle: 'medium', timeStyle: 'short' },
        )
      : t('সংরক্ষিত', 'Recorded on server');
    const appearancePresetMeta =
      THEME_ACCENTS.find((item) => item.id === liveAccent) || THEME_ACCENTS[0];

    return (
      <div className="rounded-2xl border theme-border theme-surface-solid p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="w-5 h-5 brand-text-accent mt-0.5 shrink-0" />
            <div>
              <h2 className="font-display text-base font-bold theme-text-primary">
                {t(
                  'অ্যাডমিন নিরাপত্তা ও সিস্টেম কনফিগারেশন',
                  'Admin Security & System Configuration',
                )}
              </h2>
              <p className="text-xs theme-text-muted mt-0.5">
                {t(
                  'এককালীন অ্যাডমিন সেটআপ স্থায়ীভাবে লক করা আছে এবং শুধুমাত্র পঠনযোগ্য অবস্থায় প্রদর্শিত হচ্ছে।',
                  'One-time admin initialization status, setup lock state, and persisted appearance defaults (read-only).',
                )}
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border border-emerald-500/40 bg-emerald-500/10 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            <Lock className="w-3.5 h-3.5" />
            <span>
              {isSetupLocked
                ? t('সেটআপ লক সক্রিয়', 'Setup Lock Active')
                : t('লক নিষ্ক্রিয়', 'Lock Inactive')}
            </span>
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          <div className="rounded-xl border theme-border theme-surface-muted p-3.5 space-y-1">
            <p className="text-[11px] font-semibold theme-text-muted">
              {t('অ্যাডমিন অ্যাকাউন্ট ইনিসিয়ালাইজড', 'Admin Account Initialized')}
            </p>
            <p className="text-sm font-bold theme-text-primary">
              {isInitialized ? t('হ্যাঁ (সক্রিয়)', 'Yes') : t('না', 'No')}
            </p>
          </div>

          <div className="rounded-xl border theme-border theme-surface-muted p-3.5 space-y-1">
            <p className="text-[11px] font-semibold theme-text-muted">
              {t('প্রাথমিক সেটআপ সম্পন্ন', 'Initial Setup Completed')}
            </p>
            <p className="text-sm font-bold theme-text-primary">
              {isSetupCompleted ? t('হ্যাঁ (স্থায়ী)', 'Yes') : t('না', 'No')}
            </p>
          </div>

          <div className="rounded-xl border theme-border theme-surface-muted p-3.5 space-y-1">
            <p className="text-[11px] font-semibold theme-text-muted">
              {t('সেটআপ লক স্ট্যাটাস', 'Setup Lock Status')}
            </p>
            <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
              {isSetupLocked ? t('সক্রিয় (স্থায়ীভাবে সুরক্ষিত)', 'Active') : t('নিষ্ক্রিয়', 'Inactive')}
            </p>
          </div>

          <div className="rounded-xl border theme-border theme-surface-muted p-3.5 space-y-1">
            <p className="text-[11px] font-semibold theme-text-muted">
              {t('অ্যাকাউন্ট তৈরির তারিখ', 'Account Creation Date')}
            </p>
            <p className="text-sm font-semibold theme-text-primary font-mono-tabular">
              {createdDisplay}
            </p>
          </div>

          <div className="rounded-xl border theme-border theme-surface-muted p-3.5 space-y-1">
            <p className="text-[11px] font-semibold theme-text-muted">
              {t('পাসওয়ার্ড সুরক্ষা ও অ্যাকাউন্ট', 'Credential Protection')}
            </p>
            <p className="text-sm font-semibold theme-text-primary truncate">
              {securityStatus?.adminIdentifier || user.email}
            </p>
            <p className="text-[11px] theme-text-muted uppercase tracking-wider font-mono-tabular">
              {securityStatus?.hashAlgorithm === 'bcrypt'
                ? 'bcrypt (Cost 12)'
                : securityStatus?.hashAlgorithm === 'scrypt'
                  ? 'scrypt (Legacy Verified)'
                  : user.authSource}
            </p>
          </div>

          <div className="rounded-xl border theme-border theme-surface-muted p-3.5 space-y-1">
            <p className="text-[11px] font-semibold theme-text-muted">
              {t('বর্তমান অ্যাপিয়ারেন্স কনফিগারেশন', 'Current Appearance Configuration')}
            </p>
            <p className="text-sm font-bold theme-text-primary">
              {liveTheme === 'dark' ? t('ডার্ক মোড', 'Dark Mode') : t('লাইট মোড', 'Light Mode')} ·{' '}
              {lang === 'bn' ? appearancePresetMeta.labelBn : appearancePresetMeta.label}
            </p>
            <p className="text-[11px] theme-text-muted">
              {t('সাইট ডিফল্ট:', 'Site default:')}{' '}
              {activeSavedMode === 'dark' ? t('ডার্ক', 'Dark') : t('লাইট', 'Light')} ·{' '}
              {mainDraft.themeAnimationEnabled !== false
                ? t('অ্যানিমেশন চালু', 'Animations On')
                : t('অ্যানিমেশন বন্ধ', 'Animations Off')}
            </p>
          </div>
        </div>
      </div>
    );
  };

  const renderThemeStudioBox = () => {
    const activeThemeMeta = THEME_ACCENTS.find((item) => item.id === liveAccent) || THEME_ACCENTS[0];
    return (
      <div className="rounded-xl border theme-border theme-surface-muted p-5 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <Sparkles className="w-5 h-5 brand-text-accent mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-bold theme-text-primary">
                {t(
                  '৫টি প্রিমিয়াম থিম, লাইট ও ডার্ক মোড, লাইভ প্রিভিউ এবং অ্যানিমেশন',
                  '5 Premium Themes, Light & Dark Appearance Modes, Live Preview & Animations',
                )}
              </p>
              <p className="text-xs theme-text-muted mt-0.5">
                {t('সক্রিয় থিম:', 'Currently active:')}{' '}
                <span className="font-semibold theme-text-primary">
                  {lang === 'bn' ? activeThemeMeta.labelBn : activeThemeMeta.label}
                </span>{' '}
                ·{' '}
                <span className="font-semibold brand-text-accent">
                  {liveTheme === 'dark' ? t('ডার্ক মোড', 'Dark Mode') : t('লাইট মোড', 'Light Mode')}
                </span>{' '}
                ·{' '}
                {t(
                  'সব সেটিংস ডাটাবেসে স্থায়ীভাবে সংরক্ষিত হয়।',
                  'All settings persist permanently in database.',
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={() => setConfirmThemeReset((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-rose-500/40 text-rose-500 hover:bg-rose-500/10 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t('ডিফল্ট রিসেট', 'Reset to Default')}</span>
          </button>
        </div>

        {/* Default Light / Dark Appearance Mode Switcher (Compatible with All 5 Themes) */}
        <div className="rounded-xl border theme-border theme-surface-solid p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold theme-text-primary">
              {t('ডিফল্ট অ্যাপিয়ারেন্স মোড (লাইট / ডার্ক)', 'Default Appearance Mode (Light / Dark)')}
            </p>
            <p className="text-[11px] theme-text-muted mt-0.5">
              {t(
                'নতুন ভিজিটররা এই ডিফল্ট মোড দেখবে। এটি উপরের বা নিচের যেকোনো ৫টি থিমের সাথে স্বাধীনভাবে কাজ করে।',
                'Served to new visitors by default. Works independently with every single one of the 5 premium themes.',
              )}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={busy}
              onClick={() => triggerLivePreview({ themeDefault: 'light' })}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                activeSavedMode === 'light'
                  ? 'brand-btn-primary border-transparent'
                  : 'theme-border theme-text-secondary hover:theme-surface-muted'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
              <span>{t('লাইট মোড', 'Light Mode')}</span>
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => triggerLivePreview({ themeDefault: 'dark' })}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                activeSavedMode === 'dark'
                  ? 'brand-btn-primary border-transparent'
                  : 'theme-border theme-text-secondary hover:theme-surface-muted'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
              <span>{t('ডার্ক মোড', 'Dark Mode')}</span>
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() =>
                persistThemeSelectionImmediate(
                  { ...mainDraft, themeDefault: activeSavedMode },
                  t(
                    `ডিফল্ট মোড (${activeSavedMode === 'dark' ? 'ডার্ক' : 'লাইট'}) ও থিম স্থায়ীভাবে সংরক্ষিত হয়েছে।`,
                    `Default appearance (${activeSavedMode === 'dark' ? 'Dark Mode' : 'Light Mode'}) saved permanently.`,
                  ),
                )
              }
              className="px-3.5 py-2 rounded-xl brand-btn-secondary text-xs font-semibold"
            >
              {t('মোড সংরক্ষণ', 'Save Mode')}
            </button>
          </div>
        </div>

        {/* Live Preview Sticky Banner */}
        {isPreviewActive && (
          <div className="rounded-xl border border-amber-500/50 bg-amber-500/12 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold theme-text-primary">
                {t(
                  `লাইভ প্রিভিউ চালু আছে (${activeThemeMeta.labelBn} · ${liveTheme === 'dark' ? 'ডার্ক' : 'লাইট'}) — এখনো সংরক্ষিত হয়নি`,
                  `Live Preview Active (${activeThemeMeta.label} · ${liveTheme === 'dark' ? 'Dark Mode' : 'Light Mode'}) — Not saved permanently yet`,
                )}
              </p>
              <p className="text-[11px] theme-text-secondary">
                {t(
                  'প্রিভিউ পছন্দ হলে "স্থায়ীভাবে সংরক্ষণ করুন" চাপুন অথবা পূর্বের থিমে ফিরে যান।',
                  'Click "Apply & Save Permanently" to commit for all visitors, or discard preview.',
                )}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  discardPreview();
                  setMainDraft(mainConfig);
                }}
                className="px-3 py-1.5 rounded-lg brand-btn-secondary text-xs font-semibold"
              >
                {t('প্রিভিউ বাতিল', 'Discard Preview')}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  const previewAccent = normalizeThemeId(previewState?.themeAccent || mainDraft.themeAccent);
                  const previewMode = previewState?.themeDefault || (mainDraft.themeDefault === 'dark' ? 'dark' : 'light');
                  persistThemeSelectionImmediate(
                    {
                      ...mainDraft,
                      themeAccent: previewAccent,
                      themeDefault: previewMode,
                      themeAnimation: previewState?.themeAnimation ?? mainDraft.themeAnimation,
                      themeAnimationEnabled:
                        previewState?.themeAnimationEnabled ?? mainDraft.themeAnimationEnabled,
                      themeAnimationIntensity:
                        previewState?.themeAnimationIntensity ?? mainDraft.themeAnimationIntensity,
                      themePrimaryColor: previewState?.themePrimaryColor ?? mainDraft.themePrimaryColor,
                      themeSecondaryColor:
                        previewState?.themeSecondaryColor ?? mainDraft.themeSecondaryColor,
                      themeBgColor: previewState?.themeBgColor ?? mainDraft.themeBgColor,
                      themeSurfaceColor:
                        previewState?.themeSurfaceColor ?? mainDraft.themeSurfaceColor,
                      themeTextColor: previewState?.themeTextColor ?? mainDraft.themeTextColor,
                      themeButtonTextColor:
                        previewState?.themeButtonTextColor ?? mainDraft.themeButtonTextColor,
                    },
                    t(
                      `${activeThemeMeta.labelBn} (${previewMode === 'dark' ? 'ডার্ক' : 'লাইট'}) স্থায়ীভাবে সংরক্ষিত হয়েছে।`,
                      `${activeThemeMeta.label} (${previewMode === 'dark' ? 'Dark Mode' : 'Light Mode'}) saved permanently.`,
                    ),
                  );
                }}
                className="px-4 py-1.5 rounded-lg brand-btn-primary text-xs font-semibold"
              >
                {t('স্থায়ীভাবে সংরক্ষণ করুন', 'Apply & Save Permanently')}
              </button>
            </div>
          </div>
        )}

        {/* Reset Confirmation Dialog */}
        {confirmThemeReset && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs font-medium theme-text-primary">
              {t(
                'আপনি কি নিশ্চিত যে আপনি Modern Tech Blue (লাইট মোড) ডিফল্ট থিম, কাস্টম কালার এবং অ্যানিমেশন রিসেট করতে চান?',
                'Are you sure you want to reset back to Modern Tech Blue (Light Mode), clear custom colors, and restore default animations?',
              )}
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={busy}
                onClick={() => setConfirmThemeReset(false)}
                className="px-3 py-1.5 rounded-lg brand-btn-secondary text-xs font-semibold"
              >
                {t('বাতিল', 'Cancel')}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={handleResetThemeToDefault}
                className="px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold"
              >
                {t('রিসেট নিশ্চিত করুন', 'Confirm Reset')}
              </button>
            </div>
          </div>
        )}

        {/* Exactly 5 Premium Theme Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-3.5">
          {THEME_ACCENTS.map((item) => {
            const isSaved = activeSavedAccent === item.id && !isPreviewActive;
            const isPreviewingThis = isPreviewActive && liveAccent === item.id;
            const bgPreview = mainDraft.themeBackgrounds?.[item.id] || item.defaultBgImage;
            return (
              <div
                key={item.id}
                className={`rounded-2xl border overflow-hidden flex flex-col justify-between transition-all theme-surface-solid ${
                  isSaved || isPreviewingThis
                    ? 'border-[var(--brand-accent)] ring-2 ring-[var(--brand-accent-soft)] shadow-md'
                    : 'theme-border hover:theme-border-strong'
                }`}
              >
                <div>
                  <div
                    className="relative h-24 w-full overflow-hidden p-3 flex flex-col justify-between"
                    style={{ backgroundColor: item.canvasPreview }}
                  >
                    <SafeImage
                      src={bgPreview}
                      alt={`${item.label} preview`}
                      className="absolute inset-0 w-full h-full object-cover opacity-30"
                      fallbackTitle={item.label}
                    />
                    <div className="relative z-10 flex items-center justify-between gap-2">
                      <span
                        className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded border"
                        style={{
                          color: item.textPreview,
                          borderColor: item.swatch,
                          backgroundColor: 'rgba(0,0,0,0.28)',
                        }}
                      >
                        {item.isDefault ? t('ডিফল্ট', 'Default') : t('লাইট/ডার্ক', 'Light & Dark')}
                      </span>
                      <div className="flex items-center gap-1">
                        <span
                          aria-hidden="true"
                          className="w-3.5 h-3.5 rounded border border-white/60 shadow"
                          style={{ backgroundColor: item.swatch }}
                        />
                        <span
                          aria-hidden="true"
                          className="w-3.5 h-3.5 rounded border border-white/60 shadow"
                          style={{ backgroundColor: item.secondarySwatch }}
                        />
                      </div>
                    </div>
                    <p
                      className="relative z-10 text-[11px] font-semibold truncate"
                      style={{ color: item.textPreview }}
                    >
                      {item.greetingEn || 'Nazmul Anam Mollah'}
                    </p>
                  </div>

                  <div className="p-3.5 space-y-1">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="font-display text-sm font-bold theme-text-primary leading-tight">
                        {lang === 'bn' ? item.labelBn : item.label}
                      </span>
                      {(isSaved || isPreviewingThis) && (
                        <Check className="w-4 h-4 brand-text-accent shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] theme-text-muted leading-snug">
                      {lang === 'bn' ? item.subtitleBn : item.subtitle}
                    </p>
                    <p className="text-[10px] font-mono-tabular brand-text-accent pt-0.5">
                      {item.motionLabel}
                    </p>
                  </div>
                </div>

                <div className="px-3.5 pb-3.5 pt-1 flex items-center gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      triggerLivePreview({
                        themeAccent: item.id,
                        themeDefault: activeSavedMode,
                      })
                    }
                    className="flex-1 px-2 py-1.5 rounded-lg brand-btn-secondary text-[11px] font-semibold text-center"
                  >
                    {t('প্রিভিউ', 'Preview')}
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      persistThemeSelectionImmediate(
                        {
                          ...mainDraft,
                          themeAccent: item.id,
                          themeDefault: activeSavedMode,
                        },
                        t(
                          `${item.labelBn} (${activeSavedMode === 'dark' ? 'ডার্ক' : 'লাইট'}) থিম স্থায়ীভাবে সংরক্ষিত ও প্রয়োগ করা হয়েছে।`,
                          `${item.label} (${activeSavedMode === 'dark' ? 'Dark Mode' : 'Light Mode'}) applied and saved permanently.`,
                        ),
                      );
                    }}
                    className="flex-1 px-2 py-1.5 rounded-lg brand-btn-primary text-[11px] font-semibold text-center"
                  >
                    {t('সক্রিয় করুন', 'Activate')}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Custom Accent Colors + Animation Controls */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-4 border-t theme-border">
          {/* Custom Primary, Secondary, Background, Surface & Text Colors */}
          <div className="rounded-xl border theme-border theme-surface-solid p-4 space-y-3 lg:col-span-2">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold theme-text-primary">
                  {t('সম্পূর্ণ কাস্টম কালার প্যালেট (অ্যাডমিন নিয়ন্ত্রিত)', 'Complete Custom Color Palette (Admin-Controlled)')}
                </p>
                <p className="text-[11px] theme-text-muted">
                  {t(
                    'প্রাইমারি, সেকেন্ডারি, ব্যাকগ্রাউন্ড, কার্ড সারফেস, টেক্সট এবং বাটন টেক্সট কালার কাস্টমাইজ ও প্রিভিউ করুন।',
                    'Customize primary, secondary, background, surface, text, and button text colors with live preview.',
                  )}
                </p>
              </div>
              {(mainDraft.themePrimaryColor ||
                mainDraft.themeSecondaryColor ||
                mainDraft.themeBgColor ||
                mainDraft.themeSurfaceColor ||
                mainDraft.themeTextColor ||
                mainDraft.themeButtonTextColor) && (
                <button
                  type="button"
                  onClick={() =>
                    triggerLivePreview({
                      themePrimaryColor: '',
                      themeSecondaryColor: '',
                      themeBgColor: '',
                      themeSurfaceColor: '',
                      themeTextColor: '',
                      themeButtonTextColor: '',
                    })
                  }
                  className="text-[11px] font-semibold brand-text-accent hover:underline shrink-0"
                >
                  {t('সব কালার রিসেট', 'Reset All Colors')}
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {(
                [
                  {
                    key: 'themePrimaryColor' as const,
                    label: t('প্রাইমারি / অ্যাক্সেন্ট', 'Primary / Accent'),
                    fallback: activeThemeMeta.swatch,
                  },
                  {
                    key: 'themeSecondaryColor' as const,
                    label: t('সেকেন্ডারি অ্যাক্সেন্ট', 'Secondary Accent'),
                    fallback: activeThemeMeta.secondarySwatch,
                  },
                  {
                    key: 'themeBgColor' as const,
                    label: t('ব্যাকগ্রাউন্ড কালার', 'Background Color'),
                    fallback: activeSavedMode === 'dark' ? '#050A14' : '#F1F6FD',
                  },
                  {
                    key: 'themeSurfaceColor' as const,
                    label: t('কার্ড / সারফেস কালার', 'Card / Surface'),
                    fallback: activeSavedMode === 'dark' ? '#0F172A' : '#FFFFFF',
                  },
                  {
                    key: 'themeTextColor' as const,
                    label: t('টেক্সট কালার', 'Text Color'),
                    fallback: activeSavedMode === 'dark' ? '#F8FAFC' : '#0C1A30',
                  },
                  {
                    key: 'themeButtonTextColor' as const,
                    label: t('বাটন টেক্সট কালার', 'Button Text Color'),
                    fallback: '#FFFFFF',
                  },
                ]
              ).map((field) => {
                const currentVal = mainDraft[field.key] || '';
                return (
                  <label key={field.key} className="space-y-1 text-[11px] font-semibold theme-text-secondary">
                    <div className="flex items-center justify-between gap-1">
                      <span>{field.label}</span>
                      {currentVal && (
                        <button
                          type="button"
                          onClick={() => triggerLivePreview({ [field.key]: '' })}
                          className="text-[10px] brand-text-accent hover:underline"
                        >
                          {t('অটো', 'Auto')}
                        </button>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="color"
                        value={/^#[0-9a-fA-F]{6}$/.test(currentVal) ? currentVal : field.fallback}
                        onChange={(e) => triggerLivePreview({ [field.key]: e.target.value })}
                        className="w-8 h-8 rounded border theme-border cursor-pointer p-0.5 shrink-0"
                      />
                      <input
                        type="text"
                        value={currentVal}
                        placeholder={field.fallback}
                        onChange={(e) => triggerLivePreview({ [field.key]: e.target.value })}
                        className="w-full px-2 py-1.5 rounded-lg border theme-input text-[11px] font-mono-tabular"
                      />
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Background Animation Toggle & Intensity */}
          <div className="rounded-xl border theme-border theme-surface-solid p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold theme-text-primary">
                {t('ব্যাকগ্রাউন্ড অ্যানিমেশন', 'Background Animations')}
              </span>
              <label className="inline-flex items-center gap-2 text-xs font-semibold theme-text-secondary cursor-pointer">
                <input
                  type="checkbox"
                  checked={mainDraft.themeAnimationEnabled !== false}
                  onChange={(e) =>
                    triggerLivePreview({ themeAnimationEnabled: e.target.checked })
                  }
                  className="w-4 h-4 accent-[var(--brand-accent)]"
                />
                <span>{mainDraft.themeAnimationEnabled !== false ? t('চালু', 'On') : t('বন্ধ', 'Off')}</span>
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <label className="text-[11px] font-semibold theme-text-muted">
                  {t('তীব্রতা (Intensity)', 'Intensity')}
                </label>
                <select
                  value={mainDraft.themeAnimationIntensity || 'medium'}
                  disabled={busy || mainDraft.themeAnimationEnabled === false}
                  onChange={(e) =>
                    triggerLivePreview({
                      themeAnimationIntensity: e.target.value as ThemeAnimationIntensity,
                    })
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg border theme-input text-xs font-semibold"
                >
                  <option value="low">{t('হালকা (Low)', 'Low (Subtle)')}</option>
                  <option value="medium">{t('মাঝারি (Medium)', 'Medium (Balanced)')}</option>
                  <option value="high">{t('উচ্চ (High)', 'High (Vivid)')}</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold theme-text-muted">
                  {t('মোশন স্টাইল', 'Motion Style')}
                </label>
                <select
                  value={mainDraft.themeAnimation || 'auto'}
                  disabled={busy}
                  onChange={(e) =>
                    triggerLivePreview({
                      themeAnimation: e.target.value as ThemeAnimationStyle,
                    })
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg border theme-input text-xs font-semibold"
                >
                  <option value="auto">{t('অটো (থিম অনুযায়ী)', 'Auto (Match Theme)')}</option>
                  <option value="glide">{t('ফ্লুইড গ্লাইড', 'Fluid Glide')}</option>
                  <option value="kinetic">{t('ডিজিটাল নেটওয়ার্ক', 'Digital Kinetic')}</option>
                  <option value="aurora">{t('অরোরা ও উৎসব গ্লো', 'Aurora & Glow')}</option>
                  <option value="shimmer">{t('গোল্ডেন শিমার', 'Golden Shimmer')}</option>
                </select>
              </div>
            </div>
          </div>

          {/* Background Artwork URL */}
          <div className="rounded-xl border theme-border theme-surface-solid p-4 space-y-2.5">
            <label className="block text-xs font-bold theme-text-primary">
              {t(
                `${activeThemeMeta.labelBn} ব্যাকগ্রাউন্ড ছবির URL`,
                `Background Image URL (${activeThemeMeta.label})`,
              )}
            </label>
            <input
              type="text"
              value={
                mainDraft.themeBackgrounds?.[activeSavedAccent] ??
                THEME_ACCENTS.find((item) => item.id === activeSavedAccent)?.defaultBgImage ??
                ''
              }
              onChange={(e) => {
                setMainDraft({
                  ...mainDraft,
                  themeBackgrounds: {
                    ...(mainDraft.themeBackgrounds || {}),
                    [activeSavedAccent]: e.target.value,
                  },
                });
              }}
              placeholder="/src/assets/images/theme_bg_..."
              className="w-full px-3 py-2 rounded-lg border theme-input text-xs"
            />
            <p className="text-[11px] theme-text-muted">
              {t(
                'সেটিংস সেভ করলে নতুন ব্যাকগ্রাউন্ড ও অ্যানিমেশন স্থায়ীভাবে সেভ হবে।',
                'Click Save & Apply Theme to persist custom colors & intensity.',
              )}
            </p>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-[1440px] mx-auto px-6 py-8">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Admin Sidebar */}
        <aside className="lg:w-64 shrink-0 space-y-4">
          <div className="rounded-2xl border theme-border theme-surface-solid p-5 space-y-5">
            <div>
              <p className="text-xs font-semibold brand-text-accent">
                {t('অ্যাডমিন স্টুডিও', 'Admin Studio')}
              </p>
              <p className="font-display text-base font-bold theme-text-primary truncate mt-0.5">
                {user.displayName}
              </p>
              <p className="text-xs theme-text-muted truncate">{user.email}</p>
            </div>

            <nav className="space-y-4">
              {[
                {
                  heading: t('ওয়ার্কস্পেস', 'Workspace'),
                  ids: ['overview', 'pages', 'theme'] as AdminModule[],
                },
                {
                  heading: t('কনটেন্ট ও ব্র্যান্ড', 'Content & Brand'),
                  ids: ['website', 'portfolio', 'blog', 'media', 'videos_store', 'products'] as AdminModule[],
                },
                {
                  heading: t('গ্রোথ ও সিস্টেম', 'Growth & System'),
                  ids: ['contacts', 'seo', 'users', 'settings'] as AdminModule[],
                },
              ].map((group) => (
                <div key={group.heading} className="space-y-1">
                  <p className="px-3 text-[10px] font-bold uppercase tracking-[0.14em] theme-text-muted">
                    {group.heading}
                  </p>
                  {group.ids
                    .map((id) => sidebarItems.find((s) => s.id === id))
                    .filter((item): item is NonNullable<typeof item> => Boolean(item))
                    .map((item) => {
                      const badgeCount =
                        item.id === 'contacts'
                          ? messages.filter((m) => m.status === 'unread').length
                          : item.id === 'blog'
                            ? comments.filter((c) => c.status === 'pending').length
                            : item.id === 'products'
                              ? ecommerceDraft.products.length
                              : 0;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setModule(item.id)}
                          className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                            module === item.id
                              ? 'brand-btn-primary'
                              : 'theme-text-secondary hover:bg-[var(--brand-surface-muted)]'
                          }`}
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            {item.icon}
                            <span className="truncate">{item.label}</span>
                          </span>
                          {badgeCount > 0 && (
                            <span
                              className={`font-mono-tabular text-[11px] font-bold px-1.5 py-0.5 rounded-md ${
                                module === item.id
                                  ? 'bg-white/20 text-current'
                                  : 'brand-bg-soft'
                              }`}
                            >
                              {badgeCount}
                            </span>
                          )}
                        </button>
                      );
                    })}
                </div>
              ))}
            </nav>

            <div className="pt-3 border-t theme-border space-y-2">
              <button
                type="button"
                onClick={handleSeedDatabase}
                disabled={busy}
                className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-[var(--brand-border-strong)] brand-text-accent text-xs font-semibold hover:bg-[var(--brand-accent-soft)]"
              >
                <Database className="w-3.5 h-3.5" />
                <span>{t('সিড ডেটা সিংক', 'Sync Seed Data')}</span>
              </button>
              <button
                type="button"
                onClick={async () => {
                  await logout();
                  onNavigate('/');
                }}
                className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl brand-btn-secondary text-xs font-semibold"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{t('সাইন আউট', 'Sign Out')}</span>
              </button>
            </div>
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="flex-1 min-w-0 space-y-6">
          {bannerState && (
            <div
              role="status"
              className={`rounded-xl border px-4 py-3 text-xs font-semibold flex items-center gap-2 ${
                bannerState.type === 'error'
                  ? 'border-rose-500/40 bg-rose-500/12 theme-text-primary'
                  : 'border-[var(--brand-accent)] bg-[var(--brand-accent-soft)] theme-text-primary'
              }`}
            >
              {bannerState.type === 'error' ? (
                <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
              ) : (
                <Check className="w-4 h-4 brand-text-accent shrink-0" />
              )}
              <span>{bannerState.text}</span>
            </div>
          )}

          {/* 1. OVERVIEW */}
          {module === 'overview' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h1 className="font-display text-2xl font-bold theme-text-primary">
                  {t('ড্যাশবোর্ড সংক্ষিপ্ত বিবরণ', 'Dashboard Overview')}
                </h1>
                <button
                  type="button"
                  onClick={loadAdminExtras}
                  className="px-4 py-2 rounded-xl brand-btn-secondary text-xs font-semibold"
                >
                  {t('তথ্য রিফ্রেশ করুন', 'Refresh Metrics')}
                </button>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: t('মোট পেজ ভিউ', 'Tracked Page Views'), value: analytics.totalViews },
                  { label: t('পোর্টফোলিও প্রজেক্ট', 'Portfolio Projects'), value: projects.length },
                  {
                    label: t('প্রকাশিত নিউজ ও ব্লগ', 'Published Articles'),
                    value: posts.filter((p) => p.status === 'published').length,
                  },
                  { label: t('যোগাযোগ বার্তা', 'Contact Messages'), value: messages.length },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="rounded-2xl border theme-border theme-surface-solid p-5"
                  >
                    <p className="text-xs theme-text-muted">{kpi.label}</p>
                    <p className="font-mono-tabular text-3xl font-bold theme-text-primary mt-1">
                      {kpi.value}
                    </p>
                  </div>
                ))}
              </div>

              {/* Quick Actions Hub */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {
                    title: t('পেজ ডিজাইনার (CMS)', 'Design Any Page'),
                    desc: t('হোম, সার্ভিস ও কাস্টম পেজ সাজান', 'Edit layouts, banners & sections'),
                    icon: <Layers className="w-5 h-5" />,
                    target: 'pages' as AdminModule,
                  },
                  {
                    title: t('আইটি নিউজ ও ব্লগ পোস্ট', 'Post IT News & Blog'),
                    desc: t('ছবি ও হাইপারলিংকসহ নতুন লেখা', 'Upload images & add hyperlinks'),
                    icon: <FileText className="w-5 h-5" />,
                    target: 'blog' as AdminModule,
                  },
                  {
                    title: t('সার্ভিস ও ক্লায়েন্ট এডিটর', 'Services & Clients'),
                    desc: t('ঘূর্ণায়মান সেবা ও ক্লায়েন্ট ছবি', 'Manage services & testimonials'),
                    icon: <Wrench className="w-5 h-5" />,
                    target: 'website' as AdminModule,
                  },
                  {
                    title: t('থিম ও কালার স্টুডিও', 'Theme & Colors'),
                    desc: t('লাইট/ডার্ক ও ব্র্যান্ড কালার', 'Control global site appearance'),
                    icon: <Palette className="w-5 h-5" />,
                    target: 'theme' as AdminModule,
                  },
                ].map((action) => (
                  <button
                    key={action.target}
                    type="button"
                    onClick={() => setModule(action.target)}
                    className="text-left rounded-2xl border theme-border theme-surface-solid p-5 hover:border-[var(--brand-accent)] transition-colors space-y-2.5 group"
                  >
                    <div className="w-10 h-10 rounded-xl brand-bg-soft flex items-center justify-center">
                      {action.icon}
                    </div>
                    <div>
                      <p className="font-display text-sm font-bold theme-text-primary group-hover:text-[var(--brand-accent-text)] transition-colors">
                        {action.title}
                      </p>
                      <p className="text-xs theme-text-muted mt-0.5">{action.desc}</p>
                    </div>
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="rounded-2xl border theme-border theme-surface-solid p-6 space-y-4">
                  <div className="flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 brand-text-accent" />
                    <h2 className="font-display text-base font-bold theme-text-primary">
                      {t('ডিভাইস অনুযায়ী ভিজিটর ও জনপ্রিয় পেজ', 'Visitor Traffic by Device & Top Routes')}
                    </h2>
                  </div>
                  <div className="grid grid-cols-3 gap-3 text-center">
                    {(['desktop', 'tablet', 'mobile'] as const).map((dev) => (
                      <div
                        key={dev}
                        className="rounded-xl border theme-border theme-surface-muted p-3"
                      >
                        <p className="text-xs theme-text-muted capitalize">
                          {dev === 'desktop'
                            ? t('ডেস্কটপ', 'desktop')
                            : dev === 'tablet'
                              ? t('ট্যাবলেট', 'tablet')
                              : t('মোবাইল', 'mobile')}
                        </p>
                        <p className="font-mono-tabular text-lg font-bold theme-text-primary">
                          {analytics.byDevice[dev] || 0}
                        </p>
                      </div>
                    ))}
                  </div>
                  <div className="space-y-2 pt-2">
                    {analytics.topPaths.length === 0 ? (
                      <p className="text-xs theme-text-muted">
                        {t('এখনো কোনো ভিজিটর তথ্য সংরক্ষিত হয়নি।', 'No visitor telemetry recorded yet.')}
                      </p>
                    ) : (
                      analytics.topPaths.map((tp) => (
                        <div
                          key={tp.path}
                          className="flex items-center justify-between text-xs py-1.5 border-b theme-border"
                        >
                          <span className="font-mono-tabular theme-text-secondary">
                            {tp.path}
                          </span>
                          <span className="font-mono-tabular font-semibold brand-text-accent">
                            {tp.count} {t('ভিউ', 'views')}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="rounded-2xl border theme-border theme-surface-solid p-6 space-y-4">
                  <h2 className="font-display text-base font-bold theme-text-primary">
                    {t('সাম্প্রতিক বার্তা ও মডারেশন কিউ', 'Recent Inquiries & Moderation Queue')}
                  </h2>
                  <div className="space-y-3 text-xs">
                    <p className="theme-text-muted">
                      {t('অপঠিত বার্তা:', 'Unread messages:')}{' '}
                      <span className="font-mono-tabular font-bold theme-text-primary">
                        {messages.filter((m) => m.status === 'unread').length}
                      </span>
                    </p>
                    <p className="theme-text-muted">
                      {t('অপেক্ষমাণ ব্লগ মন্তব্য:', 'Pending blog comments:')}{' '}
                      <span className="font-mono-tabular font-bold theme-text-primary">
                        {comments.filter((c) => c.status === 'pending').length}
                      </span>
                    </p>
                    {messages.slice(0, 4).map((m) => (
                      <div
                        key={m.id}
                        className="rounded-xl border theme-border p-3 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="font-semibold theme-text-primary truncate">
                            {m.subject}
                          </p>
                          <p className="theme-text-muted truncate">
                            {m.name} · {m.email}
                          </p>
                        </div>
                        <span className="brand-text-accent font-semibold capitalize shrink-0">
                          {m.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {renderSecurityStatusPanel()}
            </div>
          )}

          {/* 1B. COMPLETE WEBSITE PAGE MANAGEMENT (CMS) */}
          {module === 'pages' && (
            <PageCmsEditor
              getAuthHeaderToken={getAuthHeaderToken}
              mediaAssets={mediaAssets}
              projects={projects}
              posts={posts}
              onPagesPublished={onDataRefresh}
              notify={notify}
            />
          )}

          {/* 2. WEBSITE & BIOGRAPHY & BRANDING */}
          {module === 'website' && (
            <div className="space-y-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="font-display text-2xl font-bold theme-text-primary">
                    {t('ওয়েবসাইট, ব্র্যান্ডিং, বায়োগ্রাফি ও দক্ষতা', 'Website, Branding, Biography & Skills')}
                  </h1>
                  <p className="text-xs theme-text-muted mt-1">
                    {t(
                      'ইংরেজি ও বাংলায় ওয়েবসাইটের নাম, পরিচিতি, পেশাগত পদবি, বায়োগ্রাফি, SEO এবং সোশ্যাল লিংক নিয়ন্ত্রণ করুন।',
                      'Manage Website Title, Tagline, Descriptions, Designations, Biography, SEO Keywords & Social Links in English and Bengali.',
                    )}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleSaveHomepageAndBio}
                  className="px-5 py-2.5 rounded-xl brand-btn-primary text-xs font-semibold"
                >
                  {t('সব পরিবর্তন সংরক্ষণ করুন', 'Save Website & Biography')}
                </button>
              </div>

              {/* Website Identity + SEO & Social Links Row */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="rounded-2xl border theme-border theme-surface-solid p-6 space-y-4">
                  <h2 className="font-display text-base font-bold theme-text-primary">
                    {t('ওয়েবসাইট পরিচয় ও বিবরণ (EN / বাংলা)', 'Website Identity & Descriptions (EN / BN)')}
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold theme-text-muted">
                        {t('ওয়েবসাইট নাম / শিরোনাম', 'Website Name / Title')}
                      </label>
                      <input
                        type="text"
                        value={mainDraft.siteTitle}
                        onChange={(e) => setMainDraft({ ...mainDraft, siteTitle: e.target.value })}
                        placeholder="Nazmul Anam Mollah"
                        className="w-full px-3.5 py-2 rounded-xl border theme-input text-sm"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold theme-text-muted">
                        {t('হেডার লোগো টেক্সট', 'Header Logo Text')}
                      </label>
                      <input
                        type="text"
                        value={mainDraft.logoText}
                        onChange={(e) => setMainDraft({ ...mainDraft, logoText: e.target.value })}
                        placeholder="Nazmul Anam Mollah"
                        className="w-full px-3.5 py-2 rounded-xl border theme-input text-sm"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold theme-text-muted">
                      {t('ট্যাগলাইন (ইংরেজি)', 'Tagline (English)')}
                    </label>
                    <input
                      type="text"
                      value={mainDraft.tagline}
                      onChange={(e) => setMainDraft({ ...mainDraft, tagline: e.target.value })}
                      placeholder="Professional Graphics Designer · Web Developer · Mobile Master"
                      className="w-full px-3.5 py-2 rounded-xl border theme-input text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold theme-text-muted">
                      {t('ট্যাগলাইন (বাংলা)', 'Tagline (Bengali)')}
                    </label>
                    <input
                      type="text"
                      value={mainDraft.taglineBn || ''}
                      onChange={(e) => setMainDraft({ ...mainDraft, taglineBn: e.target.value })}
                      placeholder="প্রফেশনাল গ্রাফিক্স ডিজাইনার · ওয়েব ডেভেলপার · মোবাইল মাস্টার"
                      className="w-full px-3.5 py-2 rounded-xl border theme-input text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold theme-text-muted">
                      {t('ওয়েবসাইটের বিবরণ (ইংরেজি)', 'Website Description (English)')}
                    </label>
                    <textarea
                      rows={2}
                      value={mainDraft.siteDescription || ''}
                      onChange={(e) => setMainDraft({ ...mainDraft, siteDescription: e.target.value })}
                      placeholder={t('ফুটার ও প্রোফাইলে প্রদর্শিত বিবরণ', 'Brief brand summary for footer & profiles')}
                      className="w-full px-3.5 py-2 rounded-xl border theme-input text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold theme-text-muted">
                      {t('ওয়েবসাইটের বিবরণ (বাংলা)', 'Website Description (Bengali)')}
                    </label>
                    <textarea
                      rows={2}
                      value={mainDraft.siteDescriptionBn || ''}
                      onChange={(e) => setMainDraft({ ...mainDraft, siteDescriptionBn: e.target.value })}
                      placeholder={t('বাংলায় ওয়েবসাইটের সংক্ষিপ্ত বিবরণ', 'Brief brand summary in Bengali')}
                      className="w-full px-3.5 py-2 rounded-xl border theme-input text-sm"
                    />
                  </div>
                </div>

                {/* Quick SEO & Social Links */}
                <div className="rounded-2xl border theme-border theme-surface-solid p-6 space-y-4">
                  <h2 className="font-display text-base font-bold theme-text-primary">
                    {t('SEO শিরোনাম, কীওয়ার্ড ও সোশ্যাল লিংক', 'SEO Title, Keywords & Social Links')}
                  </h2>
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold theme-text-muted">
                      {t('SEO ডিফল্ট টাইটেল', 'SEO Default Title')}
                    </label>
                    <input
                      type="text"
                      value={seoDraft.defaultTitle}
                      onChange={(e) => setSeoDraft({ ...seoDraft, defaultTitle: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border theme-input text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold theme-text-muted">
                      {t('SEO মেটা বিবরণ', 'SEO Meta Description')}
                    </label>
                    <textarea
                      rows={2}
                      value={seoDraft.defaultDescription}
                      onChange={(e) => setSeoDraft({ ...seoDraft, defaultDescription: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border theme-input text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold theme-text-muted">
                      {t('SEO কীওয়ার্ড (কমা দিয়ে আলাদা)', 'SEO Keywords (comma separated)')}
                    </label>
                    <input
                      type="text"
                      value={(seoDraft.defaultKeywords || []).join(', ')}
                      onChange={(e) =>
                        setSeoDraft({
                          ...seoDraft,
                          defaultKeywords: e.target.value
                            .split(',')
                            .map((k) => k.trim())
                            .filter(Boolean),
                        })
                      }
                      placeholder="Nazmul Anam Mollah, Web Developer, Mobile Master"
                      className="w-full px-3.5 py-2 rounded-xl border theme-input text-sm"
                    />
                  </div>

                  <div className="space-y-2.5 pt-2 border-t theme-border">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold theme-text-secondary">
                        {t('সোশ্যাল মিডিয়া লিংকসমূহ', 'Social Links')}
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          setMainDraft({
                            ...mainDraft,
                            socialLinks: [
                              ...mainDraft.socialLinks,
                              { platform: 'Website', label: 'Website', url: 'https://' },
                            ],
                          })
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg brand-btn-primary text-xs font-semibold"
                      >
                        <Plus className="w-3 h-3" />
                        <span>{t('লিংক যোগ', 'Add Link')}</span>
                      </button>
                    </div>
                    <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                      {mainDraft.socialLinks.map((sl, i) => (
                        <div key={i} className="flex items-center gap-2">
                          <input
                            type="text"
                            value={sl.platform}
                            onChange={(e) => {
                              const next = [...mainDraft.socialLinks];
                              next[i] = { ...sl, platform: e.target.value, label: e.target.value };
                              setMainDraft({ ...mainDraft, socialLinks: next });
                            }}
                            placeholder="Platform"
                            className="w-28 px-2.5 py-1.5 rounded-lg border theme-input text-xs"
                          />
                          <input
                            type="url"
                            value={sl.url}
                            onChange={(e) => {
                              const next = [...mainDraft.socialLinks];
                              next[i] = { ...sl, url: e.target.value };
                              setMainDraft({ ...mainDraft, socialLinks: next });
                            }}
                            placeholder="https://..."
                            className="flex-1 px-2.5 py-1.5 rounded-lg border theme-input text-xs"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setMainDraft({
                                ...mainDraft,
                                socialLinks: mainDraft.socialLinks.filter((_, idx) => idx !== i),
                              })
                            }
                            aria-label={t('লিংক সরান', 'Remove social link')}
                            className="p-1.5 theme-text-muted hover:text-rose-500"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="rounded-2xl border theme-border theme-surface-solid p-6 space-y-4">
                  <h2 className="font-display text-base font-bold theme-text-primary">
                    {t('হোমপেজ হিরো ও পদবি (EN / বাংলা)', 'Homepage Hero & Designations (EN / BN)')}
                  </h2>
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold theme-text-muted">
                      {t('হিরো নাম', 'Hero Name')}
                    </label>
                    <input
                      type="text"
                      value={hpDraft.heroName}
                      onChange={(e) => setHpDraft({ ...hpDraft, heroName: e.target.value })}
                      placeholder={t('হিরো নাম', 'Hero Name')}
                      className="w-full px-3.5 py-2 rounded-xl border theme-input text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold theme-text-muted">
                        {t('হিরো ট্যাগলাইন (EN)', 'Hero Tagline (EN)')}
                      </label>
                      <input
                        type="text"
                        value={hpDraft.heroTagline}
                        onChange={(e) => setHpDraft({ ...hpDraft, heroTagline: e.target.value })}
                        className="w-full px-3.5 py-2 rounded-xl border theme-input text-sm"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold theme-text-muted">
                        {t('হিরো ট্যাগলাইন (বাংলা)', 'Hero Tagline (BN)')}
                      </label>
                      <input
                        type="text"
                        value={hpDraft.heroTaglineBn || ''}
                        onChange={(e) => setHpDraft({ ...hpDraft, heroTaglineBn: e.target.value })}
                        className="w-full px-3.5 py-2 rounded-xl border theme-input text-sm"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold theme-text-muted">
                      {t('হিরো পরিচিতি (ইংরেজি)', 'Homepage Intro (English)')}
                    </label>
                    <textarea
                      rows={3}
                      value={hpDraft.heroIntro}
                      onChange={(e) => setHpDraft({ ...hpDraft, heroIntro: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border theme-input text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold theme-text-muted">
                      {t('হিরো পরিচিতি (বাংলা)', 'Homepage Intro (Bengali)')}
                    </label>
                    <textarea
                      rows={3}
                      value={hpDraft.heroIntroBn || ''}
                      onChange={(e) => setHpDraft({ ...hpDraft, heroIntroBn: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border theme-input text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold theme-text-muted">
                      {t(
                        'পাসপোর্ট-সাইজ ব্যক্তিগত ছবির URL (৩৫:৪৫ পোর্ট্রেট অনুপাত)',
                        'Passport-Size Personal Photo URL (35:45 portrait ratio)',
                      )}
                    </label>
                    <input
                      type="text"
                      value={hpDraft.heroImage}
                      onChange={(e) => setHpDraft({ ...hpDraft, heroImage: e.target.value })}
                      placeholder={t('পাসপোর্ট ছবির URL', 'Passport Portrait Image URL')}
                      className="w-full px-3.5 py-2 rounded-xl border theme-input text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold theme-text-muted">
                      {t('পেশাগত পদবি (ইংরেজি — কমা দিয়ে আলাদা)', 'Designations / Roles (English, comma separated)')}
                    </label>
                    <input
                      type="text"
                      value={hpDraft.heroRoles.join(', ')}
                      onChange={(e) =>
                        setHpDraft({
                          ...hpDraft,
                          heroRoles: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                        })
                      }
                      className="w-full px-3.5 py-2 rounded-xl border theme-input text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold theme-text-muted">
                      {t('পেশাগত পদবি (বাংলা — কমা দিয়ে আলাদা)', 'Designations / Roles (Bengali, comma separated)')}
                    </label>
                    <input
                      type="text"
                      value={(hpDraft.heroRolesBn || []).join(', ')}
                      onChange={(e) =>
                        setHpDraft({
                          ...hpDraft,
                          heroRolesBn: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                        })
                      }
                      className="w-full px-3.5 py-2 rounded-xl border theme-input text-sm"
                    />
                  </div>

                  <div className="space-y-3 pt-2 border-t theme-border">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold theme-text-muted">
                        {t('ফ্রন্ট পেজ কভার ফটো স্লাইডার', 'Front Page Cover Photo Slider')}
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          setHpDraft({
                            ...hpDraft,
                            coverSlides: [
                              ...(hpDraft.coverSlides || []),
                              {
                                id: `slide_${Date.now()}`,
                                title: 'Featured Showcase',
                                caption: 'Creative engineering & modern digital experiences',
                                imageUrl: mediaAssets[0]?.url || '/src/assets/images/blog_future_interfaces_1797100965487.jpg',
                              },
                            ],
                          })
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg brand-btn-primary text-xs font-semibold"
                      >
                        <Plus className="w-3 h-3" />
                        <span>{t('স্লাইড যোগ করুন', 'Add Slide')}</span>
                      </button>
                    </div>
                    <div className="space-y-2.5">
                      {(hpDraft.coverSlides || []).map((slide, sIdx) => (
                        <div
                          key={slide.id || sIdx}
                          className="p-3 rounded-xl border theme-border theme-surface-muted space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold theme-text-muted">
                              {t(`স্লাইড #${sIdx + 1}`, `Slide #${sIdx + 1}`)}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                const next = (hpDraft.coverSlides || []).filter(
                                  (_, idx) => idx !== sIdx,
                                );
                                setHpDraft({ ...hpDraft, coverSlides: next });
                              }}
                              aria-label={t('কভার স্লাইড মুছুন', 'Remove cover slide')}
                              className="p-1 theme-text-muted hover:text-rose-500"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <input
                            type="text"
                            value={slide.title}
                            onChange={(e) => {
                              const next = [...(hpDraft.coverSlides || [])];
                              next[sIdx] = { ...slide, title: e.target.value };
                              setHpDraft({ ...hpDraft, coverSlides: next });
                            }}
                            placeholder={t('স্লাইড শিরোনাম', 'Slide Title')}
                            className="w-full px-2.5 py-1.5 rounded-lg border theme-input text-xs"
                          />
                          <input
                            type="text"
                            value={slide.caption}
                            onChange={(e) => {
                              const next = [...(hpDraft.coverSlides || [])];
                              next[sIdx] = { ...slide, caption: e.target.value };
                              setHpDraft({ ...hpDraft, coverSlides: next });
                            }}
                            placeholder={t('স্লাইড ক্যাপশন', 'Slide Caption')}
                            className="w-full px-2.5 py-1.5 rounded-lg border theme-input text-xs"
                          />
                          <input
                            type="text"
                            value={slide.imageUrl}
                            onChange={(e) => {
                              const next = [...(hpDraft.coverSlides || [])];
                              next[sIdx] = { ...slide, imageUrl: e.target.value };
                              setHpDraft({ ...hpDraft, coverSlides: next });
                            }}
                            placeholder={t('কভার ছবির URL', 'Cover Image URL')}
                            className="w-full px-2.5 py-1.5 rounded-lg border theme-input text-xs"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-2 pt-2">
                    <p className="text-xs font-semibold theme-text-muted">
                      {t('হোমপেজ পরিসংখ্যান', 'Homepage Statistics')}
                    </p>
                    {hpDraft.stats.map((st, idx) => (
                      <div key={idx} className="grid grid-cols-3 gap-2">
                        <input
                          type="text"
                          value={st.value}
                          onChange={(e) => {
                            const next = [...hpDraft.stats];
                            next[idx] = { ...st, value: e.target.value };
                            setHpDraft({ ...hpDraft, stats: next });
                          }}
                          className="px-2.5 py-1.5 rounded-lg border theme-input text-xs font-mono-tabular"
                        />
                        <input
                          type="text"
                          value={st.label}
                          onChange={(e) => {
                            const next = [...hpDraft.stats];
                            next[idx] = { ...st, label: e.target.value };
                            setHpDraft({ ...hpDraft, stats: next });
                          }}
                          className="px-2.5 py-1.5 rounded-lg border theme-input text-xs"
                        />
                        <input
                          type="text"
                          value={st.unit}
                          onChange={(e) => {
                            const next = [...hpDraft.stats];
                            next[idx] = { ...st, unit: e.target.value };
                            setHpDraft({ ...hpDraft, stats: next });
                          }}
                          className="px-2.5 py-1.5 rounded-lg border theme-input text-xs"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Biography Card (Bilingual EN & BN) */}
                <div className="rounded-2xl border theme-border theme-surface-solid p-6 space-y-4">
                  <h2 className="font-display text-base font-bold theme-text-primary">
                    {t('বায়োগ্রাফি তথ্য (ইংরেজি ও বাংলা)', 'Biography / About Content (EN / BN)')}
                  </h2>
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold theme-text-muted">
                      {t('ব্যক্তিগত পরিচিতি (EN)', 'Personal Introduction (EN)')}
                    </label>
                    <textarea
                      rows={3}
                      value={bioDraft.intro}
                      onChange={(e) => setBioDraft({ ...bioDraft, intro: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border theme-input text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold theme-text-muted">
                      {t('ব্যক্তিগত পরিচিতি (বাংলা)', 'Personal Introduction (BN)')}
                    </label>
                    <textarea
                      rows={2}
                      value={bioDraft.introBn || ''}
                      onChange={(e) => setBioDraft({ ...bioDraft, introBn: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border theme-input text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold theme-text-muted">
                      {t('পেশাগত অভিজ্ঞতা (EN)', 'Professional Background (EN)')}
                    </label>
                    <textarea
                      rows={3}
                      value={bioDraft.professionalBackground}
                      onChange={(e) =>
                        setBioDraft({ ...bioDraft, professionalBackground: e.target.value })
                      }
                      className="w-full px-3.5 py-2 rounded-xl border theme-input text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold theme-text-muted">
                      {t('পেশাগত অভিজ্ঞতা (বাংলা)', 'Professional Background (BN)')}
                    </label>
                    <textarea
                      rows={2}
                      value={bioDraft.professionalBackgroundBn || ''}
                      onChange={(e) =>
                        setBioDraft({ ...bioDraft, professionalBackgroundBn: e.target.value })
                      }
                      className="w-full px-3.5 py-2 rounded-xl border theme-input text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold theme-text-muted">
                      {t('শিক্ষাগত যোগ্যতা (EN)', 'Educational Background (EN)')}
                    </label>
                    <textarea
                      rows={2}
                      value={bioDraft.educationalBackground}
                      onChange={(e) =>
                        setBioDraft({ ...bioDraft, educationalBackground: e.target.value })
                      }
                      className="w-full px-3.5 py-2 rounded-xl border theme-input text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold theme-text-muted">
                      {t('শিক্ষাগত যোগ্যতা (বাংলা)', 'Educational Background (BN)')}
                    </label>
                    <textarea
                      rows={2}
                      value={bioDraft.educationalBackgroundBn || ''}
                      onChange={(e) =>
                        setBioDraft({ ...bioDraft, educationalBackgroundBn: e.target.value })
                      }
                      className="w-full px-3.5 py-2 rounded-xl border theme-input text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={bioDraft.philosophy}
                      onChange={(e) => setBioDraft({ ...bioDraft, philosophy: e.target.value })}
                      placeholder={t('কর্মদর্শন (EN)', 'Philosophy (EN)')}
                      className="px-3.5 py-2 rounded-xl border theme-input text-sm"
                    />
                    <input
                      type="text"
                      value={bioDraft.philosophyBn || ''}
                      onChange={(e) => setBioDraft({ ...bioDraft, philosophyBn: e.target.value })}
                      placeholder={t('কর্মদর্শন (বাংলা)', 'Philosophy (BN)')}
                      className="px-3.5 py-2 rounded-xl border theme-input text-sm"
                    />
                    <input
                      type="text"
                      value={bioDraft.vision}
                      onChange={(e) => setBioDraft({ ...bioDraft, vision: e.target.value })}
                      placeholder={t('ভিশন (EN)', 'Vision (EN)')}
                      className="px-3.5 py-2 rounded-xl border theme-input text-sm"
                    />
                    <input
                      type="text"
                      value={bioDraft.visionBn || ''}
                      onChange={(e) => setBioDraft({ ...bioDraft, visionBn: e.target.value })}
                      placeholder={t('ভিশন (বাংলা)', 'Vision (BN)')}
                      className="px-3.5 py-2 rounded-xl border theme-input text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Available Services Editor (with rotating circular image URL & Upload) */}
              <div className="rounded-2xl border theme-border theme-surface-solid p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl brand-bg-soft flex items-center justify-center">
                      <Wrench className="w-4 h-4" />
                    </div>
                    <div>
                      <h2 className="font-display text-base font-bold theme-text-primary">
                        {t('উপলব্ধ সেবাসমূহ (হোমপেজ ঘূর্ণায়মান ইমেজ কার্ড)', 'Available Services Manager')}
                      </h2>
                      <p className="text-xs theme-text-muted">
                        {t(
                          'প্রতিটি সেবার গোল ঘূর্ণায়মান ছবি আপলোড বা URL দিন এবং বিস্তারিত তথ্য আপডেট করুন।',
                          'Edit service titles, full details, deliverables, and circular rotating images.',
                        )}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const nextSvc: ServiceItem = {
                        id: `svc_${Date.now()}`,
                        titleEn: 'New Service',
                        titleBn: 'নতুন সেবা',
                        categoryEn: 'Digital Solutions',
                        categoryBn: 'ডিজিটাল সেবা',
                        summaryEn: 'Concise overview of this service.',
                        summaryBn: 'এই সেবার সংক্ষিপ্ত বিবরণ।',
                        detailsEn: 'Detailed scope, process, and value delivered.',
                        detailsBn: 'সেবার বিস্তারিত বিবরণ ও কাজের প্রক্রিয়া।',
                        deliverablesEn: ['Key deliverable 1', 'Key deliverable 2'],
                        deliverablesBn: ['মূল সুবিধা ১', 'মূল সুবিধা ২'],
                        imageUrl: '/src/assets/images/service_cyber_emblem_1798039676702.jpg',
                        turnaroundEn: '3–7 Days',
                        turnaroundBn: '৩–৭ দিন',
                        ctaLabelEn: 'Explore Service',
                        ctaLabelBn: 'বিস্তারিত দেখুন',
                        featured: true,
                      };
                      setHpDraft({ ...hpDraft, services: [...effectiveServices, nextSvc] });
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl brand-btn-primary text-xs font-semibold"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{t('নতুন সেবা যোগ', 'Add Service')}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {effectiveServices.map((svc, idx) => (
                    <div
                      key={svc.id || idx}
                      className="rounded-2xl border theme-border theme-surface-muted p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-11 h-11 rounded-full overflow-hidden border-2 theme-border-strong shrink-0">
                            <SafeImage
                              src={svc.imageUrl}
                              alt={svc.titleEn}
                              className="w-full h-full object-cover animate-service-spin"
                              fallbackTitle={svc.titleEn.slice(0, 2).toUpperCase()}
                            />
                          </div>
                          <p className="font-display text-sm font-bold theme-text-primary truncate">
                            {lang === 'bn' ? svc.titleBn || svc.titleEn : svc.titleEn}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const next = effectiveServices.filter((_, i) => i !== idx);
                            setHpDraft({ ...hpDraft, services: next });
                          }}
                          aria-label={t('সেবা মুছুন', 'Delete service')}
                          className="p-1.5 theme-text-muted hover:text-rose-500"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={svc.titleEn}
                          onChange={(e) => {
                            const next = [...effectiveServices];
                            next[idx] = { ...svc, titleEn: e.target.value };
                            setHpDraft({ ...hpDraft, services: next });
                          }}
                          placeholder="Title (EN)"
                          className="px-3 py-1.5 rounded-lg border theme-input text-xs"
                        />
                        <input
                          type="text"
                          value={svc.titleBn}
                          onChange={(e) => {
                            const next = [...effectiveServices];
                            next[idx] = { ...svc, titleBn: e.target.value };
                            setHpDraft({ ...hpDraft, services: next });
                          }}
                          placeholder="শিরোনাম (BN)"
                          className="px-3 py-1.5 rounded-lg border theme-input text-xs"
                        />
                        <input
                          type="text"
                          value={svc.categoryEn}
                          onChange={(e) => {
                            const next = [...effectiveServices];
                            next[idx] = { ...svc, categoryEn: e.target.value };
                            setHpDraft({ ...hpDraft, services: next });
                          }}
                          placeholder="Category (EN)"
                          className="px-3 py-1.5 rounded-lg border theme-input text-xs"
                        />
                        <input
                          type="text"
                          value={svc.turnaroundEn || ''}
                          onChange={(e) => {
                            const next = [...effectiveServices];
                            next[idx] = { ...svc, turnaroundEn: e.target.value };
                            setHpDraft({ ...hpDraft, services: next });
                          }}
                          placeholder="Delivery Time (e.g. 3–7 Days)"
                          className="px-3 py-1.5 rounded-lg border theme-input text-xs"
                        />
                      </div>

                      <textarea
                        rows={2}
                        value={svc.summaryEn}
                        onChange={(e) => {
                          const next = [...effectiveServices];
                          next[idx] = { ...svc, summaryEn: e.target.value };
                          setHpDraft({ ...hpDraft, services: next });
                        }}
                        placeholder="Card Summary (EN)"
                        className="w-full px-3 py-1.5 rounded-lg border theme-input text-xs"
                      />
                      <textarea
                        rows={2}
                        value={svc.summaryBn}
                        onChange={(e) => {
                          const next = [...effectiveServices];
                          next[idx] = { ...svc, summaryBn: e.target.value };
                          setHpDraft({ ...hpDraft, services: next });
                        }}
                        placeholder="সংক্ষিপ্ত বিবরণ (BN)"
                        className="w-full px-3 py-1.5 rounded-lg border theme-input text-xs"
                      />
                      <textarea
                        rows={2}
                        value={svc.detailsEn}
                        onChange={(e) => {
                          const next = [...effectiveServices];
                          next[idx] = { ...svc, detailsEn: e.target.value };
                          setHpDraft({ ...hpDraft, services: next });
                        }}
                        placeholder="Full Modal Details (EN)"
                        className="w-full px-3 py-1.5 rounded-lg border theme-input text-xs"
                      />
                      <textarea
                        rows={2}
                        value={svc.detailsBn}
                        onChange={(e) => {
                          const next = [...effectiveServices];
                          next[idx] = { ...svc, detailsBn: e.target.value };
                          setHpDraft({ ...hpDraft, services: next });
                        }}
                        placeholder="বিস্তারিত বিবরণ (BN)"
                        className="w-full px-3 py-1.5 rounded-lg border theme-input text-xs"
                      />

                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="text"
                          value={svc.imageUrl}
                          onChange={(e) => {
                            const next = [...effectiveServices];
                            next[idx] = { ...svc, imageUrl: e.target.value };
                            setHpDraft({ ...hpDraft, services: next });
                          }}
                          placeholder="Circular Image URL or upload"
                          className="flex-1 min-w-[180px] px-3 py-1.5 rounded-lg border theme-input text-xs"
                        />
                        <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg brand-btn-secondary text-xs font-semibold shrink-0">
                          <Upload className="w-3.5 h-3.5" />
                          <span>
                            {uploadingImageSlot === `svc_${idx}`
                              ? t('আপলোড...', 'Uploading...')
                              : t('ছবি আপলোড', 'Upload')}
                          </span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/svg+xml"
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              e.target.value = '';
                              if (!file) return;
                              const url = await uploadDirectImage(file, 'Services', `svc_${idx}`, svc.titleEn);
                              if (url) {
                                const next = [...effectiveServices];
                                next[idx] = { ...svc, imageUrl: url };
                                setHpDraft({ ...hpDraft, services: next });
                              }
                            }}
                          />
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Verified Client Outcomes / Enterprise Testimonials Manager */}
              <div className="rounded-2xl border theme-border theme-surface-solid p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl brand-bg-soft flex items-center justify-center">
                      <Building2 className="w-4 h-4" />
                    </div>
                    <div>
                      <h2 className="font-display text-base font-bold theme-text-primary">
                        {t('ভেরিফাইড ক্লায়েন্ট ফিডব্যাক (প্রতিষ্ঠান, পদবি ও ছবি)', 'Verified Client Outcomes Manager')}
                      </h2>
                      <p className="text-xs theme-text-muted">
                        {t(
                          'বড় ব্যবসায়িক ক্লায়েন্টের নাম, পদবি, ব্যবসার নাম ও পোর্ট্রেট ছবি আপডেট করুন।',
                          'Update enterprise client names, roles, companies, quotes, outcomes & photos.',
                        )}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setHpDraft({
                        ...hpDraft,
                        testimonials: [
                          ...(hpDraft.testimonials || []),
                          {
                            id: `test_${Date.now()}`,
                            name: 'Executive Name',
                            role: 'Managing Director',
                            organization: 'Enterprise Company Ltd.',
                            companyLogoText: 'COMPANY',
                            avatarUrl: '/src/assets/images/client_tariqul_portrait_1798039673854.jpg',
                            quote: 'Share verified client feedback here.',
                            outcome: '+50% measurable growth',
                          },
                        ],
                      });
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl brand-btn-primary text-xs font-semibold"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{t('ক্লায়েন্ট যোগ করুন', 'Add Client')}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  {(hpDraft.testimonials || []).map((client, cIdx) => (
                    <div
                      key={client.id || cIdx}
                      className="rounded-2xl border theme-border theme-surface-muted p-4 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-10 h-10 rounded-full overflow-hidden border theme-border-strong shrink-0">
                            <SafeImage
                              src={client.avatarUrl || ''}
                              alt={client.name}
                              className="w-full h-full object-cover object-top"
                              fallbackTitle={client.name.slice(0, 2).toUpperCase()}
                            />
                          </div>
                          <span className="text-xs font-bold theme-text-primary truncate">
                            {client.organization}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const next = (hpDraft.testimonials || []).filter((_, i) => i !== cIdx);
                            setHpDraft({ ...hpDraft, testimonials: next });
                          }}
                          aria-label={t('ক্লায়েন্ট মুছুন', 'Delete client')}
                          className="p-1 theme-text-muted hover:text-rose-500"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <input
                        type="text"
                        value={client.name}
                        onChange={(e) => {
                          const next = [...(hpDraft.testimonials || [])];
                          next[cIdx] = { ...client, name: e.target.value };
                          setHpDraft({ ...hpDraft, testimonials: next });
                        }}
                        placeholder="Client Name"
                        className="w-full px-3 py-1.5 rounded-lg border theme-input text-xs"
                      />
                      <input
                        type="text"
                        value={client.role}
                        onChange={(e) => {
                          const next = [...(hpDraft.testimonials || [])];
                          next[cIdx] = { ...client, role: e.target.value };
                          setHpDraft({ ...hpDraft, testimonials: next });
                        }}
                        placeholder="Designation / Role"
                        className="w-full px-3 py-1.5 rounded-lg border theme-input text-xs"
                      />
                      <input
                        type="text"
                        value={client.organization}
                        onChange={(e) => {
                          const next = [...(hpDraft.testimonials || [])];
                          next[cIdx] = { ...client, organization: e.target.value };
                          setHpDraft({ ...hpDraft, testimonials: next });
                        }}
                        placeholder="Business / Company Name"
                        className="w-full px-3 py-1.5 rounded-lg border theme-input text-xs"
                      />
                      <input
                        type="text"
                        value={client.outcome}
                        onChange={(e) => {
                          const next = [...(hpDraft.testimonials || [])];
                          next[cIdx] = { ...client, outcome: e.target.value };
                          setHpDraft({ ...hpDraft, testimonials: next });
                        }}
                        placeholder="Outcome Metric (e.g. +140% leads)"
                        className="w-full px-3 py-1.5 rounded-lg border theme-input text-xs"
                      />
                      <textarea
                        rows={3}
                        value={client.quote}
                        onChange={(e) => {
                          const next = [...(hpDraft.testimonials || [])];
                          next[cIdx] = { ...client, quote: e.target.value };
                          setHpDraft({ ...hpDraft, testimonials: next });
                        }}
                        placeholder="Client Feedback Quote"
                        className="w-full px-3 py-1.5 rounded-lg border theme-input text-xs"
                      />
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={client.avatarUrl || ''}
                          onChange={(e) => {
                            const next = [...(hpDraft.testimonials || [])];
                            next[cIdx] = { ...client, avatarUrl: e.target.value };
                            setHpDraft({ ...hpDraft, testimonials: next });
                          }}
                          placeholder="Photo URL or upload"
                          className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg border theme-input text-xs"
                        />
                        <label className="cursor-pointer inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg brand-btn-secondary text-xs font-semibold shrink-0">
                          <Upload className="w-3.5 h-3.5" />
                          <span>
                            {uploadingImageSlot === `client_${cIdx}` ? '...' : t('আপলোড', 'Upload')}
                          </span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              e.target.value = '';
                              if (!file) return;
                              const url = await uploadDirectImage(file, 'Clients', `client_${cIdx}`, client.name);
                              if (url) {
                                const next = [...(hpDraft.testimonials || [])];
                                next[cIdx] = { ...client, avatarUrl: url };
                                setHpDraft({ ...hpDraft, testimonials: next });
                              }
                            }}
                          />
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Skills CRUD */}
              <div className="rounded-2xl border theme-border theme-surface-solid p-6 space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-base font-bold theme-text-primary">
                    {t('দক্ষতা ও পারদর্শিতার স্তর', 'Skills & Proficiency Levels')}
                  </h2>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingSkill({
                        name: '',
                        category: 'Design & UX',
                        proficiency: 90,
                        description: '',
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl brand-btn-primary text-xs font-semibold"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{t('দক্ষতা যোগ করুন', 'Add Skill')}</span>
                  </button>
                </div>

                {editingSkill && (
                  <form
                    onSubmit={handleSaveSkill}
                    className="p-4 rounded-xl border border-[var(--brand-accent)] theme-surface-muted grid grid-cols-1 sm:grid-cols-4 gap-3"
                  >
                    <input
                      type="text"
                      required
                      placeholder={t('দক্ষতার নাম', 'Skill Name')}
                      value={editingSkill.name || ''}
                      onChange={(e) => setEditingSkill({ ...editingSkill, name: e.target.value })}
                      className="px-3 py-2 rounded-lg border theme-input text-xs"
                    />
                    <select
                      value={editingSkill.category || 'Design & UX'}
                      onChange={(e) =>
                        setEditingSkill({
                          ...editingSkill,
                          category: e.target.value as SkillCategory,
                        })
                      }
                      className="px-3 py-2 rounded-lg border theme-input text-xs"
                    >
                      {SKILL_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      required
                      value={editingSkill.proficiency ?? 85}
                      onChange={(e) =>
                        setEditingSkill({ ...editingSkill, proficiency: Number(e.target.value) })
                      }
                      className="px-3 py-2 rounded-lg border theme-input text-xs font-mono-tabular"
                    />
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="flex-1 py-2 rounded-lg brand-btn-primary text-xs font-semibold"
                      >
                        {t('সংরক্ষণ', 'Save')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingSkill(null)}
                        className="px-3 py-2 rounded-lg brand-btn-secondary text-xs font-semibold"
                      >
                        {t('বাতিল', 'Cancel')}
                      </button>
                    </div>
                    <input
                      type="text"
                      placeholder={t('সংক্ষিপ্ত বিবরণ', 'Short description')}
                      value={editingSkill.description || ''}
                      onChange={(e) =>
                        setEditingSkill({ ...editingSkill, description: e.target.value })
                      }
                      className="sm:col-span-4 px-3 py-2 rounded-lg border theme-input text-xs"
                    />
                  </form>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {skills.map((sk) => (
                    <div
                      key={sk.id}
                      className="rounded-xl border theme-border theme-surface-muted p-4 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-xs brand-text-accent">{sk.category}</p>
                        <p className="font-semibold text-sm theme-text-primary truncate">
                          {sk.name} ({sk.proficiency}%)
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => setEditingSkill(sk)}
                          className="px-2.5 py-1 rounded-lg brand-btn-secondary text-xs font-semibold"
                        >
                          {t('সম্পাদনা', 'Edit')}
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              const token = await getAuthHeaderToken();
                              await deleteSkillById(sk.id, token);
                              await onDataRefresh();
                              notify(t('দক্ষতা মুছে ফেলা হয়েছে।', 'Skill removed.'), 'success');
                            } catch (err) {
                              notify(
                                err instanceof Error
                                  ? err.message
                                  : t('দক্ষতা মুছে ফেলা যায়নি।', 'Failed to delete skill.'),
                                'error',
                              );
                            }
                          }}
                          aria-label={t('দক্ষতা মুছুন', 'Delete skill')}
                          className="p-1.5 theme-text-muted hover:text-rose-500"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 3. PORTFOLIO MANAGEMENT */}
          {module === 'portfolio' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h1 className="font-display text-2xl font-bold theme-text-primary">
                  {t('পোর্টফোলিও প্রজেক্টসমূহ', 'Portfolio Projects')}
                </h1>
                <button
                  type="button"
                  onClick={() => {
                    setEditingProj({
                      title: '',
                      slug: '',
                      category: 'UI/UX Design',
                      summary: '',
                      description: '',
                      featuredImage: mediaAssets[0]?.url || '',
                      featured: true,
                      completionDate: new Date().toISOString().slice(0, 7),
                    });
                    setTechInput('React, TypeScript, Tailwind CSS');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl brand-btn-primary text-xs font-semibold"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{t('প্রজেক্ট যোগ করুন', 'Add Project')}</span>
                </button>
              </div>

              {editingProj && (
                <form
                  onSubmit={handleSaveProject}
                  className="rounded-2xl border border-[var(--brand-accent)] theme-surface-solid p-6 space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      type="text"
                      required
                      placeholder={t('প্রজেক্ট শিরোনাম', 'Project Title')}
                      value={editingProj.title || ''}
                      onChange={(e) => setEditingProj({ ...editingProj, title: e.target.value })}
                      className="px-3.5 py-2 rounded-xl border theme-input text-sm"
                    />
                    <select
                      value={editingProj.category || 'UI/UX Design'}
                      onChange={(e) =>
                        setEditingProj({
                          ...editingProj,
                          category: e.target.value as ProjectCategory,
                        })
                      }
                      className="px-3.5 py-2 rounded-xl border theme-input text-sm"
                    >
                      {PROJECT_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <input
                    type="text"
                    required
                    placeholder={t('সংক্ষিপ্ত সারসংক্ষেপ', 'Short Summary')}
                    value={editingProj.summary || ''}
                    onChange={(e) => setEditingProj({ ...editingProj, summary: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border theme-input text-sm"
                  />

                  <textarea
                    rows={4}
                    required
                    placeholder={t('বিস্তারিত কেস স্টাডি বিবরণ...', 'Detailed case study narrative...')}
                    value={editingProj.description || ''}
                    onChange={(e) =>
                      setEditingProj({ ...editingProj, description: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border theme-input text-sm"
                  />

                  {/* Project Featured Image Upload + Preview + URL */}
                  <div className="rounded-2xl border theme-border theme-surface-muted p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-bold theme-text-primary flex items-center gap-1.5">
                        <ImageIcon className="w-4 h-4 brand-text-accent" />
                        <span>
                          {t(
                            'প্রজেক্ট ফিচার্ড ইমেজ (আপলোড অথবা URL)',
                            'Project Featured Image (Upload or URL)',
                          )}
                        </span>
                      </p>
                      <div className="flex flex-wrap items-center gap-2">
                        <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl brand-btn-primary text-xs font-semibold">
                          <Upload className="w-3.5 h-3.5" />
                          <span>
                            {uploadingImageSlot === 'project_featured'
                              ? t('আপলোড হচ্ছে...', 'Uploading...')
                              : t('ছবি আপলোড করুন', 'Upload Image File')}
                          </span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/svg+xml"
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              e.target.value = '';
                              if (!file) return;
                              const url = await uploadDirectImage(
                                file,
                                'Portfolio',
                                'project_featured',
                                editingProj.title || file.name,
                              );
                              if (url) {
                                setEditingProj({ ...editingProj, featuredImage: url });
                              }
                            }}
                          />
                        </label>
                        <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl brand-btn-secondary text-xs font-semibold">
                          <Plus className="w-3.5 h-3.5" />
                          <span>
                            {uploadingImageSlot === 'project_gallery'
                              ? t('যোগ হচ্ছে...', 'Adding...')
                              : t('গ্যালারি ছবি আপলোড', 'Upload Gallery Photo')}
                          </span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/svg+xml"
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              e.target.value = '';
                              if (!file) return;
                              const url = await uploadDirectImage(
                                file,
                                'Portfolio',
                                'project_gallery',
                                `${editingProj.title || 'Project'} gallery image`,
                              );
                              if (url) {
                                setEditingProj({
                                  ...editingProj,
                                  gallery: [...(editingProj.gallery || []), url].slice(0, 8),
                                });
                              }
                            }}
                          />
                        </label>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-start">
                      <div className="md:col-span-3 aspect-[16/10] rounded-xl overflow-hidden border theme-border theme-surface-solid">
                        {editingProj.featuredImage ? (
                          <SafeImage
                            src={editingProj.featuredImage}
                            alt={editingProj.title || 'Project Preview'}
                            className="w-full h-full object-cover"
                            fallbackTitle="Project"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xs theme-text-muted">
                            {t('ছবির প্রিভিউ', 'Preview')}
                          </div>
                        )}
                      </div>
                      <div className="md:col-span-9 grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          placeholder={t('ফিচার্ড ছবির URL (/uploads/... বা https://...)', 'Featured Image URL (/uploads/... or https://...)')}
                          value={editingProj.featuredImage || ''}
                          onChange={(e) =>
                            setEditingProj({ ...editingProj, featuredImage: e.target.value })
                          }
                          className="sm:col-span-2 px-3.5 py-2 rounded-xl border theme-input text-xs"
                        />
                        <input
                          type="text"
                          placeholder={t('লাইভ প্রিভিউ URL', 'Live URL')}
                          value={editingProj.liveUrl || ''}
                          onChange={(e) => setEditingProj({ ...editingProj, liveUrl: e.target.value })}
                          className="px-3.5 py-2 rounded-xl border theme-input text-xs"
                        />
                        <input
                          type="text"
                          placeholder={t('সোর্স কোড URL', 'Source Code URL')}
                          value={editingProj.sourceUrl || ''}
                          onChange={(e) =>
                            setEditingProj({ ...editingProj, sourceUrl: e.target.value })
                          }
                          className="px-3.5 py-2 rounded-xl border theme-input text-xs"
                        />
                      </div>
                    </div>

                    {Array.isArray(editingProj.gallery) && editingProj.gallery.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {editingProj.gallery.map((imgUrl, gIdx) => (
                          <div
                            key={`${imgUrl}-${gIdx}`}
                            className="relative w-20 h-14 rounded-lg overflow-hidden border theme-border group"
                          >
                            <SafeImage
                              src={imgUrl}
                              alt={`Gallery ${gIdx + 1}`}
                              className="w-full h-full object-cover"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setEditingProj({
                                  ...editingProj,
                                  gallery: (editingProj.gallery || []).filter((_, i) => i !== gIdx),
                                })
                              }
                              aria-label={t('গ্যালারি ছবি সরান', 'Remove gallery image')}
                              className="absolute top-1 right-1 w-5 h-5 rounded-full bg-slate-950/80 text-white text-[10px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <input
                      type="text"
                      placeholder={t('প্রযুক্তিসমূহ (কমা দিয়ে আলাদা)', 'Technologies (comma separated)')}
                      value={techInput}
                      onChange={(e) => setTechInput(e.target.value)}
                      className="px-3.5 py-2 rounded-xl border theme-input text-sm"
                    />
                    <input
                      type="text"
                      placeholder={t('সম্পন্ন করার তারিখ (যেমন 2026-10)', 'Completion Date (e.g. 2026-10)')}
                      value={editingProj.completionDate || ''}
                      onChange={(e) =>
                        setEditingProj({ ...editingProj, completionDate: e.target.value })
                      }
                      className="px-3.5 py-2 rounded-xl border theme-input text-sm"
                    />
                    <input
                      type="text"
                      placeholder={t('প্রভাব মেট্রিক (যেমন +40% Conversion)', 'Impact Metric (e.g. +40% Conversion)')}
                      value={editingProj.impactMetric || ''}
                      onChange={(e) =>
                        setEditingProj({ ...editingProj, impactMetric: e.target.value })
                      }
                      className="px-3.5 py-2 rounded-xl border theme-input text-sm"
                    />
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <label className="inline-flex items-center gap-2 text-xs font-semibold theme-text-secondary">
                      <input
                        type="checkbox"
                        checked={Boolean(editingProj.featured)}
                        onChange={(e) =>
                          setEditingProj({ ...editingProj, featured: e.target.checked })
                        }
                        className="accent-[var(--brand-accent)]"
                      />
                      <span>{t('হোমপেজে ফিচার করুন', 'Feature on Homepage')}</span>
                    </label>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingProj(null)}
                        className="px-4 py-2 rounded-xl brand-btn-secondary text-xs font-semibold"
                      >
                        {t('বাতিল', 'Cancel')}
                      </button>
                      <button
                        type="submit"
                        disabled={busy}
                        className="px-5 py-2 rounded-xl brand-btn-primary text-xs font-semibold"
                      >
                        {t('প্রজেক্ট সংরক্ষণ করুন', 'Save Project')}
                      </button>
                    </div>
                  </div>
                </form>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {projects.map((p) => (
                  <div
                    key={p.id}
                    className="rounded-2xl border theme-border theme-surface-solid p-4 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-16 h-12 rounded-xl overflow-hidden theme-surface-muted shrink-0">
                        <SafeImage
                          src={p.featuredImage}
                          alt={p.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs brand-text-accent">
                          {p.category} {p.featured ? t('· ফিচার্ড', '· Featured') : ''}
                        </p>
                        <p className="font-semibold text-sm theme-text-primary truncate">
                          {p.title}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingProj(p);
                          setTechInput(p.technologies.join(', '));
                        }}
                        className="px-3 py-1.5 rounded-lg brand-btn-secondary text-xs font-semibold"
                      >
                        {t('সম্পাদনা', 'Edit')}
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            const token = await getAuthHeaderToken();
                            await deleteProjectById(p.id, token);
                            await onDataRefresh();
                            notify(t('প্রজেক্ট মুছে ফেলা হয়েছে।', 'Project removed.'), 'success');
                          } catch (err) {
                            notify(
                              err instanceof Error
                                ? err.message
                                : t('প্রজেক্ট মুছে ফেলা যায়নি।', 'Failed to delete project.'),
                              'error',
                            );
                          }
                        }}
                        aria-label={t('প্রজেক্ট মুছুন', 'Delete project')}
                        className="p-2 theme-text-muted hover:text-rose-500"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4. BLOG & COMMENT MODERATION */}
          {module === 'blog' && (
            <div className="space-y-8">
              <div className="flex items-center justify-between">
                <h1 className="font-display text-2xl font-bold theme-text-primary">
                  {t('ব্লগ আর্টিকেল ও SEO অপটিমাইজার', 'Blog Articles & SEO Optimizer')}
                </h1>
                <button
                  type="button"
                  onClick={() => {
                    setBlogCustomTopic(false);
                    setEditingPost({
                      title: '',
                      titleBn: '',
                      slug: '',
                      excerpt: '',
                      excerptBn: '',
                      content: '## Introduction\n\nWrite your article content here...',
                      contentBn: '',
                      category: 'IT News',
                      categoryBn: 'আইটি নিউজ',
                      postType: 'news',
                      status: 'draft',
                      authorName: mainConfig.siteTitle,
                      featuredImage: mediaAssets[0]?.url || '',
                      featuredImageLink: '',
                    });
                    setTagsInput('IT News, Technology');
                    setKeywordsInput('it news, technology update');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl brand-btn-primary text-xs font-semibold"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{t('নতুন আর্টিকেল', 'New Article')}</span>
                </button>
              </div>

              {editingPost && (
                <form
                  onSubmit={handleSavePost}
                  className="rounded-2xl border border-[var(--brand-accent)] theme-surface-solid p-6 space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <input
                      type="text"
                      required
                      placeholder={t('ইংরেজি শিরোনাম (মূল)', 'Article Title (English Primary)')}
                      value={editingPost.title || ''}
                      onChange={(e) => setEditingPost({ ...editingPost, title: e.target.value })}
                      className="sm:col-span-2 px-3.5 py-2 rounded-xl border theme-input text-sm"
                    />
                    <select
                      value={editingPost.status || 'draft'}
                      onChange={(e) =>
                        setEditingPost({
                          ...editingPost,
                          status: e.target.value as 'draft' | 'scheduled' | 'published',
                        })
                      }
                      className="px-3.5 py-2 rounded-xl border theme-input text-sm"
                    >
                      <option value="draft">{t('খসড়া (Draft)', 'Draft')}</option>
                      <option value="scheduled">{t('নির্ধারিত (Scheduled)', 'Scheduled')}</option>
                      <option value="published">{t('প্রকাশিত (Published)', 'Published')}</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      type="text"
                      placeholder={t('বাংলা শিরোনাম (ঐচ্ছিক)', 'Bengali Article Title (Optional)')}
                      value={editingPost.titleBn || ''}
                      onChange={(e) => setEditingPost({ ...editingPost, titleBn: e.target.value })}
                      className="px-3.5 py-2 rounded-xl border theme-input text-sm"
                    />
                    <input
                      type="text"
                      placeholder={t('বাংলা ক্যাটাগরি (ঐচ্ছিক)', 'Bengali Category Label (Optional)')}
                      value={editingPost.categoryBn || ''}
                      onChange={(e) =>
                        setEditingPost({ ...editingPost, categoryBn: e.target.value })
                      }
                      className="px-3.5 py-2 rounded-xl border theme-input text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                    <select
                      value={editingPost.postType || 'article'}
                      onChange={(e) =>
                        setEditingPost({
                          ...editingPost,
                          postType: e.target.value as BlogPostType,
                        })
                      }
                      aria-label={t('ব্লগের ধরন', 'Blog Type')}
                      className="px-3.5 py-2 rounded-xl border theme-input text-sm font-semibold"
                    >
                      <option value="news">{t('আইটি নিউজ (IT News)', 'IT News')}</option>
                      <option value="article">{t('আর্টিকেল (Article)', 'Article')}</option>
                      <option value="guide">{t('টেকনিক্যাল গাইড (Guide)', 'Technical Guide')}</option>
                      <option value="islamic">{t('ইসলামিক ও বিজ্ঞান (Islamic)', 'Quran & Science / Islamic')}</option>
                    </select>
                    <input
                      type="text"
                      placeholder={t('কাস্টম URL স্লাগ (যেমন my-article)', 'Custom URL Slug (e.g. my-article)')}
                      value={editingPost.slug || ''}
                      onChange={(e) => setEditingPost({ ...editingPost, slug: e.target.value })}
                      className="px-3.5 py-2 rounded-xl border theme-input text-sm"
                    />
                    <select
                      aria-label={t('জার্নালের বিষয় নির্বাচন করুন', 'Select Journal Topic')}
                      value={
                        blogCustomTopic
                          ? '__custom__'
                          : JOURNAL_TOPICS.some((jt) => jt.categoryEn === editingPost.category) ||
                              posts.some((p) => p.category === editingPost.category)
                            ? editingPost.category || 'IT News'
                            : '__custom__'
                      }
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val === '__custom__') {
                          setBlogCustomTopic(true);
                          return;
                        }
                        setBlogCustomTopic(false);
                        const preset = JOURNAL_TOPICS.find((jt) => jt.categoryEn === val);
                        const existingPost = posts.find((p) => p.category === val);
                        setEditingPost({
                          ...editingPost,
                          category: val,
                          categoryEn: val,
                          categoryBn:
                            preset?.categoryBn ||
                            existingPost?.categoryBn ||
                            editingPost.categoryBn ||
                            '',
                          ...(preset ? { postType: preset.postType } : {}),
                        });
                      }}
                      className="px-3.5 py-2 rounded-xl border theme-input text-sm font-semibold"
                    >
                      <optgroup label={t('জার্নালের বিষয়সমূহ', 'Journal Topics')}>
                        {Array.from(
                          new Map<string, { en: string; bn: string }>([
                            ...JOURNAL_TOPICS.map((jt) => [
                              jt.categoryEn,
                              { en: jt.categoryEn, bn: jt.categoryBn },
                            ] as const),
                            ...posts
                              .filter((p) => p.category)
                              .map((p) => [
                                p.category,
                                { en: p.categoryEn || p.category, bn: p.categoryBn || '' },
                              ] as const),
                          ]).values(),
                        ).map((topic) => (
                          <option key={topic.en} value={topic.en}>
                            {topic.bn ? `${topic.en} — ${topic.bn}` : topic.en}
                          </option>
                        ))}
                      </optgroup>
                      <option value="__custom__">
                        {t('+ নতুন কাস্টম বিষয় লিখুন', '+ Custom Topic...')}
                      </option>
                    </select>
                    <input
                      type="text"
                      placeholder={
                        editingPost.status === 'scheduled'
                          ? t('নির্ধারিত তারিখ (YYYY-MM-DD)', 'Schedule Date (YYYY-MM-DD)')
                          : t('প্রকাশের তারিখ (YYYY-MM-DD)', 'Published Date (YYYY-MM-DD)')
                      }
                      value={
                        editingPost.status === 'scheduled'
                          ? editingPost.scheduledFor || ''
                          : editingPost.publishedAt || ''
                      }
                      onChange={(e) =>
                        setEditingPost(
                          editingPost.status === 'scheduled'
                            ? { ...editingPost, scheduledFor: e.target.value }
                            : { ...editingPost, publishedAt: e.target.value },
                        )
                      }
                      className="px-3.5 py-2 rounded-xl border theme-input text-sm"
                    />
                  </div>
                  {(blogCustomTopic ||
                    (!JOURNAL_TOPICS.some((jt) => jt.categoryEn === editingPost.category) &&
                      !posts.some((p) => p.category === editingPost.category))) && (
                    <input
                      type="text"
                      placeholder={t('নতুন কাস্টম ক্যাটাগরির নাম লিখুন (ইংরেজিতে)', 'Enter custom Journal topic name (English)')}
                      value={editingPost.category || ''}
                      onChange={(e) =>
                        setEditingPost({
                          ...editingPost,
                          category: e.target.value,
                          categoryEn: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2 rounded-xl border theme-input text-sm"
                    />
                  )}

                  {/* Featured Image Upload + URL + Click-through Hyperlink */}
                  <div className="rounded-2xl border theme-border theme-surface-muted p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-bold theme-text-primary flex items-center gap-1.5">
                        <ImageIcon className="w-4 h-4 brand-text-accent" />
                        <span>
                          {t(
                            'ফিচার্ড ইমেজ (আপলোড অথবা URL) এবং ইমেজ হাইপারলিংক',
                            'Featured Image (Upload or URL) & Click-Through Hyperlink',
                          )}
                        </span>
                      </p>
                      <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl brand-btn-primary text-xs font-semibold">
                        <Upload className="w-3.5 h-3.5" />
                        <span>
                          {uploadingImageSlot === 'blog_featured'
                            ? t('আপলোড হচ্ছে...', 'Uploading...')
                            : t('ছবি আপলোড করুন', 'Upload Image File')}
                        </span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/svg+xml"
                          className="hidden"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            e.target.value = '';
                            if (!file) return;
                            const url = await uploadDirectImage(
                              file,
                              'Blog',
                              'blog_featured',
                              editingPost.imageAlt || editingPost.title,
                            );
                            if (url) {
                              setEditingPost({ ...editingPost, featuredImage: url });
                            }
                          }}
                        />
                      </label>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-start">
                      <div className="md:col-span-3 aspect-[16/10] rounded-xl overflow-hidden border theme-border theme-surface-solid">
                        {editingPost.featuredImage ? (
                          <SafeImage
                            src={editingPost.featuredImage}
                            alt={editingPost.imageAlt || 'Preview'}
                            className="w-full h-full object-cover"
                            fallbackTitle="Image"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xs theme-text-muted">
                            {t('ছবির প্রিভিউ', 'Preview')}
                          </div>
                        )}
                      </div>
                      <div className="md:col-span-9 grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          placeholder={t('ফিচার্ড ইমেজ URL (https://... বা /uploads/...)', 'Featured Image URL (https://... or /uploads/...)')}
                          value={editingPost.featuredImage || ''}
                          onChange={(e) =>
                            setEditingPost({ ...editingPost, featuredImage: e.target.value })
                          }
                          className="px-3.5 py-2 rounded-xl border theme-input text-xs"
                        />
                        <input
                          type="text"
                          placeholder={t('ইমেজ হাইপারলিংক URL (ক্লিক করলে যেখানে যাবে)', 'Image Hyperlink URL (Optional click link)')}
                          value={editingPost.featuredImageLink || ''}
                          onChange={(e) =>
                            setEditingPost({ ...editingPost, featuredImageLink: e.target.value })
                          }
                          className="px-3.5 py-2 rounded-xl border theme-input text-xs"
                        />
                        <input
                          type="text"
                          placeholder={t('SEO ছবির ALT টেক্সট', 'Image ALT text for SEO')}
                          value={editingPost.imageAlt || ''}
                          onChange={(e) =>
                            setEditingPost({ ...editingPost, imageAlt: e.target.value })
                          }
                          className="sm:col-span-2 px-3.5 py-2 rounded-xl border theme-input text-xs"
                        />
                      </div>
                    </div>
                  </div>

                  <textarea
                    rows={2}
                    required
                    placeholder={t('ইংরেজি সারসংক্ষেপ (১২০-১৬০ অক্ষর)', 'Article Excerpt in English (120-160 chars ideal)')}
                    value={editingPost.excerpt || ''}
                    onChange={(e) => setEditingPost({ ...editingPost, excerpt: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border theme-input text-sm"
                  />

                  <textarea
                    rows={2}
                    placeholder={t('বাংলা সারসংক্ষেপ (ঐচ্ছিক)', 'Bengali Excerpt (Optional)')}
                    value={editingPost.excerptBn || ''}
                    onChange={(e) => setEditingPost({ ...editingPost, excerptBn: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border theme-input text-sm"
                  />

                  {/* Inline Formatting + Image Hyperlink Inserter for Every Blog Type */}
                  <div className="rounded-2xl border theme-border theme-surface-muted p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-bold theme-text-primary flex items-center gap-1.5">
                        <Link2 className="w-4 h-4 brand-text-accent" />
                        <span>
                          {t(
                            'আর্টিকেলের ভিতরে ইমেজ ও হাইপারলিংক যোগ করুন',
                            'Insert Image or Linked Image Inside Article Body',
                          )}
                        </span>
                      </p>
                      <div className="flex items-center gap-1.5 text-xs">
                        <button
                          type="button"
                          onClick={() => setInlineImgTarget('en')}
                          className={`px-2.5 py-1 rounded-lg font-semibold ${
                            inlineImgTarget === 'en' ? 'brand-btn-primary' : 'brand-btn-secondary'
                          }`}
                        >
                          EN Body
                        </button>
                        <button
                          type="button"
                          onClick={() => setInlineImgTarget('bn')}
                          className={`px-2.5 py-1 rounded-lg font-semibold ${
                            inlineImgTarget === 'bn' ? 'brand-btn-primary' : 'brand-btn-secondary'
                          }`}
                        >
                          BN Body
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <input
                        type="text"
                        value={inlineImgUrl}
                        onChange={(e) => setInlineImgUrl(e.target.value)}
                        placeholder={t('ইমেজ URL অথবা আপলোড করুন', 'Image URL or upload file')}
                        className="px-3 py-1.5 rounded-lg border theme-input text-xs"
                      />
                      <input
                        type="text"
                        value={inlineImgLink}
                        onChange={(e) => setInlineImgLink(e.target.value)}
                        placeholder={t('হাইপারলিংক URL (ঐচ্ছিক)', 'Click Hyperlink URL (optional)')}
                        className="px-3 py-1.5 rounded-lg border theme-input text-xs"
                      />
                      <input
                        type="text"
                        value={inlineImgAlt}
                        onChange={(e) => setInlineImgAlt(e.target.value)}
                        placeholder={t('ইমেজ ক্যাপশন / Alt', 'Alt text / Link label')}
                        className="px-3 py-1.5 rounded-lg border theme-input text-xs"
                      />
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg brand-btn-secondary text-xs font-semibold">
                        <Upload className="w-3.5 h-3.5" />
                        <span>
                          {uploadingImageSlot === 'blog_inline'
                            ? t('আপলোড...', 'Uploading...')
                            : t('ছবি আপলোড', 'Upload Image')}
                        </span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/svg+xml"
                          className="hidden"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            e.target.value = '';
                            if (!file) return;
                            const url = await uploadDirectImage(file, 'Blog', 'blog_inline', inlineImgAlt || file.name);
                            if (url) setInlineImgUrl(url);
                          }}
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          const img = inlineImgUrl.trim();
                          const link = inlineImgLink.trim();
                          const alt = inlineImgAlt.trim() || editingPost.title || 'Article Visual';
                          if (!img && !link) {
                            notify(t('কমপক্ষে একটি ইমেজ URL অথবা হাইপারলিংক দিন।', 'Enter an image URL or hyperlink URL first.'), 'error');
                            return;
                          }
                          const snippet =
                            img && link
                              ? `\n\n[![${alt}](${img})](${link})\n`
                              : img
                                ? `\n\n![${alt}](${img})\n`
                                : `[${alt}](${link})`;
                          if (inlineImgTarget === 'bn') {
                            setEditingPost({
                              ...editingPost,
                              contentBn: `${editingPost.contentBn || ''}${snippet}`,
                            });
                          } else {
                            setEditingPost({
                              ...editingPost,
                              content: `${editingPost.content || ''}${snippet}`,
                            });
                          }
                          setInlineImgUrl('');
                          setInlineImgLink('');
                          setInlineImgAlt('');
                          notify(
                            img
                              ? t('আর্টিকেলে ইমেজ যুক্ত করা হয়েছে।', 'Image inserted into article body.')
                              : t('আর্টিকেলে হাইপারলিংক যুক্ত করা হয়েছে।', 'Hyperlink inserted into article body.'),
                            'success',
                          );
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg brand-btn-primary text-xs font-semibold"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>{t('আর্টিকেলে যোগ করুন', 'Insert Into Article')}</span>
                      </button>
                      {[
                        { label: t('+ শিরোনাম ২', '+ H2'), insert: '\n\n## Section Title\n' },
                        { label: t('+ উপ-শিরোনাম ৩', '+ H3'), insert: '\n\n### Subsection\n' },
                        { label: t('+ কোট', '+ Quote'), insert: '\n\n> Highlighted quote or reference.\n' },
                        { label: t('+ তালিকা', '+ List'), insert: '\n- Key takeaway\n- Second point\n' },
                      ].map((btn) => (
                        <button
                          key={btn.label}
                          type="button"
                          onClick={() =>
                            setEditingPost({
                              ...editingPost,
                              [inlineImgTarget === 'bn' ? 'contentBn' : 'content']: `${
                                (inlineImgTarget === 'bn' ? editingPost.contentBn : editingPost.content) || ''
                              }${btn.insert}`,
                            })
                          }
                          className="px-2.5 py-1 rounded-lg brand-btn-secondary text-xs font-medium"
                        >
                          {btn.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <textarea
                    rows={8}
                    required
                    placeholder={t('মূল ইংরেজি আর্টিকেল (Markdown, ইমেজ ও লিংক সমর্থিত)', 'English article body content (Markdown headings, images & hyperlinks supported)')}
                    value={editingPost.content || ''}
                    onChange={(e) => setEditingPost({ ...editingPost, content: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border theme-input text-sm font-mono-tabular"
                  />

                  <textarea
                    rows={6}
                    placeholder={t('বাংলা আর্টিকেল (ঐচ্ছিক — বাংলা ভাষা নির্বাচনের সময় প্রদর্শিত হবে)', 'Bengali article body content (Optional — displayed when Bengali language is active)')}
                    value={editingPost.contentBn || ''}
                    onChange={(e) => setEditingPost({ ...editingPost, contentBn: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border theme-input text-sm font-mono-tabular"
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      type="text"
                      placeholder={t('ট্যাগসমূহ (কমা দিয়ে আলাদা)', 'Tags (comma separated)')}
                      value={tagsInput}
                      onChange={(e) => setTagsInput(e.target.value)}
                      className="px-3.5 py-2 rounded-xl border theme-input text-sm"
                    />
                    <input
                      type="text"
                      placeholder={t('SEO কীওয়ার্ড (কমা দিয়ে আলাদা)', 'Target SEO Keywords (comma separated)')}
                      value={keywordsInput}
                      onChange={(e) => setKeywordsInput(e.target.value)}
                      className="px-3.5 py-2 rounded-xl border theme-input text-sm"
                    />
                    <input
                      type="text"
                      placeholder={t('SEO মেটা শিরোনাম (৩০-৬০ অক্ষর)', 'SEO Meta Title (30-60 chars)')}
                      value={editingPost.seoTitle || ''}
                      onChange={(e) =>
                        setEditingPost({ ...editingPost, seoTitle: e.target.value })
                      }
                      className="px-3.5 py-2 rounded-xl border theme-input text-sm"
                    />
                    <input
                      type="text"
                      placeholder={t('SEO মেটা বিবরণ (১২০-১৬০ অক্ষর)', 'SEO Meta Description (120-160 chars)')}
                      value={editingPost.seoDescription || ''}
                      onChange={(e) =>
                        setEditingPost({ ...editingPost, seoDescription: e.target.value })
                      }
                      className="px-3.5 py-2 rounded-xl border theme-input text-sm"
                    />
                  </div>

                  {/* Live SEO Diagnostic Panel */}
                  {seoAnalysis && (
                    <div className="rounded-xl border theme-border theme-surface-muted p-4 text-xs space-y-1.5">
                      <p className="font-semibold theme-text-primary">
                        {t('লাইভ SEO ও কনটেন্ট বিশ্লেষণ', 'Live SEO & Content Diagnostics')}
                      </p>
                      <p className="theme-text-secondary font-mono-tabular">
                        {t('শব্দ:', 'Words:')} {seoAnalysis.wordCount} · {t('শিরোনাম:', 'Title Length:')}{' '}
                        {seoAnalysis.titleLen}/60 · {t('মেটা বিবরণ:', 'Meta Desc:')}{' '}
                        {seoAnalysis.descLen}/160
                        {seoAnalysis.primaryKw
                          ? ` · ${t('মূল কীওয়ার্ড', 'Primary Keyword')} "${seoAnalysis.primaryKw}" ${t('ঘনত্ব', 'Density')}: ${seoAnalysis.density}% (${seoAnalysis.occurrences})`
                          : ''}
                      </p>
                    </div>
                  )}

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingPost(null)}
                      className="px-4 py-2 rounded-xl brand-btn-secondary text-xs font-semibold"
                    >
                      {t('বাতিল', 'Cancel')}
                    </button>
                    <button
                      type="submit"
                      disabled={busy}
                      className="px-5 py-2 rounded-xl brand-btn-primary text-xs font-semibold"
                    >
                      {t('আর্টিকেল সংরক্ষণ করুন', 'Save Article')}
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-3">
                {posts.map((post) => (
                  <div
                    key={post.id}
                    className="rounded-xl border theme-border theme-surface-solid p-4 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="text-xs brand-text-accent">
                        {(post.postType || 'article').toUpperCase()} · {post.status.toUpperCase()} ·{' '}
                        {lang === 'bn' ? post.categoryBn || post.category : post.categoryEn || post.category}{' '}
                        · {post.readingTimeMinutes} {t('মিনিট', 'min')}
                      </p>
                      <p className="font-semibold text-sm theme-text-primary truncate">
                        {lang === 'bn' ? post.titleBn || post.title : post.titleEn || post.title}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setBlogCustomTopic(false);
                          setEditingPost(post);
                          setTagsInput(post.tags.join(', '));
                          setKeywordsInput(post.keywords.join(', '));
                        }}
                        className="px-3 py-1.5 rounded-lg brand-btn-secondary text-xs font-semibold"
                      >
                        {t('সম্পাদনা', 'Edit')}
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            const token = await getAuthHeaderToken();
                            await deleteBlogPostById(post.id, token);
                            await onDataRefresh();
                            notify(t('আর্টিকেল মুছে ফেলা হয়েছে।', 'Article deleted.'), 'success');
                          } catch (err) {
                            notify(
                              err instanceof Error
                                ? err.message
                                : t('আর্টিকেল মুছে ফেলা যায়নি।', 'Failed to delete article.'),
                              'error',
                            );
                          }
                        }}
                        aria-label={t('আর্টিকেল মুছুন', 'Delete post')}
                        className="p-2 theme-text-muted hover:text-rose-500"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Comment Moderation */}
              <div className="rounded-2xl border theme-border theme-surface-solid p-6 space-y-4">
                <h2 className="font-display text-base font-bold theme-text-primary">
                  {t('মন্তব্য মডারেশন', 'Comment Moderation')} ({comments.length})
                </h2>
                {comments.length === 0 ? (
                  <p className="text-xs theme-text-muted">
                    {t('পর্যালোচনার জন্য এখনো কোনো পাঠকের মন্তব্য নেই।', 'No reader comments awaiting review.')}
                  </p>
                ) : (
                  <div className="space-y-3">
                    {comments.map((c) => (
                      <div
                        key={c.id}
                        className="rounded-xl border theme-border theme-surface-muted p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-1">
                          <p className="text-xs theme-text-muted">
                            <span className="font-semibold theme-text-primary">
                              {c.authorName}
                            </span>{' '}
                            · {c.postSlug} · {t('অবস্থা:', 'Status:')} {c.status}
                          </p>
                          <p className="text-sm theme-text-secondary">{c.content}</p>
                        </div>
                        <div className="flex gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                const token = await getAuthHeaderToken();
                                await moderateBlogComment(c.id, 'approved', token);
                                await loadAdminExtras();
                                notify(t('মন্তব্য অনুমোদিত হয়েছে।', 'Comment approved.'), 'success');
                              } catch (err) {
                                notify(
                                  err instanceof Error
                                    ? err.message
                                    : t('মন্তব্য অনুমোদন করা যায়নি।', 'Unable to moderate comment.'),
                                  'error',
                                );
                              }
                            }}
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold"
                          >
                            {t('অনুমোদন', 'Approve')}
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                const token = await getAuthHeaderToken();
                                await moderateBlogComment(c.id, 'rejected', token);
                                await loadAdminExtras();
                                notify(t('মন্তব্য বাতিল করা হয়েছে।', 'Comment rejected.'), 'success');
                              } catch (err) {
                                notify(
                                  err instanceof Error
                                    ? err.message
                                    : t('মন্তব্য পরিবর্তন করা যায়নি।', 'Unable to moderate comment.'),
                                  'error',
                                );
                              }
                            }}
                            className="px-3 py-1.5 rounded-lg brand-btn-secondary text-xs"
                          >
                            {t('প্রত্যাখ্যান', 'Reject')}
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                const token = await getAuthHeaderToken();
                                await deleteBlogComment(c.id, token);
                                await loadAdminExtras();
                                notify(t('মন্তব্য মুছে ফেলা হয়েছে।', 'Comment deleted.'), 'success');
                              } catch (err) {
                                notify(
                                  err instanceof Error
                                    ? err.message
                                    : t('মন্তব্য মুছে ফেলা যায়নি।', 'Unable to delete comment.'),
                                  'error',
                                );
                              }
                            }}
                            aria-label={t('মন্তব্য মুছুন', 'Delete comment')}
                            className="p-1.5 theme-text-muted hover:text-rose-500"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 5. MEDIA LIBRARY */}
          {module === 'media' && (
            <div className="space-y-6">
              <h1 className="font-display text-2xl font-bold theme-text-primary">
                {t('মিডিয়া লাইব্রেরি', 'Media Library')}
              </h1>

              <div className="rounded-2xl border theme-border theme-surface-solid p-6 space-y-4">
                <h2 className="font-display text-base font-bold theme-text-primary">
                  {t('ছবি বা ডকুমেন্ট আপলোড করুন (সর্বোচ্চ ৪ মেগাবাইট)', 'Upload Image or Document (Max 4 MB)')}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
                  <input
                    type="text"
                    value={uploadFolder}
                    onChange={(e) => setUploadFolder(e.target.value)}
                    placeholder={t('ফোল্ডার (যেমন Portfolio)', 'Folder (e.g. Portfolio)')}
                    className="px-3.5 py-2 rounded-xl border theme-input text-sm"
                  />
                  <input
                    type="text"
                    value={uploadAlt}
                    onChange={(e) => setUploadAlt(e.target.value)}
                    placeholder={t('SEO ALT টেক্সট', 'SEO ALT Text')}
                    className="px-3.5 py-2 rounded-xl border theme-input text-sm"
                  />
                  <label className="cursor-pointer inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl brand-btn-primary text-xs font-semibold">
                    <Upload className="w-4 h-4" />
                    <span>{busy ? t('আপলোড হচ্ছে...', 'Uploading...') : t('আপলোডের জন্য ফাইল বাছাই করুন', 'Choose File to Upload')}</span>
                    <input
                      type="file"
                      accept="image/*,application/pdf"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {mediaAssets.map((asset) => (
                  <div
                    key={asset.id}
                    className="rounded-2xl border theme-border theme-surface-solid overflow-hidden"
                  >
                    <div className="aspect-[16/10] theme-surface-muted">
                      <SafeImage
                        src={asset.url}
                        alt={asset.altText || asset.name}
                        className="w-full h-full object-cover"
                        fallbackTitle={asset.name}
                      />
                    </div>
                    <div className="p-4 space-y-2">
                      <p className="text-xs brand-text-accent">{asset.folder}</p>
                      <p className="font-semibold text-sm theme-text-primary truncate">
                        {asset.name}
                      </p>
                      <div className="flex items-center justify-between pt-2">
                        <button
                          type="button"
                          onClick={async () => {
                            await navigator.clipboard.writeText(asset.url);
                            setCopiedUrl(asset.id);
                            window.setTimeout(() => setCopiedUrl(''), 1800);
                          }}
                          className="inline-flex items-center gap-1 text-xs font-semibold theme-text-secondary hover:opacity-80"
                        >
                          {copiedUrl === asset.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-500" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          <span>{copiedUrl === asset.id ? t('URL কপি হয়েছে', 'Copied URL') : t('URL কপি করুন', 'Copy URL')}</span>
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              const token = await getAuthHeaderToken();
                              await deleteMediaAsset(asset.id, token);
                              await onDataRefresh();
                              notify(t('মিডিয়া ফাইল মুছে ফেলা হয়েছে।', 'Media asset deleted.'), 'success');
                            } catch (err) {
                              notify(
                                err instanceof Error
                                  ? err.message
                                  : t('মিডিয়া ফাইল মুছে ফেলা যায়নি।', 'Failed to delete media asset.'),
                                'error',
                              );
                            }
                          }}
                          aria-label={t('মিডিয়া ফাইল মুছুন', 'Delete media asset')}
                          className="p-1.5 theme-text-muted hover:text-rose-500"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5B. VIDEOS (@anamztechzone) & CONNECTED E-COMMERCE STORE */}
          {module === 'videos_store' && (
            <div className="space-y-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="font-display text-2xl font-bold theme-text-primary">
                    {t('ইউটিউব ভিডিও ও ই-কমার্স ক্যাটালগ', 'YouTube Videos & E-Commerce Catalog')}
                  </h1>
                  <p className="text-xs theme-text-muted">
                    {t(
                      '@anamztechzone ভিডিও, সংযুক্ত স্টোর প্ল্যাটফর্ম এবং পণ্যের তালিকা পরিচালনা করুন।',
                      'Manage @anamztechzone videos, connected e-commerce platforms, and listed products.',
                    )}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleSaveVideosAndStore}
                  disabled={busy}
                  className="px-5 py-2.5 rounded-xl brand-btn-primary text-xs font-semibold"
                >
                  {t('ভিডিও ও স্টোর সংরক্ষণ করুন', 'Save Videos & Store')}
                </button>
              </div>

              {/* YouTube Channel Settings */}
              <div className="rounded-2xl border theme-border theme-surface-solid p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <Youtube className="w-5 h-5 brand-text-accent" />
                      <h2 className="font-display text-lg font-bold theme-text-primary">
                        {t('ইউটিউব চ্যানেল ও ভিডিও মেনু', 'YouTube Channel & Video Menu')}
                      </h2>
                    </div>
                    <p className="text-[11px] theme-text-muted mt-0.5">
                      {t(
                        'প্রতি ১০ মিনিট পর পর YouTube থেকে স্বয়ংক্রিয়ভাবে সিংক হয় এবং SEO র‍্যাংকিংয়ের জন্য শিরোনাম পরিষ্কার করা হয়।',
                        'Auto-syncs from YouTube every 10 minutes with SEO-optimized video titles.',
                      )}
                      {videosDraft.lastSyncedAt
                        ? ` · ${t('সর্বশেষ:', 'Last synced:')} ${new Date(videosDraft.lastSyncedAt).toLocaleString()}`
                        : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleSyncYoutubeFromChannel}
                      disabled={syncingYoutube}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl brand-btn-secondary text-xs font-semibold"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${syncingYoutube ? 'animate-spin' : ''}`} />
                      <span>
                        {syncingYoutube
                          ? t('চ্যানেল সিংক হচ্ছে...', 'Syncing Channel...')
                          : t('চ্যানেল তথ্য ও ভিডিও সিংক করুন', 'Sync Channel Info & Videos')}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setVideosDraft({
                          ...videosDraft,
                          videos: [
                            {
                              id: `vid-${Date.now()}`,
                              title: `New ${videosDraft.channelHandle || '@anamztechzone'} Tutorial`,
                              youtubeUrl: videosDraft.channelUrl || 'https://www.youtube.com/@anamztechzone',
                              videoId: 'dQw4w9WgXcQ',
                              category: 'Tech Tutorial',
                              description: 'Step-by-step walkthrough and guide.',
                              publishedAt: new Date().toISOString().slice(0, 10),
                              duration: '12:00',
                              thumbnailUrl: '',
                              featured: false,
                            },
                            ...videosDraft.videos,
                          ],
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl brand-btn-primary text-xs font-semibold"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{t('ভিডিও যোগ করুন', 'Add Video')}</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="text"
                    value={videosDraft.channelHandle}
                    onChange={(e) => setVideosDraft({ ...videosDraft, channelHandle: e.target.value })}
                    placeholder={t('চ্যানেল হ্যান্ডেল (যেমন @anamztechzone)', 'Channel Handle (e.g. @anamztechzone)')}
                    className="px-3.5 py-2 rounded-xl border theme-input text-sm"
                  />
                  <input
                    type="url"
                    value={videosDraft.channelUrl}
                    onChange={(e) => {
                      const nextUrl = e.target.value;
                      const handleInUrl = nextUrl.match(/youtube\.com\/(@[a-zA-Z0-9._-]+)/)?.[1];
                      setVideosDraft({
                        ...videosDraft,
                        channelUrl: nextUrl,
                        ...(handleInUrl ? { channelHandle: handleInUrl } : {}),
                      });
                    }}
                    placeholder={t(
                      'ইউটিউব চ্যানেল লিংক (https://www.youtube.com/@...)',
                      'YouTube Channel Link (https://www.youtube.com/@...)',
                    )}
                    className="px-3.5 py-2 rounded-xl border theme-input text-sm"
                  />
                  <input
                    type="text"
                    value={videosDraft.sectionTitle}
                    onChange={(e) => setVideosDraft({ ...videosDraft, sectionTitle: e.target.value })}
                    placeholder={t('ভিডিও সেকশন শিরোনাম', 'Videos Section Title')}
                    className="px-3.5 py-2 rounded-xl border theme-input text-sm"
                  />
                  <input
                    type="text"
                    value={videosDraft.sectionSubtitle}
                    onChange={(e) => setVideosDraft({ ...videosDraft, sectionSubtitle: e.target.value })}
                    placeholder={t('ভিডিও সেকশন উপ-শিরোনাম', 'Videos Section Subtitle')}
                    className="px-3.5 py-2 rounded-xl border theme-input text-sm"
                  />
                </div>

                <div className="space-y-4">
                  {videosDraft.videos.map((vid, idx) => (
                    <div
                      key={vid.id}
                      className="rounded-xl border theme-border theme-surface-muted p-4 space-y-3"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                        <input
                          type="text"
                          value={vid.title}
                          onChange={(e) => {
                            const next = [...videosDraft.videos];
                            next[idx] = { ...vid, title: e.target.value };
                            setVideosDraft({ ...videosDraft, videos: next });
                          }}
                          placeholder={t('ভিডিও শিরোনাম', 'Video Title')}
                          className="md:col-span-2 px-3 py-2 rounded-lg border theme-input text-xs font-semibold"
                        />
                        <input
                          type="text"
                          value={vid.category}
                          onChange={(e) => {
                            const next = [...videosDraft.videos];
                            next[idx] = { ...vid, category: e.target.value };
                            setVideosDraft({ ...videosDraft, videos: next });
                          }}
                          placeholder={t('ক্যাটাগরি', 'Category')}
                          className="px-3 py-2 rounded-lg border theme-input text-xs"
                        />
                        <div className="flex items-center justify-between gap-2">
                          <input
                            type="text"
                            value={vid.duration}
                            onChange={(e) => {
                              const next = [...videosDraft.videos];
                              next[idx] = { ...vid, duration: e.target.value };
                              setVideosDraft({ ...videosDraft, videos: next });
                            }}
                            placeholder="14:20"
                            className="w-24 px-3 py-2 rounded-lg border theme-input text-xs font-mono-tabular"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setVideosDraft({
                                ...videosDraft,
                                videos: videosDraft.videos.filter((_, i) => i !== idx),
                              })
                            }
                            aria-label={t('ভিডিও সরান', 'Remove video')}
                            className="p-2 theme-text-muted hover:text-rose-500"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <input
                          type="url"
                          value={vid.youtubeUrl}
                          onChange={(e) => {
                            const url = e.target.value;
                            const extracted = extractYouTubeId(url);
                            const next = [...videosDraft.videos];
                            next[idx] = {
                              ...vid,
                              youtubeUrl: url,
                              videoId: extracted || vid.videoId,
                            };
                            setVideosDraft({ ...videosDraft, videos: next });
                          }}
                          placeholder={t(
                            'ইউটিউব ভিডিও URL (https://youtube.com/watch?v=...)',
                            'YouTube Video URL (https://youtube.com/watch?v=...)',
                          )}
                          className="md:col-span-2 px-3 py-2 rounded-lg border theme-input text-xs"
                        />
                        <input
                          type="text"
                          value={vid.videoId}
                          onChange={(e) => {
                            const next = [...videosDraft.videos];
                            next[idx] = { ...vid, videoId: e.target.value };
                            setVideosDraft({ ...videosDraft, videos: next });
                          }}
                          placeholder={t('১১-অক্ষরের ভিডিও ID', '11-char Video ID')}
                          className="px-3 py-2 rounded-lg border theme-input text-xs font-mono-tabular"
                        />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <input
                          type="text"
                          value={vid.description}
                          onChange={(e) => {
                            const next = [...videosDraft.videos];
                            next[idx] = { ...vid, description: e.target.value };
                            setVideosDraft({ ...videosDraft, videos: next });
                          }}
                          placeholder={t('সংক্ষিপ্ত ভিডিও বিবরণ', 'Short video description')}
                          className="md:col-span-2 px-3 py-2 rounded-lg border theme-input text-xs"
                        />
                        <input
                          type="text"
                          value={vid.thumbnailUrl}
                          onChange={(e) => {
                            const next = [...videosDraft.videos];
                            next[idx] = { ...vid, thumbnailUrl: e.target.value };
                            setVideosDraft({ ...videosDraft, videos: next });
                          }}
                          placeholder={t('ঐচ্ছিক থাম্বনেইল URL', 'Optional Thumbnail URL')}
                          className="px-3 py-2 rounded-lg border theme-input text-xs"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Connected E-Commerce Platforms */}
              <div className="rounded-2xl border theme-border theme-surface-solid p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <ShoppingBag className="w-5 h-5 brand-text-accent" />
                    <h2 className="font-display text-lg font-bold theme-text-primary">
                      {t('সংযুক্ত ই-কমার্স প্ল্যাটফর্মসমূহ', 'Connected E-Commerce Platforms')}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const nextPlatform: EcommercePlatform = {
                        id: `plat-${Date.now()}`,
                        name: 'New E-Commerce Platform',
                        handle: 'Official Partner Store',
                        tagline: 'Verified multi-platform product storefront.',
                        storeUrl: 'https://',
                        region: 'Global',
                        verified: true,
                      };
                      setEcommerceDraft({
                        ...ecommerceDraft,
                        platforms: [...ecommerceDraft.platforms, nextPlatform],
                      });
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl brand-btn-primary text-xs font-semibold"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{t('প্ল্যাটফর্ম যোগ করুন', 'Add Platform')}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="text"
                    value={ecommerceDraft.sectionTitle}
                    onChange={(e) =>
                      setEcommerceDraft({ ...ecommerceDraft, sectionTitle: e.target.value })
                    }
                    placeholder={t('স্টোর সেকশন শিরোনাম', 'Store Section Title')}
                    className="px-3.5 py-2 rounded-xl border theme-input text-sm"
                  />
                  <input
                    type="text"
                    value={ecommerceDraft.sectionSubtitle}
                    onChange={(e) =>
                      setEcommerceDraft({ ...ecommerceDraft, sectionSubtitle: e.target.value })
                    }
                    placeholder={t('স্টোর সেকশন উপ-শিরোনাম', 'Store Section Subtitle')}
                    className="px-3.5 py-2 rounded-xl border theme-input text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {ecommerceDraft.platforms.map((plat, idx) => (
                    <div
                      key={plat.id}
                      className="rounded-xl border theme-border theme-surface-muted p-4 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <input
                          type="text"
                          value={plat.name}
                          onChange={(e) => {
                            const next = [...ecommerceDraft.platforms];
                            next[idx] = { ...plat, name: e.target.value };
                            setEcommerceDraft({ ...ecommerceDraft, platforms: next });
                          }}
                          placeholder={t('প্ল্যাটফর্মের নাম', 'Platform Name')}
                          className="flex-1 px-3 py-1.5 rounded-lg border theme-input text-xs font-semibold"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setEcommerceDraft({
                              ...ecommerceDraft,
                              platforms: ecommerceDraft.platforms.filter((_, i) => i !== idx),
                            })
                          }
                          aria-label={t('প্ল্যাটফর্ম সরান', 'Remove platform')}
                          className="p-1.5 theme-text-muted hover:text-rose-500"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={plat.handle}
                          onChange={(e) => {
                            const next = [...ecommerceDraft.platforms];
                            next[idx] = { ...plat, handle: e.target.value };
                            setEcommerceDraft({ ...ecommerceDraft, platforms: next });
                          }}
                          placeholder={t('স্টোর হ্যান্ডেল / শপ', 'Store Handle / Shop')}
                          className="px-3 py-1.5 rounded-lg border theme-input text-xs"
                        />
                        <input
                          type="text"
                          value={plat.region}
                          onChange={(e) => {
                            const next = [...ecommerceDraft.platforms];
                            next[idx] = { ...plat, region: e.target.value };
                            setEcommerceDraft({ ...ecommerceDraft, platforms: next });
                          }}
                          placeholder={t('অঞ্চল', 'Region')}
                          className="px-3 py-1.5 rounded-lg border theme-input text-xs"
                        />
                      </div>
                      <input
                        type="url"
                        value={plat.storeUrl}
                        onChange={(e) => {
                          const next = [...ecommerceDraft.platforms];
                          next[idx] = { ...plat, storeUrl: e.target.value };
                          setEcommerceDraft({ ...ecommerceDraft, platforms: next });
                        }}
                        placeholder={t('স্টোর URL (https://...)', 'Storefront URL (https://...)')}
                        className="w-full px-3 py-1.5 rounded-lg border theme-input text-xs"
                      />
                      <input
                        type="text"
                        value={plat.tagline}
                        onChange={(e) => {
                          const next = [...ecommerceDraft.platforms];
                          next[idx] = { ...plat, tagline: e.target.value };
                          setEcommerceDraft({ ...ecommerceDraft, platforms: next });
                        }}
                        placeholder={t('স্টোর বিবরণ', 'Store description')}
                        className="w-full px-3 py-1.5 rounded-lg border theme-input text-xs"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Separate Product List Shortcut Card */}
              <div className="rounded-2xl border theme-border theme-surface-solid p-5 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="w-10 h-10 rounded-xl brand-btn-primary flex items-center justify-center shrink-0">
                    <Package className="w-5 h-5" />
                  </span>
                  <div>
                    <h2 className="font-display text-base font-bold theme-text-primary">
                      {t('প্রোডাক্ট লিস্ট এখন আলাদা ট্যাবে', 'Product List Is Managed Separately')}
                    </h2>
                    <p className="text-xs theme-text-muted">
                      {t(
                        `বর্তমানে ${ecommerceDraft.products.length}টি প্রোডাক্ট তালিকাভুক্ত আছে। ডেমো প্রোডাক্ট যোগ ও ছবি আপলোড করতে প্রোডাক্ট লিস্ট ট্যাবে যান।`,
                        `${ecommerceDraft.products.length} products currently listed. Open Product List to manage table rows, upload images, or add demo products.`,
                      )}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setModule('products')}
                  className="px-4 py-2 rounded-xl brand-btn-primary text-xs font-semibold"
                >
                  {t('প্রোডাক্ট লিস্ট খুলুন', 'Open Product List')}
                </button>
              </div>
            </div>
          )}

          {/* 5C. SEPARATE PRODUCT LIST (TABLE/LIST VIEW + DEMO PRODUCTS + IMAGE UPLOAD) */}
          {module === 'products' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="font-display text-2xl font-bold theme-text-primary">
                    {t('প্রোডাক্ট লিস্ট ও ক্যাটালগ', 'Product List')} ({ecommerceDraft.products.length})
                  </h1>
                  <p className="text-xs theme-text-muted">
                    {t(
                      'স্টোর থেকে আলাদাভাবে সব প্রোডাক্ট লিস্ট আকারে দেখুন, ডেমো প্রোডাক্ট যোগ করুন এবং ছবি আপলোড করে সংরক্ষণ করুন।',
                      'Manage your products separately from connected storefronts in a clean list view, add demo products, and upload images.',
                    )}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleAddDemoProducts}
                    disabled={busy}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl brand-btn-secondary text-xs font-semibold"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{t('ডেমো প্রোডাক্ট যোগ করুন', 'Add Demo Products')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const nextProduct: ProductItem = {
                        id: `prod-${Date.now()}`,
                        title: 'New Product Item',
                        category: 'Tech Accessories',
                        platformName: ecommerceDraft.platforms[0]?.name || 'Shopify Direct Store',
                        price: 49,
                        currency: 'USD',
                        stockStatus: 'In Stock',
                        summary: 'Short product summary.',
                        description: 'Full specifications and warranty notes.',
                        imageUrl: '/assets/brand/nazmul-anam-mollah-smartphone-website-it-services.jpeg',
                        buyUrl: ecommerceDraft.platforms[0]?.storeUrl || 'https://',
                        featured: false,
                      };
                      setEcommerceDraft({
                        ...ecommerceDraft,
                        products: [nextProduct, ...ecommerceDraft.products],
                      });
                      setEditingProductId(nextProduct.id);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl brand-btn-secondary text-xs font-semibold"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{t('নতুন প্রোডাক্ট', 'Add Product')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleSaveProducts()}
                    disabled={busy}
                    className="px-5 py-2 rounded-xl brand-btn-primary text-xs font-semibold"
                  >
                    {t('প্রোডাক্ট সেভ করুন', 'Save Products')}
                  </button>
                </div>
              </div>

              {/* Active Product Inline Editor */}
              {editingProductId && (() => {
                const idx = ecommerceDraft.products.findIndex((p) => p.id === editingProductId);
                if (idx < 0) return null;
                const prod = ecommerceDraft.products[idx];
                const updateProd = (patch: Partial<ProductItem>) => {
                  const next = [...ecommerceDraft.products];
                  next[idx] = { ...prod, ...patch };
                  setEcommerceDraft({ ...ecommerceDraft, products: next });
                };
                return (
                  <div className="rounded-2xl border border-[var(--brand-accent)] theme-surface-solid p-6 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-display text-base font-bold theme-text-primary">
                        {t('প্রোডাক্ট সম্পাদনা করুন', 'Edit Product')}
                      </h2>
                      <button
                        type="button"
                        onClick={() => setEditingProductId(null)}
                        className="px-3 py-1.5 rounded-lg brand-btn-secondary text-xs font-semibold"
                      >
                        {t('সম্পাদনা বন্ধ করুন', 'Done Editing')}
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                      <input
                        type="text"
                        value={prod.title}
                        onChange={(e) => updateProd({ title: e.target.value })}
                        placeholder={t('পণ্যের নাম', 'Product Title')}
                        className="md:col-span-2 px-3.5 py-2 rounded-xl border theme-input text-xs font-semibold"
                      />
                      <input
                        type="text"
                        value={prod.category}
                        onChange={(e) => updateProd({ category: e.target.value })}
                        placeholder={t('ক্যাটাগরি', 'Category')}
                        className="px-3.5 py-2 rounded-xl border theme-input text-xs"
                      />
                      <input
                        type="text"
                        value={prod.platformName}
                        onChange={(e) => updateProd({ platformName: e.target.value })}
                        placeholder={t('স্টোর / প্ল্যাটফর্ম', 'Store / Platform')}
                        className="px-3.5 py-2 rounded-xl border theme-input text-xs"
                      />
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      <input
                        type="number"
                        min={0}
                        value={prod.price}
                        onChange={(e) => updateProd({ price: Number(e.target.value) || 0 })}
                        placeholder={t('মূল্য', 'Price')}
                        className="px-3.5 py-2 rounded-xl border theme-input text-xs font-mono-tabular"
                      />
                      <input
                        type="text"
                        value={prod.currency}
                        onChange={(e) => updateProd({ currency: e.target.value })}
                        placeholder={t('মুদ্রা (BDT / USD / ৳ / $)', 'Currency (BDT / USD)')}
                        className="px-3.5 py-2 rounded-xl border theme-input text-xs"
                      />
                      <select
                        value={prod.stockStatus}
                        onChange={(e) =>
                          updateProd({ stockStatus: e.target.value as ProductItem['stockStatus'] })
                        }
                        className="px-3.5 py-2 rounded-xl border theme-input text-xs"
                      >
                        <option value="In Stock">{t('স্টকে আছে', 'In Stock')}</option>
                        <option value="Limited Run">{t('সীমিত স্টক', 'Limited Run')}</option>
                        <option value="Pre-Order">{t('প্রি-অর্ডার', 'Pre-Order')}</option>
                      </select>
                      <input
                        type="url"
                        value={prod.buyUrl}
                        onChange={(e) => updateProd({ buyUrl: e.target.value })}
                        placeholder={t('কেনার / স্টোর লিংক', 'Buy / Store URL')}
                        className="px-3.5 py-2 rounded-xl border theme-input text-xs"
                      />
                    </div>

                    <div className="rounded-xl border theme-border theme-surface-muted p-4 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                      <div className="md:col-span-2 aspect-square rounded-lg overflow-hidden border theme-border theme-surface-solid">
                        {prod.imageUrl ? (
                          <SafeImage
                            src={prod.imageUrl}
                            alt={prod.title}
                            className="w-full h-full object-cover"
                            fallbackTitle={prod.title}
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[11px] theme-text-muted">
                            {t('ছবি নেই', 'No image')}
                          </div>
                        )}
                      </div>
                      <div className="md:col-span-10 space-y-2.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl brand-btn-primary text-xs font-semibold">
                            <Upload className="w-3.5 h-3.5" />
                            <span>
                              {uploadingImageSlot === `product_${prod.id}`
                                ? t('আপলোড হচ্ছে...', 'Uploading...')
                                : t('প্রোডাক্ট ছবি আপলোড', 'Upload Product Image')}
                            </span>
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp,image/svg+xml"
                              className="hidden"
                              onChange={async (e) => {
                                const file = e.target.files?.[0];
                                e.target.value = '';
                                if (!file) return;
                                const url = await uploadDirectImage(
                                  file,
                                  'Products',
                                  `product_${prod.id}`,
                                  prod.title || file.name,
                                );
                                if (url) updateProd({ imageUrl: url });
                              }}
                            />
                          </label>
                          <label className="inline-flex items-center gap-2 text-xs font-semibold theme-text-secondary ml-2">
                            <input
                              type="checkbox"
                              checked={Boolean(prod.featured)}
                              onChange={(e) => updateProd({ featured: e.target.checked })}
                              className="accent-[var(--brand-accent)]"
                            />
                            <span>{t('ফিচার্ড প্রোডাক্ট', 'Featured')}</span>
                          </label>
                        </div>
                        <input
                          type="text"
                          value={prod.imageUrl}
                          onChange={(e) => updateProd({ imageUrl: e.target.value })}
                          placeholder={t('পণ্যের ছবির URL', 'Product Image URL')}
                          className="w-full px-3.5 py-2 rounded-xl border theme-input text-xs"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <input
                        type="text"
                        value={prod.summary}
                        onChange={(e) => updateProd({ summary: e.target.value })}
                        placeholder={t('সংক্ষিপ্ত সারসংক্ষেপ', 'Short summary')}
                        className="px-3.5 py-2 rounded-xl border theme-input text-xs"
                      />
                      <input
                        type="text"
                        value={prod.description}
                        onChange={(e) => updateProd({ description: e.target.value })}
                        placeholder={t('বিস্তারিত বিবরণ ও ওয়ারেন্টি', 'Full description & warranty notes')}
                        className="px-3.5 py-2 rounded-xl border theme-input text-xs"
                      />
                    </div>
                  </div>
                );
              })()}

              {/* Product List Table */}
              <div className="rounded-2xl border theme-border theme-surface-solid overflow-hidden">
                {ecommerceDraft.products.length === 0 ? (
                  <div className="p-10 text-center space-y-3">
                    <p className="text-sm theme-text-muted">
                      {t('এখনো কোনো প্রোডাক্ট যোগ করা হয়নি।', 'No products listed yet.')}
                    </p>
                    <button
                      type="button"
                      onClick={handleAddDemoProducts}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl brand-btn-primary text-xs font-semibold"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{t('ডেমো প্রোডাক্ট যোগ করুন', 'Add Demo Products')}</span>
                    </button>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b theme-border theme-surface-muted text-[11px] font-bold uppercase tracking-wider theme-text-muted">
                          <th className="py-3.5 px-4">{t('প্রোডাক্ট', 'Product')}</th>
                          <th className="py-3.5 px-4">{t('প্ল্যাটফর্ম', 'Platform')}</th>
                          <th className="py-3.5 px-4">{t('মূল্য', 'Price')}</th>
                          <th className="py-3.5 px-4">{t('স্টক', 'Stock')}</th>
                          <th className="py-3.5 px-4 text-right">{t('অ্যাকশন', 'Actions')}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y theme-border text-sm">
                        {ecommerceDraft.products.map((prod) => (
                          <tr
                            key={prod.id}
                            className={`hover:theme-surface-muted transition-colors ${
                              editingProductId === prod.id ? 'theme-surface-muted' : ''
                            }`}
                          >
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-3 min-w-[220px]">
                                <div className="w-12 h-12 rounded-lg overflow-hidden border theme-border theme-surface-muted shrink-0">
                                  <SafeImage
                                    src={prod.imageUrl}
                                    alt={prod.title}
                                    className="w-full h-full object-cover"
                                    fallbackTitle={prod.title}
                                  />
                                </div>
                                <div className="min-w-0">
                                  <p className="font-semibold text-xs sm:text-sm theme-text-primary line-clamp-1">
                                    {prod.title}
                                  </p>
                                  <p className="text-[11px] theme-text-muted truncate">
                                    {prod.category}
                                    {prod.featured ? ` · ${t('ফিচার্ড', 'Featured')}` : ''}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 px-4 text-xs theme-text-secondary whitespace-nowrap">
                              {prod.platformName}
                            </td>
                            <td className="py-3 px-4 text-xs font-mono-tabular font-semibold theme-text-primary whitespace-nowrap">
                              {prod.currency} {prod.price}
                            </td>
                            <td className="py-3 px-4 text-xs whitespace-nowrap">
                              <span className="font-medium brand-text-accent">
                                {prod.stockStatus}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => setEditingProductId(prod.id)}
                                  className="px-3 py-1.5 rounded-lg brand-btn-secondary text-xs font-semibold"
                                >
                                  {t('এডিট', 'Edit')}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteProduct(prod.id)}
                                  aria-label={t('পণ্য সরান', 'Remove product')}
                                  className="p-1.5 theme-text-muted hover:text-rose-500"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 6. CONTACT MESSAGES */}
          {module === 'contacts' && (
            <div className="space-y-6">
              <h1 className="font-display text-2xl font-bold theme-text-primary">
                {t('যোগাযোগ বার্তাসমূহ', 'Contact Submissions')} ({messages.length})
              </h1>
              {messages.length === 0 ? (
                <div className="rounded-2xl border theme-border theme-surface-solid p-8 text-sm theme-text-muted">
                  {t('এখনো কোনো যোগাযোগ বার্তা আসেনি।', 'No contact inquiries received yet.')}
                </div>
              ) : (
                <div className="space-y-4">
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className="rounded-2xl border theme-border theme-surface-solid p-6 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="font-display text-base font-bold theme-text-primary">
                            {msg.subject}
                          </p>
                          <p className="text-xs theme-text-muted">
                            {msg.name} · {msg.email} · {t('অবস্থা:', 'Status:')} {msg.status}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                const token = await getAuthHeaderToken();
                                await updateContactMessageStatus(msg.id, 'read', token);
                                await loadAdminExtras();
                                notify(t('বার্তা পঠিত হিসেবে চিহ্নিত হয়েছে।', 'Marked as read.'), 'success');
                              } catch (err) {
                                notify(
                                  err instanceof Error
                                    ? err.message
                                    : t('বার্তা আপডেট করা যায়নি।', 'Unable to update message.'),
                                  'error',
                                );
                              }
                            }}
                            className="px-3 py-1.5 rounded-lg brand-btn-secondary text-xs font-semibold"
                          >
                            {t('পঠিত চিহ্নিত করুন', 'Mark Read')}
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                const token = await getAuthHeaderToken();
                                await updateContactMessageStatus(msg.id, 'replied', token);
                                await loadAdminExtras();
                                notify(t('বার্তা উত্তর দেওয়া হয়েছে হিসেবে চিহ্নিত হয়েছে।', 'Marked as replied.'), 'success');
                              } catch (err) {
                                notify(
                                  err instanceof Error
                                    ? err.message
                                    : t('বার্তা আপডেট করা যায়নি।', 'Unable to update message.'),
                                  'error',
                                );
                              }
                            }}
                            className="px-3 py-1.5 rounded-lg brand-btn-primary text-xs font-semibold"
                          >
                            {t('উত্তর দেওয়া হয়েছে', 'Mark Replied')}
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                const token = await getAuthHeaderToken();
                                await deleteContactMessage(msg.id, token);
                                await loadAdminExtras();
                                notify(t('বার্তা মুছে ফেলা হয়েছে।', 'Message deleted.'), 'success');
                              } catch (err) {
                                notify(
                                  err instanceof Error
                                    ? err.message
                                    : t('বার্তা মুছে ফেলা যায়নি।', 'Unable to delete message.'),
                                  'error',
                                );
                              }
                            }}
                            aria-label={t('বার্তা মুছুন', 'Delete message')}
                            className="p-2 theme-text-muted hover:text-rose-500"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <p className="text-sm theme-text-secondary leading-relaxed">
                        {msg.message}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 7. SEO & SITEMAP MANAGEMENT */}
          {module === 'seo' && (
            <form onSubmit={handleSaveSeo} className="space-y-6">
              <div className="flex items-center justify-between">
                <h1 className="font-display text-2xl font-bold theme-text-primary">
                  {t('SEO, স্ট্রাকচার্ড ডেটা ও সাইটম্যাপ', 'SEO, Structured Data & Sitemap')}
                </h1>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-5 py-2.5 rounded-xl brand-btn-primary text-xs font-semibold"
                >
                  {t('SEO সংরক্ষণ ও সিংক করুন', 'Save & Sync SEO')}
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="rounded-2xl border theme-border theme-surface-solid p-6 space-y-4">
                  <h2 className="font-display text-base font-bold theme-text-primary">
                    {t('গ্লোবাল SEO ও ভেরিফিকেশন', 'Global SEO & Verification')}
                  </h2>
                  <input
                    type="text"
                    value={seoDraft.defaultTitle}
                    onChange={(e) => setSeoDraft({ ...seoDraft, defaultTitle: e.target.value })}
                    placeholder={t('ডিফল্ট মেটা শিরোনাম', 'Default Meta Title')}
                    className="w-full px-3.5 py-2 rounded-xl border theme-input text-sm"
                  />
                  <textarea
                    rows={3}
                    value={seoDraft.defaultDescription}
                    onChange={(e) =>
                      setSeoDraft({ ...seoDraft, defaultDescription: e.target.value })
                    }
                    placeholder={t('ডিফল্ট মেটা বিবরণ', 'Default Meta Description')}
                    className="w-full px-3.5 py-2 rounded-xl border theme-input text-sm"
                  />
                  <input
                    type="text"
                    value={(seoDraft.defaultKeywords || []).join(', ')}
                    onChange={(e) =>
                      setSeoDraft({
                        ...seoDraft,
                        defaultKeywords: e.target.value
                          .split(',')
                          .map((k) => k.trim())
                          .filter(Boolean),
                      })
                    }
                    placeholder={t(
                      'ডিফল্ট SEO কীওয়ার্ড (কমা দিয়ে আলাদা)',
                      'Default SEO Keywords (comma separated)',
                    )}
                    className="w-full px-3.5 py-2 rounded-xl border theme-input text-sm"
                  />
                  <input
                    type="url"
                    value={seoDraft.canonicalBaseUrl}
                    onChange={(e) =>
                      setSeoDraft({ ...seoDraft, canonicalBaseUrl: e.target.value })
                    }
                    placeholder={t('ক্যানোনিকাল বেস URL', 'Canonical Base URL')}
                    className="w-full px-3.5 py-2 rounded-xl border theme-input text-sm"
                  />
                  <input
                    type="text"
                    value={mainDraft.googleSearchConsoleCode}
                    onChange={(e) =>
                      setMainDraft({ ...mainDraft, googleSearchConsoleCode: e.target.value })
                    }
                    placeholder={t('Google Search Console ভেরিফিকেশন কোড', 'Google Search Console Verification Code')}
                    className="w-full px-3.5 py-2 rounded-xl border theme-input text-sm"
                  />
                  <input
                    type="text"
                    value={mainDraft.googleAnalyticsId}
                    onChange={(e) =>
                      setMainDraft({ ...mainDraft, googleAnalyticsId: e.target.value })
                    }
                    placeholder={t('Google Analytics মেজারমেন্ট ID (G-XXXX)', 'Google Analytics Measurement ID (G-XXXX)')}
                    className="w-full px-3.5 py-2 rounded-xl border theme-input text-sm"
                  />
                </div>

                <div className="rounded-2xl border theme-border theme-surface-solid p-6 space-y-4">
                  <h2 className="font-display text-base font-bold theme-text-primary">
                    {t('Robots.txt ও সোশ্যাল প্রিভিউ', 'Robots.txt & Social Preview')}
                  </h2>
                  <textarea
                    rows={5}
                    value={seoDraft.robotsTxt}
                    onChange={(e) => setSeoDraft({ ...seoDraft, robotsTxt: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border theme-input text-xs font-mono-tabular"
                  />

                  <div className="rounded-xl border theme-border theme-surface-muted p-4 space-y-1">
                    <p className="text-xs theme-text-muted">
                      {t('Google সার্চ স্নিপেট প্রিভিউ', 'Google Search Snippet Preview')}
                    </p>
                    <p className="text-sm font-semibold brand-text-accent truncate">
                      {seoDraft.defaultTitle}
                    </p>
                    <p className="text-xs text-emerald-600 dark:text-emerald-400 truncate">
                      {seoDraft.canonicalBaseUrl}
                    </p>
                    <p className="text-xs theme-text-secondary line-clamp-2">
                      {seoDraft.defaultDescription}
                    </p>
                  </div>

                  <div className="flex gap-3 text-xs">
                    <a
                      href="/sitemap.xml"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="brand-text-accent font-semibold hover:underline"
                    >
                      {t('লাইভ /sitemap.xml দেখুন', 'Inspect Live /sitemap.xml')}
                    </a>
                    <a
                      href="/robots.txt"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="brand-text-accent font-semibold hover:underline"
                    >
                      {t('লাইভ /robots.txt দেখুন', 'Inspect Live /robots.txt')}
                    </a>
                  </div>
                </div>
              </div>
            </form>
          )}

          {/* 8. USER MANAGEMENT */}
          {module === 'users' && (
            <div className="space-y-6">
              <h1 className="font-display text-2xl font-bold theme-text-primary">
                {t('ব্যবহারকারী অ্যাকাউন্ট ও রোল অনুমতি', 'User Accounts & Role Permissions')}
              </h1>

              {directoryUsers.length === 0 ? (
                <div className="rounded-2xl border theme-border theme-surface-solid p-8 text-sm theme-text-muted">
                  {t('এখনো কোনো অতিরিক্ত নিবন্ধিত ব্যবহারকারী নেই।', 'No additional registered users yet.')}
                </div>
              ) : (
                <div className="rounded-2xl border theme-border theme-surface-solid overflow-hidden">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b theme-border text-xs theme-text-muted">
                      <tr>
                        <th className="p-4">{t('ব্যবহারকারী', 'User')}</th>
                        <th className="p-4">{t('রোল', 'Role')}</th>
                        <th className="p-4">{t('অবস্থা', 'Status')}</th>
                        <th className="p-4 text-right">{t('কার্যক্রম', 'Actions')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y theme-border">
                      {directoryUsers.map((u) => (
                        <tr key={u.uid}>
                          <td className="p-4">
                            <p className="font-semibold theme-text-primary">
                              {u.displayName}
                            </p>
                            <p className="text-xs theme-text-muted">{u.email || u.uid}</p>
                          </td>
                          <td className="p-4 text-xs font-semibold capitalize theme-text-secondary">
                            {u.role}
                          </td>
                          <td className="p-4 text-xs theme-text-secondary">
                            {u.isActive ? t('সক্রিয়', 'Active') : t('নিষ্ক্রিয়', 'Deactivated')}
                          </td>
                          <td className="p-4 text-right space-x-2">
                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  const nextRole = u.role === 'admin' ? 'user' : 'admin';
                                  if (u.source === 'firestore') {
                                    await updateFirestoreUserStatus(u.uid, { role: nextRole });
                                  } else if (u.email) {
                                    const token = await getAuthHeaderToken();
                                    await fetch(`/api/admin/users/${encodeURIComponent(u.email)}`, {
                                      method: 'PATCH',
                                      headers: {
                                        'Content-Type': 'application/json',
                                        Authorization: `Bearer ${token}`,
                                      },
                                      body: JSON.stringify({ role: nextRole }),
                                    });
                                  }
                                  await loadAdminExtras();
                                  notify(t('ব্যবহারকারীর রোল আপডেট হয়েছে।', 'User role updated.'), 'success');
                                } catch (err) {
                                  notify(
                                    err instanceof Error
                                      ? err.message
                                      : t('রোল পরিবর্তন করা যায়নি।', 'Failed to update role.'),
                                    'error',
                                  );
                                }
                              }}
                              className="px-3 py-1.5 rounded-lg brand-btn-secondary text-xs font-semibold"
                            >
                              {t('রোল পরিবর্তন', 'Toggle Role')}
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  const nextActive = !u.isActive;
                                  if (u.source === 'firestore') {
                                    await updateFirestoreUserStatus(u.uid, { isActive: nextActive });
                                  } else if (u.email) {
                                    const token = await getAuthHeaderToken();
                                    await fetch(`/api/admin/users/${encodeURIComponent(u.email)}`, {
                                      method: 'PATCH',
                                      headers: {
                                        'Content-Type': 'application/json',
                                        Authorization: `Bearer ${token}`,
                                      },
                                      body: JSON.stringify({ isActive: nextActive }),
                                    });
                                  }
                                  await loadAdminExtras();
                                  notify(t('ব্যবহারকারীর অবস্থা আপডেট হয়েছে।', 'User status updated.'), 'success');
                                } catch (err) {
                                  notify(
                                    err instanceof Error
                                      ? err.message
                                      : t('অবস্থা পরিবর্তন করা যায়নি।', 'Failed to update user status.'),
                                    'error',
                                  );
                                }
                              }}
                              className="px-3 py-1.5 rounded-lg brand-btn-secondary text-xs font-semibold"
                            >
                              {u.isActive ? t('নিষ্ক্রিয় করুন', 'Deactivate') : t('সক্রিয় করুন', 'Activate')}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* 8B. DEDICATED THEME & COLOR SELECTION STUDIO */}
          {module === 'theme' && (
            <form
              onSubmit={handleSaveMainSettings}
              className="rounded-2xl border theme-border theme-surface-solid p-6 space-y-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="font-display text-2xl font-bold theme-text-primary">
                    {t('থিম ও কালার সিলেকশন স্টুডিও', 'Theme & Color Selection Studio')}
                  </h1>
                  <p className="text-xs theme-text-muted mt-1">
                    {t(
                      'অ্যাডমিন ড্যাশবোর্ড থেকে ওয়েবসাইটের ৫টি প্রিমিয়াম থিম, কাস্টম কালার, ব্যাকগ্রাউন্ড অ্যানিমেশন ও লাইট/ডার্ক মোড নিয়ন্ত্রণ ও স্থায়ীভাবে সংরক্ষণ করুন।',
                      'Preview, activate, and permanently save the 5 premium themes, custom accent colors, and background animations.',
                    )}
                  </p>
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-5 py-2.5 rounded-xl brand-btn-primary text-xs font-semibold"
                >
                  {t('থিম সংরক্ষণ ও প্রয়োগ করুন', 'Save & Apply Theme')}
                </button>
              </div>

              {renderThemeStudioBox()}
            </form>
          )}

          {/* 9. SETTINGS */}
          {module === 'settings' && (
            <div className="space-y-8">
              <form
                onSubmit={handleSaveMainSettings}
                className="rounded-2xl border theme-border theme-surface-solid p-6 space-y-5"
              >
                <div className="flex items-center justify-between">
                  <h1 className="font-display text-xl font-bold theme-text-primary">
                    {t('ওয়েবসাইট ও ব্র্যান্ড সেটিংস', 'Website & Brand Settings')}
                  </h1>
                  <button
                    type="submit"
                    disabled={busy}
                    className="px-5 py-2 rounded-xl brand-btn-primary text-xs font-semibold"
                  >
                    {t('সেটিংস সংরক্ষণ করুন', 'Save Settings')}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    value={mainDraft.siteTitle}
                    onChange={(e) => setMainDraft({ ...mainDraft, siteTitle: e.target.value })}
                    placeholder={t('ওয়েবসাইটের শিরোনাম', 'Website Title')}
                    className="px-3.5 py-2 rounded-xl border theme-input text-sm"
                  />
                  <input
                    type="text"
                    value={mainDraft.logoText}
                    onChange={(e) => setMainDraft({ ...mainDraft, logoText: e.target.value })}
                    placeholder={t('হেডার ব্র্যান্ড নাম', 'Header Wordmark')}
                    className="px-3.5 py-2 rounded-xl border theme-input text-sm"
                  />
                  <input
                    type="text"
                    value={mainDraft.tagline}
                    onChange={(e) => setMainDraft({ ...mainDraft, tagline: e.target.value })}
                    placeholder={t('ব্যক্তিগত ট্যাগলাইন (ইংরেজি)', 'Personal Tagline (English)')}
                    className="px-3.5 py-2 rounded-xl border theme-input text-sm"
                  />
                  <input
                    type="text"
                    value={mainDraft.taglineBn || ''}
                    onChange={(e) => setMainDraft({ ...mainDraft, taglineBn: e.target.value })}
                    placeholder={t('ব্যক্তিগত ট্যাগলাইন (বাংলা)', 'Personal Tagline (Bengali)')}
                    className="px-3.5 py-2 rounded-xl border theme-input text-sm"
                  />
                  <textarea
                    rows={2}
                    value={mainDraft.siteDescription || ''}
                    onChange={(e) => setMainDraft({ ...mainDraft, siteDescription: e.target.value })}
                    placeholder={t('ওয়েবসাইটের বিবরণ (ইংরেজি)', 'Website Description (English)')}
                    className="px-3.5 py-2 rounded-xl border theme-input text-sm"
                  />
                  <textarea
                    rows={2}
                    value={mainDraft.siteDescriptionBn || ''}
                    onChange={(e) => setMainDraft({ ...mainDraft, siteDescriptionBn: e.target.value })}
                    placeholder={t('ওয়েবসাইটের বিবরণ (বাংলা)', 'Website Description (Bengali)')}
                    className="px-3.5 py-2 rounded-xl border theme-input text-sm"
                  />
                  <input
                    type="email"
                    value={mainDraft.contactEmail}
                    onChange={(e) => setMainDraft({ ...mainDraft, contactEmail: e.target.value })}
                    placeholder={t('যোগাযোগ ইমেইল', 'Contact Email')}
                    className="px-3.5 py-2 rounded-xl border theme-input text-sm"
                  />
                  <input
                    type="text"
                    value={mainDraft.whatsappNumber}
                    onChange={(e) =>
                      setMainDraft({ ...mainDraft, whatsappNumber: e.target.value })
                    }
                    placeholder={t('হোয়াটসঅ্যাপ নম্বর', 'WhatsApp Number')}
                    className="px-3.5 py-2 rounded-xl border theme-input text-sm"
                  />
                </div>

                {/* 5-Theme Visual Identity Studio */}
                {renderThemeStudioBox()}

                {/* Tawk.to Live Chat Integration */}
                <div className="rounded-xl border theme-border theme-surface-muted p-4 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <MessageCircle className="w-5 h-5 brand-text-accent mt-0.5 shrink-0" />
                      <div>
                        <p className="text-sm font-bold theme-text-primary">
                          {t('Tawk.to লাইভ মেসেজিং ইন্টিগ্রেশন', 'Tawk.to Live Messaging Integration')}
                        </p>
                        <p className="text-xs theme-text-muted">
                          {t(
                            'আপনার Tawk.to উইজেট স্ক্রিপ্ট, ডাইরেক্ট চ্যাট লিংক (https://tawk.to/chat/...) অথবা Property ও Widget ID পেস্ট করুন।',
                            'Paste your Tawk.to widget script URL, direct chat link (https://tawk.to/chat/...), or Property & Widget IDs.',
                          )}
                        </p>
                      </div>
                    </div>
                    <label className="inline-flex items-center gap-2 text-xs font-semibold theme-text-primary cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(mainDraft.tawkToEnabled)}
                        onChange={(e) =>
                          setMainDraft({ ...mainDraft, tawkToEnabled: e.target.checked })
                        }
                        className="accent-[var(--brand-accent)] w-4 h-4"
                      />
                      <span>{t('Tawk.to চ্যাট চালু করুন', 'Enable Tawk.to Chat')}</span>
                    </label>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={tawkRawInput}
                      onChange={(e) => setTawkRawInput(e.target.value)}
                      placeholder={t(
                        'https://embed.tawk.to/... অথবা https://tawk.to/chat/... লিংক পেস্ট করুন',
                        'Paste https://embed.tawk.to/... or https://tawk.to/chat/... link',
                      )}
                      className="flex-1 px-3.5 py-2 rounded-xl border theme-input text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const parsed = parseTawkToInput(tawkRawInput);
                        if (!parsed) {
                          setTawkFeedback(
                            t(
                              'সঠিক Tawk.to Property ID শনাক্ত করা যায়নি। https://tawk.to/chat/<PropertyID>/<WidgetID> ফরম্যাটের লিংক পেস্ট করুন।',
                              'Could not detect valid Tawk.to Property ID. Paste a link like https://tawk.to/chat/<PropertyID>/<WidgetID>.',
                            ),
                          );
                          return;
                        }
                        setMainDraft({
                          ...mainDraft,
                          tawkToEnabled: true,
                          tawkToPropertyId: parsed.propertyId,
                          tawkToWidgetId: parsed.widgetId,
                        });
                        setTawkFeedback(
                          t(
                            `Property ID ${parsed.propertyId} এবং Widget ID ${parsed.widgetId} শনাক্ত হয়েছে। প্রকাশ করতে "সেটিংস সংরক্ষণ করুন" ক্লিক করুন।`,
                            `Detected Property ID ${parsed.propertyId} and Widget ID ${parsed.widgetId}. Click Save Settings to publish.`,
                          ),
                        );
                      }}
                      className="px-4 py-2 rounded-xl brand-btn-primary text-xs font-semibold shrink-0"
                    >
                      {t('ID সংগ্রহ করুন', 'Extract IDs')}
                    </button>
                  </div>

                  {tawkFeedback && (
                    <p className="text-xs font-medium brand-text-accent">{tawkFeedback}</p>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold theme-text-muted">
                        {t('Tawk.to প্রপার্টি ID', 'Tawk.to Property ID')}
                      </label>
                      <input
                        type="text"
                        value={mainDraft.tawkToPropertyId || ''}
                        onChange={(e) =>
                          setMainDraft({ ...mainDraft, tawkToPropertyId: e.target.value })
                        }
                        placeholder="e.g. 64a1b2c3d4e5f67890123456"
                        className="w-full px-3.5 py-2 rounded-xl border theme-input text-sm font-mono-tabular"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold theme-text-muted">
                        {t('Tawk.to উইজেট ID', 'Tawk.to Widget ID')}
                      </label>
                      <input
                        type="text"
                        value={mainDraft.tawkToWidgetId || 'default'}
                        onChange={(e) =>
                          setMainDraft({ ...mainDraft, tawkToWidgetId: e.target.value })
                        }
                        placeholder="default"
                        className="w-full px-3.5 py-2 rounded-xl border theme-input text-sm font-mono-tabular"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold theme-text-primary cursor-pointer">
                    <input
                      type="checkbox"
                      checked={mainDraft.announcementEnabled}
                      onChange={(e) =>
                        setMainDraft({ ...mainDraft, announcementEnabled: e.target.checked })
                      }
                      className="accent-[var(--brand-accent)]"
                    />
                    <span>
                      {t('ঐচ্ছিক শীর্ষ ঘোষণা ব্যানার (ডিফল্টভাবে বন্ধ)', 'Optional Top Announcement Strip (disabled by default)')}
                    </span>
                  </label>
                  <input
                    type="text"
                    value={mainDraft.announcementText}
                    onChange={(e) =>
                      setMainDraft({ ...mainDraft, announcementText: e.target.value })
                    }
                    placeholder={t('ঐচ্ছিক ঘোষণা বার্তা', 'Optional announcement copy')}
                    className="w-full px-3.5 py-2 rounded-xl border theme-input text-sm"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold theme-text-muted">
                      {t('সোশ্যাল মিডিয়া লিংকসমূহ', 'Social Media Links')}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        setMainDraft({
                          ...mainDraft,
                          socialLinks: [
                            ...mainDraft.socialLinks,
                            { platform: 'Website', label: 'Website', url: 'https://' },
                          ],
                        })
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg brand-btn-secondary text-xs font-semibold"
                    >
                      <Plus className="w-3 h-3" />
                      <span>{t('লিংক যোগ', 'Add Link')}</span>
                    </button>
                  </div>
                  {mainDraft.socialLinks.map((sl, i) => (
                    <div key={i} className="grid grid-cols-12 gap-2 items-center">
                      <input
                        type="text"
                        value={sl.platform}
                        onChange={(e) => {
                          const next = [...mainDraft.socialLinks];
                          next[i] = { ...sl, platform: e.target.value, label: e.target.value };
                          setMainDraft({ ...mainDraft, socialLinks: next });
                        }}
                        placeholder={t('প্ল্যাটফর্ম', 'Platform')}
                        className="col-span-4 px-3 py-1.5 rounded-lg border theme-input text-xs"
                      />
                      <input
                        type="url"
                        value={sl.url}
                        onChange={(e) => {
                          const next = [...mainDraft.socialLinks];
                          next[i] = { ...sl, url: e.target.value };
                          setMainDraft({ ...mainDraft, socialLinks: next });
                        }}
                        placeholder="https://..."
                        className="col-span-7 px-3 py-1.5 rounded-lg border theme-input text-xs"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setMainDraft({
                            ...mainDraft,
                            socialLinks: mainDraft.socialLinks.filter((_, idx) => idx !== i),
                          })
                        }
                        aria-label={t('সোশ্যাল লিংক সরান', 'Remove social link')}
                        className="col-span-1 p-1.5 theme-text-muted hover:text-rose-500 justify-self-end"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </form>

              {renderSecurityStatusPanel()}

              {user.authSource === 'session' && (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    try {
                      await changePassword(curPw, nextPw);
                      setCurPw('');
                      setNextPw('');
                      notify(t('অ্যাডমিনিস্ট্রেটর পাসওয়ার্ড আপডেট হয়েছে।', 'Administrator password updated.'), 'success');
                    } catch (err) {
                      notify(
                        err instanceof Error ? err.message : t('পাসওয়ার্ড পরিবর্তন ব্যর্থ হয়েছে।', 'Password change failed.'),
                        'error',
                      );
                    }
                  }}
                  className="rounded-2xl border theme-border theme-surface-solid p-6 space-y-4 max-w-lg"
                >
                  <h2 className="font-display text-base font-bold theme-text-primary">
                    {t('অ্যাডমিনিস্ট্রেটর পাসওয়ার্ড ব্যবস্থাপনা', 'Administrator Password Management')}
                  </h2>
                  <input
                    type="password"
                    required
                    value={curPw}
                    onChange={(e) => setCurPw(e.target.value)}
                    placeholder={t('বর্তমান পাসওয়ার্ড', 'Current password')}
                    className="w-full px-3.5 py-2 rounded-xl border theme-input text-sm"
                  />
                  <input
                    type="password"
                    required
                    value={nextPw}
                    onChange={(e) => setNextPw(e.target.value)}
                    placeholder={t('নতুন পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)', 'New password (min 8 chars)')}
                    className="w-full px-3.5 py-2 rounded-xl border theme-input text-sm"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl brand-btn-primary text-xs font-semibold"
                  >
                    {t('পাসওয়ার্ড আপডেট করুন', 'Update Password')}
                  </button>
                </form>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
