export type ProjectCategory =
  | 'UI/UX Design'
  | 'Website Development'
  | 'Graphics Design'
  | 'Web Applications'
  | 'Digital Solutions'
  | 'Technology Projects'
  | 'Other Creative Projects';

export const PROJECT_CATEGORIES: ProjectCategory[] = [
  'UI/UX Design',
  'Website Development',
  'Graphics Design',
  'Web Applications',
  'Digital Solutions',
  'Technology Projects',
  'Other Creative Projects',
];

export type SkillCategory =
  | 'Design & UX'
  | 'Engineering & Web'
  | 'Brand & Growth'
  | 'Strategy & Leadership';

export const SKILL_CATEGORIES: SkillCategory[] = [
  'Design & UX',
  'Engineering & Web',
  'Brand & Growth',
  'Strategy & Leadership',
];

export interface SocialLink {
  platform: string;
  label: string;
  url: string;
}

export type ThemeAccent =
  | 'modern-tech-blue'
  | 'midnight-dark'
  | 'luxury-gold'
  | 'new-year-special'
  | 'ramadan-special';

export type ThemeAnimationStyle = 'auto' | 'glide' | 'kinetic' | 'aurora' | 'shimmer';
export type ThemeAnimationIntensity = 'low' | 'medium' | 'high';

export interface SiteMainConfig {
  siteTitle: string;
  tagline: string;
  taglineBn?: string;
  siteDescription?: string;
  siteDescriptionBn?: string;
  logoText: string;
  announcementText: string;
  announcementEnabled: boolean;
  contactEmail: string;
  contactPhone: string;
  whatsappNumber: string;
  location: string;
  themeDefault: 'dark' | 'light';
  themeAccent: ThemeAccent;
  themeAnimation?: ThemeAnimationStyle;
  themeAnimationEnabled?: boolean;
  themeAnimationIntensity?: ThemeAnimationIntensity;
  themePrimaryColor?: string;
  themeSecondaryColor?: string;
  themeBgColor?: string;
  themeSurfaceColor?: string;
  themeTextColor?: string;
  themeButtonTextColor?: string;
  themeBackgrounds?: Partial<Record<ThemeAccent, string>>;
  themeUpdatedAt?: number;
  tawkToEnabled: boolean;
  tawkToPropertyId: string;
  tawkToWidgetId: string;
  googleSearchConsoleCode: string;
  googleAnalyticsId: string;
  socialLinks: SocialLink[];
}

export interface CoverSlide {
  id: string;
  title: string;
  caption: string;
  imageUrl: string;
}

export interface SeoConfig {
  defaultTitle: string;
  defaultDescription: string;
  defaultKeywords?: string[];
  ogImage: string;
  twitterHandle: string;
  canonicalBaseUrl: string;
  robotsTxt: string;
  sitemapEnabled: boolean;
  structuredDataPersonName: string;
  structuredDataJobTitle: string;
  pageOverrides: Record<string, { title: string; description: string }>;
}

export interface StatItem {
  label: string;
  value: string;
  unit: string;
}

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  organization: string;
  avatarUrl?: string;
  companyLogoText?: string;
  quote: string;
  outcome: string;
}

export interface ServiceItem {
  id: string;
  titleEn: string;
  titleBn: string;
  categoryEn: string;
  categoryBn: string;
  summaryEn: string;
  summaryBn: string;
  detailsEn: string;
  detailsBn: string;
  deliverablesEn: string[];
  deliverablesBn: string[];
  imageUrl: string;
  turnaroundEn?: string;
  turnaroundBn?: string;
  startingPrice?: string;
  ctaLabelEn?: string;
  ctaLabelBn?: string;
  featured?: boolean;
}

export interface AchievementItem {
  id: string;
  year: string;
  title: string;
  organization: string;
  description: string;
}

export interface HomepageConfig {
  heroName: string;
  heroTagline: string;
  heroTaglineBn?: string;
  heroIntro: string;
  heroIntroBn?: string;
  heroImage: string;
  coverSlides: CoverSlide[];
  heroRoles: string[];
  heroRolesBn?: string[];
  stats: StatItem[];
  testimonials: TestimonialItem[];
  achievements: AchievementItem[];
  services?: ServiceItem[];
}

export interface VideoItem {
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

export interface VideosConfig {
  channelUrl: string;
  channelHandle: string;
  channelTitle?: string;
  channelAvatar?: string;
  lastSyncedAt?: string;
  sectionTitle: string;
  sectionSubtitle: string;
  videos: VideoItem[];
}

export interface EcommercePlatform {
  id: string;
  name: string;
  handle: string;
  tagline: string;
  storeUrl: string;
  region: string;
  verified: boolean;
}

export interface ProductItem {
  id: string;
  title: string;
  category: string;
  platformName: string;
  price: number;
  currency: string;
  stockStatus: 'In Stock' | 'Limited Run' | 'Pre-Order';
  summary: string;
  description: string;
  imageUrl: string;
  buyUrl: string;
  featured: boolean;
}

export interface EcommerceConfig {
  sectionTitle: string;
  sectionSubtitle: string;
  platforms: EcommercePlatform[];
  products: ProductItem[];
}

export interface CareerEntry {
  id: string;
  period: string;
  role: string;
  organization: string;
  location: string;
  summary: string;
}

export interface EducationEntry {
  id: string;
  period: string;
  degree: string;
  institution: string;
  highlight: string;
}

export interface BiographyConfig {
  intro: string;
  introBn?: string;
  professionalBackground: string;
  professionalBackgroundBn?: string;
  educationalBackground: string;
  educationalBackgroundBn?: string;
  philosophy: string;
  philosophyBn?: string;
  vision: string;
  visionBn?: string;
  interests: string[];
  careerJourney: CareerEntry[];
  educationList: EducationEntry[];
}

export interface ProjectItem {
  id: string;
  title: string;
  slug: string;
  category: ProjectCategory;
  summary: string;
  description: string;
  featuredImage: string;
  gallery: string[];
  technologies: string[];
  liveUrl: string;
  sourceUrl: string;
  completionDate: string;
  featured: boolean;
  clientName: string;
  impactMetric: string;
  orderIndex: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SkillItem {
  id: string;
  name: string;
  category: SkillCategory;
  proficiency: number;
  description: string;
  orderIndex: number;
  updatedAt?: unknown;
}

export type BlogPostType = 'news' | 'article' | 'guide' | 'islamic';

export interface BlogPostItem {
  id: string;
  title: string;
  titleBn?: string;
  titleEn?: string;
  slug: string;
  excerpt: string;
  excerptBn?: string;
  excerptEn?: string;
  content: string;
  contentBn?: string;
  contentEn?: string;
  featuredImage: string;
  featuredImageLink?: string;
  imageAlt: string;
  postType?: BlogPostType;
  category: string;
  categoryBn?: string;
  categoryEn?: string;
  tags: string[];
  keywords: string[];
  seoTitle: string;
  seoDescription: string;
  readingTimeMinutes: number;
  authorName: string;
  status: 'draft' | 'scheduled' | 'published';
  publishedAt: string;
  scheduledFor: string;
  featured: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface BlogCommentItem {
  id: string;
  postId: string;
  postSlug: string;
  authorUid: string;
  authorName: string;
  content: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ContactMessageItem {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'unread' | 'read' | 'replied';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface MediaAssetItem {
  id: string;
  name: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
  folder: string;
  altText: string;
  uploadedByUid: string;
  createdAt?: unknown;
}

export interface SavedItem {
  itemId: string;
  title: string;
  slug?: string;
  category?: string;
  image?: string;
  createdAt?: unknown;
}

export interface UserActivityItem {
  id: string;
  action: string;
  targetTitle: string;
  targetType: string;
  createdAt?: unknown;
}

export interface AppUser {
  uid: string;
  email: string;
  displayName: string;
  photoUrl: string;
  bio: string;
  role: 'admin' | 'user';
  isActive: boolean;
  mustChangePassword?: boolean;
  authSource: 'firebase' | 'session';
  notifyNewsletter: boolean;
  notifyCommentReplies: boolean;
}

export type CmsSectionLayout = 'stack' | 'split-left' | 'split-right' | 'grid';
export type CmsSpacingScale = 'compact' | 'standard' | 'spacious';
export type CmsTypographyScale = 'editorial' | 'modern' | 'bold';
export type CmsContainerWidth = 'narrow' | 'standard' | 'wide';
export type CmsPageCategory = 'core' | 'content' | 'legal' | 'chrome' | 'custom';

export interface CmsNavItem {
  id: string;
  labelEn: string;
  labelBn: string;
  path: string;
  visible: boolean;
  openInNewTab?: boolean;
  showInNavbar?: boolean;
  showInFooter?: boolean;
}

export interface CmsSectionItem {
  id: string;
  visible: boolean;
  headingEn: string;
  headingBn: string;
  subheadingEn?: string;
  subheadingBn?: string;
  bodyEn: string;
  bodyBn: string;
  imageUrl?: string;
  imageAlt?: string;
  imageCaptionEn?: string;
  imageCaptionBn?: string;
  buttonLabelEn?: string;
  buttonLabelBn?: string;
  buttonLink?: string;
  backgroundColor?: string;
  textColor?: string;
  spacing?: CmsSpacingScale;
  layout?: CmsSectionLayout;
}

export interface CmsPageSnapshot {
  titleEn: string;
  titleBn: string;
  subtitleEn: string;
  subtitleBn: string;
  descriptionEn: string;
  descriptionBn: string;
  slug: string;
  badgeEn?: string;
  badgeBn?: string;
  heroImageUrl?: string;
  heroImageAlt?: string;
  heroImageCaptionEn?: string;
  heroImageCaptionBn?: string;
  primaryButtonLabelEn?: string;
  primaryButtonLabelBn?: string;
  primaryButtonLink?: string;
  backgroundColor?: string;
  surfaceColor?: string;
  textColor?: string;
  spacing: CmsSpacingScale;
  typographyScale: CmsTypographyScale;
  containerWidth: CmsContainerWidth;
  seoTitle: string;
  seoDescription: string;
  seoKeywords?: string[];
  navItems?: CmsNavItem[];
  headerCtaGuestLabelEn?: string;
  headerCtaGuestLabelBn?: string;
  headerCtaGuestLink?: string;
  footerCopyrightEn?: string;
  footerCopyrightBn?: string;
  footerNewsletterTitleEn?: string;
  footerNewsletterTitleBn?: string;
  footerNewsletterDescEn?: string;
  footerNewsletterDescBn?: string;
  sections: CmsSectionItem[];
}

export interface CmsPageVersion {
  versionId: string;
  versionNumber: number;
  publishedAt: string;
  modifiedBy: string;
  modifiedByEmail: string;
  summary: string;
  snapshot: CmsPageSnapshot;
}

export interface CmsPageRecord {
  id: string;
  category: CmsPageCategory;
  isCore: boolean;
  draft: CmsPageSnapshot;
  published: CmsPageSnapshot;
  hasUnpublishedChanges: boolean;
  lastModifiedAt: string;
  lastModifiedBy: string;
  lastPublishedAt: string;
  lastPublishedBy: string;
  currentVersionNumber: number;
  versions: CmsPageVersion[];
}

