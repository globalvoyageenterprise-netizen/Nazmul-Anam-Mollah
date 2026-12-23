import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { CORE_CMS_PAGE_IDS, DEFAULT_CMS_PAGES } from './src/data/defaultCmsPages.ts';
import type {
  CmsContainerWidth,
  CmsNavItem,
  CmsPageRecord,
  CmsPageSnapshot,
  CmsPageVersion,
  CmsSectionItem,
  CmsSectionLayout,
  CmsSpacingScale,
  CmsTypographyScale,
} from './src/types.ts';

const RESERVED_SLUGS = new Set(['/admin', '/dashboard', '/login', '/api', '/uploads']);

function sanitizeHexColor(val: unknown): string {
  if (typeof val !== 'string') return '';
  const trimmed = val.trim();
  return /^#[0-9a-fA-F]{6}$/.test(trimmed) ? trimmed : '';
}

function sanitizeSafeUrl(val: unknown, allowAnchor = true): string {
  if (typeof val !== 'string') return '';
  const trimmed = val.trim();
  if (!trimmed) return '';
  if (allowAnchor && trimmed.startsWith('#')) return trimmed.slice(0, 200);
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return trimmed.slice(0, 400);
  if (/^https?:\/\//i.test(trimmed)) return trimmed.slice(0, 500);
  return '';
}

function sanitizeText(val: unknown, maxLen = 2000): string {
  if (typeof val !== 'string') return '';
  return val.slice(0, maxLen);
}

function sanitizeSlug(raw: unknown, fallback: string): string {
  if (typeof raw !== 'string') return fallback;
  const trimmed = raw.trim();
  if (trimmed === '/' || trimmed.startsWith('/__')) return trimmed;
  const cleaned = trimmed
    .toLowerCase()
    .replace(/^\/+/, '')
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
  if (!cleaned) return fallback;
  const candidate = `/${cleaned}`;
  if (RESERVED_SLUGS.has(candidate)) return fallback;
  return candidate;
}

function sanitizeSpacing(raw: unknown): CmsSpacingScale {
  return raw === 'compact' || raw === 'spacious' ? raw : 'standard';
}

function sanitizeTypography(raw: unknown): CmsTypographyScale {
  return raw === 'editorial' || raw === 'bold' ? raw : 'modern';
}

function sanitizeWidth(raw: unknown): CmsContainerWidth {
  return raw === 'narrow' || raw === 'wide' ? raw : 'standard';
}

function sanitizeLayout(raw: unknown): CmsSectionLayout {
  return raw === 'split-left' || raw === 'split-right' || raw === 'grid' ? raw : 'stack';
}

function sanitizeNavItems(raw: unknown): CmsNavItem[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  return raw
    .slice(0, 40)
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
    .map((item, idx) => ({
      id: sanitizeText(item['id'], 80) || `nav_${idx}_${crypto.randomBytes(3).toString('hex')}`,
      labelEn: sanitizeText(item['labelEn'], 80) || 'Link',
      labelBn: sanitizeText(item['labelBn'], 80) || sanitizeText(item['labelEn'], 80) || 'লিংক',
      path: sanitizeSafeUrl(item['path'], false) || '/',
      visible: item['visible'] !== false,
      openInNewTab: Boolean(item['openInNewTab']),
      showInNavbar: item['showInNavbar'] !== false,
      showInFooter: item['showInFooter'] !== false,
    }));
}

function sanitizeSections(raw: unknown): CmsSectionItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .slice(0, 40)
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
    .map((item, idx) => ({
      id: sanitizeText(item['id'], 80) || `sec_${Date.now().toString(36)}_${idx}`,
      visible: item['visible'] !== false,
      headingEn: sanitizeText(item['headingEn'], 200),
      headingBn: sanitizeText(item['headingBn'], 200),
      subheadingEn: sanitizeText(item['subheadingEn'], 160),
      subheadingBn: sanitizeText(item['subheadingBn'], 160),
      bodyEn: sanitizeText(item['bodyEn'], 12000),
      bodyBn: sanitizeText(item['bodyBn'], 12000),
      imageUrl: sanitizeSafeUrl(item['imageUrl'], false),
      imageAlt: sanitizeText(item['imageAlt'], 200),
      imageCaptionEn: sanitizeText(item['imageCaptionEn'], 240),
      imageCaptionBn: sanitizeText(item['imageCaptionBn'], 240),
      buttonLabelEn: sanitizeText(item['buttonLabelEn'], 80),
      buttonLabelBn: sanitizeText(item['buttonLabelBn'], 80),
      buttonLink: sanitizeSafeUrl(item['buttonLink'], true),
      backgroundColor: sanitizeHexColor(item['backgroundColor']),
      textColor: sanitizeHexColor(item['textColor']),
      spacing: sanitizeSpacing(item['spacing']),
      layout: sanitizeLayout(item['layout']),
    }));
}

export function sanitizeSnapshot(
  raw: unknown,
  fallback: CmsPageSnapshot,
  allowSlugChange: boolean,
): CmsPageSnapshot {
  const src = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const nextNavItems = sanitizeNavItems(src['navItems']);
  const keywordsRaw = Array.isArray(src['seoKeywords'])
    ? src['seoKeywords']
        .filter((k): k is string => typeof k === 'string' && Boolean(k.trim()))
        .map((k) => k.trim().slice(0, 60))
        .slice(0, 20)
    : fallback.seoKeywords;

  return {
    titleEn: sanitizeText(src['titleEn'], 220) || fallback.titleEn,
    titleBn: sanitizeText(src['titleBn'], 220) || fallback.titleBn,
    subtitleEn:
      typeof src['subtitleEn'] === 'string'
        ? sanitizeText(src['subtitleEn'], 600)
        : fallback.subtitleEn,
    subtitleBn:
      typeof src['subtitleBn'] === 'string'
        ? sanitizeText(src['subtitleBn'], 600)
        : fallback.subtitleBn,
    descriptionEn:
      typeof src['descriptionEn'] === 'string'
        ? sanitizeText(src['descriptionEn'], 5000)
        : fallback.descriptionEn,
    descriptionBn:
      typeof src['descriptionBn'] === 'string'
        ? sanitizeText(src['descriptionBn'], 5000)
        : fallback.descriptionBn,
    slug: allowSlugChange ? sanitizeSlug(src['slug'], fallback.slug) : fallback.slug,
    badgeEn: typeof src['badgeEn'] === 'string' ? sanitizeText(src['badgeEn'], 120) : fallback.badgeEn,
    badgeBn: typeof src['badgeBn'] === 'string' ? sanitizeText(src['badgeBn'], 120) : fallback.badgeBn,
    heroImageUrl:
      typeof src['heroImageUrl'] === 'string'
        ? sanitizeSafeUrl(src['heroImageUrl'], false)
        : fallback.heroImageUrl,
    heroImageAlt:
      typeof src['heroImageAlt'] === 'string'
        ? sanitizeText(src['heroImageAlt'], 200)
        : fallback.heroImageAlt,
    heroImageCaptionEn:
      typeof src['heroImageCaptionEn'] === 'string'
        ? sanitizeText(src['heroImageCaptionEn'], 260)
        : fallback.heroImageCaptionEn,
    heroImageCaptionBn:
      typeof src['heroImageCaptionBn'] === 'string'
        ? sanitizeText(src['heroImageCaptionBn'], 260)
        : fallback.heroImageCaptionBn,
    primaryButtonLabelEn:
      typeof src['primaryButtonLabelEn'] === 'string'
        ? sanitizeText(src['primaryButtonLabelEn'], 80)
        : fallback.primaryButtonLabelEn,
    primaryButtonLabelBn:
      typeof src['primaryButtonLabelBn'] === 'string'
        ? sanitizeText(src['primaryButtonLabelBn'], 80)
        : fallback.primaryButtonLabelBn,
    primaryButtonLink:
      typeof src['primaryButtonLink'] === 'string'
        ? sanitizeSafeUrl(src['primaryButtonLink'], true)
        : fallback.primaryButtonLink,
    backgroundColor:
      typeof src['backgroundColor'] === 'string'
        ? sanitizeHexColor(src['backgroundColor'])
        : fallback.backgroundColor,
    surfaceColor:
      typeof src['surfaceColor'] === 'string'
        ? sanitizeHexColor(src['surfaceColor'])
        : fallback.surfaceColor,
    textColor:
      typeof src['textColor'] === 'string' ? sanitizeHexColor(src['textColor']) : fallback.textColor,
    spacing: src['spacing'] ? sanitizeSpacing(src['spacing']) : fallback.spacing,
    typographyScale: src['typographyScale']
      ? sanitizeTypography(src['typographyScale'])
      : fallback.typographyScale,
    containerWidth: src['containerWidth'] ? sanitizeWidth(src['containerWidth']) : fallback.containerWidth,
    seoTitle:
      typeof src['seoTitle'] === 'string' ? sanitizeText(src['seoTitle'], 180) : fallback.seoTitle,
    seoDescription:
      typeof src['seoDescription'] === 'string'
        ? sanitizeText(src['seoDescription'], 360)
        : fallback.seoDescription,
    seoKeywords: keywordsRaw,
    ...(nextNavItems !== undefined
      ? { navItems: nextNavItems }
      : fallback.navItems
        ? { navItems: fallback.navItems }
        : {}),
    ...(typeof src['headerCtaGuestLabelEn'] === 'string'
      ? { headerCtaGuestLabelEn: sanitizeText(src['headerCtaGuestLabelEn'], 60) }
      : fallback.headerCtaGuestLabelEn !== undefined
        ? { headerCtaGuestLabelEn: fallback.headerCtaGuestLabelEn }
        : {}),
    ...(typeof src['headerCtaGuestLabelBn'] === 'string'
      ? { headerCtaGuestLabelBn: sanitizeText(src['headerCtaGuestLabelBn'], 60) }
      : fallback.headerCtaGuestLabelBn !== undefined
        ? { headerCtaGuestLabelBn: fallback.headerCtaGuestLabelBn }
        : {}),
    ...(typeof src['headerCtaGuestLink'] === 'string'
      ? { headerCtaGuestLink: sanitizeSafeUrl(src['headerCtaGuestLink'], false) || '/login' }
      : fallback.headerCtaGuestLink !== undefined
        ? { headerCtaGuestLink: fallback.headerCtaGuestLink }
        : {}),
    ...(typeof src['footerCopyrightEn'] === 'string'
      ? { footerCopyrightEn: sanitizeText(src['footerCopyrightEn'], 200) }
      : fallback.footerCopyrightEn !== undefined
        ? { footerCopyrightEn: fallback.footerCopyrightEn }
        : {}),
    ...(typeof src['footerCopyrightBn'] === 'string'
      ? { footerCopyrightBn: sanitizeText(src['footerCopyrightBn'], 200) }
      : fallback.footerCopyrightBn !== undefined
        ? { footerCopyrightBn: fallback.footerCopyrightBn }
        : {}),
    ...(typeof src['footerNewsletterTitleEn'] === 'string'
      ? { footerNewsletterTitleEn: sanitizeText(src['footerNewsletterTitleEn'], 120) }
      : fallback.footerNewsletterTitleEn !== undefined
        ? { footerNewsletterTitleEn: fallback.footerNewsletterTitleEn }
        : {}),
    ...(typeof src['footerNewsletterTitleBn'] === 'string'
      ? { footerNewsletterTitleBn: sanitizeText(src['footerNewsletterTitleBn'], 120) }
      : fallback.footerNewsletterTitleBn !== undefined
        ? { footerNewsletterTitleBn: fallback.footerNewsletterTitleBn }
        : {}),
    ...(typeof src['footerNewsletterDescEn'] === 'string'
      ? { footerNewsletterDescEn: sanitizeText(src['footerNewsletterDescEn'], 400) }
      : fallback.footerNewsletterDescEn !== undefined
        ? { footerNewsletterDescEn: fallback.footerNewsletterDescEn }
        : {}),
    ...(typeof src['footerNewsletterDescBn'] === 'string'
      ? { footerNewsletterDescBn: sanitizeText(src['footerNewsletterDescBn'], 400) }
      : fallback.footerNewsletterDescBn !== undefined
        ? { footerNewsletterDescBn: fallback.footerNewsletterDescBn }
        : {}),
    sections: Array.isArray(src['sections']) ? sanitizeSections(src['sections']) : fallback.sections,
  };
}

export class CmsPagesStore {
  private readonly filePath: string;
  private pages: Map<string, CmsPageRecord>;

  constructor(dataDir: string) {
    this.filePath = path.join(dataDir, 'cms-pages.json');
    this.pages = new Map();
    this.load();
  }

  private load(): void {
    let loadedRecords: CmsPageRecord[] = [];
    let fileExisted = false;

    try {
      if (fs.existsSync(this.filePath)) {
        fileExisted = true;
        const raw = fs.readFileSync(this.filePath, 'utf8');
        const parsed = JSON.parse(raw) as { pages?: CmsPageRecord[] } | CmsPageRecord[];
        loadedRecords = Array.isArray(parsed)
          ? parsed
          : Array.isArray(parsed?.pages)
            ? parsed.pages
            : [];
      }
    } catch (err) {
      console.warn('Could not load cms-pages.json, restoring defaults for missing entries:', err);
    }

    for (const rec of loadedRecords) {
      if (rec && typeof rec.id === 'string' && rec.id.trim()) {
        this.pages.set(rec.id, rec);
      }
    }

    // Only fill missing default pages — never overwrite admin-saved pages!
    let mutated = !fileExisted;
    for (const def of DEFAULT_CMS_PAGES) {
      if (!this.pages.has(def.id)) {
        this.pages.set(def.id, structuredClone(def));
        mutated = true;
      }
    }

    if (mutated) {
      this.persist();
    }
  }

  private persist(): void {
    const dir = path.dirname(this.filePath);
    fs.mkdirSync(dir, { recursive: true });
    const tmp = `${this.filePath}.tmp.${process.pid}`;
    fs.writeFileSync(
      tmp,
      JSON.stringify(
        {
          version: 1,
          updatedAt: new Date().toISOString(),
          pages: Array.from(this.pages.values()),
        },
        null,
        2,
      ),
      'utf8',
    );
    fs.renameSync(tmp, this.filePath);
  }

  getAllAdminRecords(): CmsPageRecord[] {
    return Array.from(this.pages.values());
  }

  getAdminRecord(pageId: string): CmsPageRecord | undefined {
    return this.pages.get(pageId);
  }

  getPublicPagesMap(): Record<
    string,
    {
      id: string;
      category: CmsPageRecord['category'];
      isCore: boolean;
      published: CmsPageSnapshot;
      lastPublishedAt: string;
      currentVersionNumber: number;
    }
  > {
    const out: Record<
      string,
      {
        id: string;
        category: CmsPageRecord['category'];
        isCore: boolean;
        published: CmsPageSnapshot;
        lastPublishedAt: string;
        currentVersionNumber: number;
      }
    > = {};
    for (const rec of this.pages.values()) {
      out[rec.id] = {
        id: rec.id,
        category: rec.category,
        isCore: rec.isCore,
        published: rec.published,
        lastPublishedAt: rec.lastPublishedAt,
        currentVersionNumber: rec.currentVersionNumber,
      };
    }
    return out;
  }

  getPublishedSitemapPaths(): string[] {
    const paths: string[] = [];
    for (const rec of this.pages.values()) {
      if (rec.category === 'chrome') continue;
      const slug = rec.published.slug;
      if (slug && slug.startsWith('/') && !slug.startsWith('/__') && !RESERVED_SLUGS.has(slug)) {
        paths.push(slug);
      }
    }
    return Array.from(new Set(paths));
  }

  saveDraft(
    pageId: string,
    draftPayload: unknown,
    adminUser: { displayName: string; email: string },
  ): CmsPageRecord {
    const record = this.pages.get(pageId);
    if (!record) {
      throw new Error('PAGE_NOT_FOUND');
    }
    const allowSlugEdit = !record.isCore || record.category === 'custom';
    const nextDraft = sanitizeSnapshot(draftPayload, record.draft, allowSlugEdit);
    const nowIso = new Date().toISOString();
    const updated: CmsPageRecord = {
      ...record,
      draft: nextDraft,
      hasUnpublishedChanges: JSON.stringify(nextDraft) !== JSON.stringify(record.published),
      lastModifiedAt: nowIso,
      lastModifiedBy: `${adminUser.displayName} (${adminUser.email})`,
    };
    this.pages.set(pageId, updated);
    this.persist();
    return updated;
  }

  publishPage(
    pageId: string,
    snapshotPayload: unknown | null,
    summary: string,
    adminUser: { displayName: string; email: string },
  ): CmsPageRecord {
    const record = this.pages.get(pageId);
    if (!record) {
      throw new Error('PAGE_NOT_FOUND');
    }
    const allowSlugEdit = !record.isCore || record.category === 'custom';
    const nextSnapshot = snapshotPayload
      ? sanitizeSnapshot(snapshotPayload, record.draft, allowSlugEdit)
      : sanitizeSnapshot(record.draft, record.published, allowSlugEdit);

    // Ensure custom slug doesn't collide with another page
    if (allowSlugEdit) {
      for (const other of this.pages.values()) {
        if (other.id !== pageId && other.published.slug === nextSnapshot.slug) {
          throw new Error('SLUG_CONFLICT');
        }
      }
    }

    const nowIso = new Date().toISOString();
    const nextVersionNumber = (record.currentVersionNumber || 1) + 1;
    const versionEntry: CmsPageVersion = {
      versionId: `v${nextVersionNumber}_${Date.now().toString(36)}`,
      versionNumber: nextVersionNumber,
      publishedAt: nowIso,
      modifiedBy: adminUser.displayName,
      modifiedByEmail: adminUser.email,
      summary: sanitizeText(summary, 180) || `Published v${nextVersionNumber}`,
      snapshot: structuredClone(nextSnapshot),
    };

    const nextVersions = [versionEntry, ...(record.versions || [])].slice(0, 35);
    const updated: CmsPageRecord = {
      ...record,
      draft: structuredClone(nextSnapshot),
      published: structuredClone(nextSnapshot),
      hasUnpublishedChanges: false,
      lastModifiedAt: nowIso,
      lastModifiedBy: `${adminUser.displayName} (${adminUser.email})`,
      lastPublishedAt: nowIso,
      lastPublishedBy: `${adminUser.displayName} (${adminUser.email})`,
      currentVersionNumber: nextVersionNumber,
      versions: nextVersions,
    };
    this.pages.set(pageId, updated);
    this.persist();
    return updated;
  }

  restoreVersion(
    pageId: string,
    versionId: string,
    mode: 'draft' | 'publish',
    adminUser: { displayName: string; email: string },
  ): CmsPageRecord {
    const record = this.pages.get(pageId);
    if (!record) {
      throw new Error('PAGE_NOT_FOUND');
    }
    const version = record.versions.find((v) => v.versionId === versionId);
    if (!version) {
      throw new Error('VERSION_NOT_FOUND');
    }
    const restoredSnapshot = structuredClone(version.snapshot);
    const nowIso = new Date().toISOString();

    if (mode === 'draft') {
      const updated: CmsPageRecord = {
        ...record,
        draft: restoredSnapshot,
        hasUnpublishedChanges: JSON.stringify(restoredSnapshot) !== JSON.stringify(record.published),
        lastModifiedAt: nowIso,
        lastModifiedBy: `${adminUser.displayName} (${adminUser.email})`,
      };
      this.pages.set(pageId, updated);
      this.persist();
      return updated;
    }

    return this.publishPage(
      pageId,
      restoredSnapshot,
      `Restored version v${version.versionNumber}`,
      adminUser,
    );
  }

  createCustomPage(
    input: {
      titleEn: string;
      titleBn?: string;
      slug: string;
      subtitleEn?: string;
      subtitleBn?: string;
    },
    adminUser: { displayName: string; email: string },
  ): CmsPageRecord {
    const cleanTitleEn = sanitizeText(input.titleEn, 180).trim();
    if (cleanTitleEn.length < 2) {
      throw new Error('INVALID_TITLE');
    }
    const cleanSlug = sanitizeSlug(input.slug, '');
    if (!cleanSlug || cleanSlug === '/' || RESERVED_SLUGS.has(cleanSlug)) {
      throw new Error('INVALID_SLUG');
    }
    for (const existing of this.pages.values()) {
      if (existing.published.slug === cleanSlug || existing.draft.slug === cleanSlug) {
        throw new Error('SLUG_CONFLICT');
      }
    }

    const baseId = cleanSlug.replace(/^\//, '').replace(/[^a-z0-9-]+/g, '-');
    let id = `page_${baseId}`;
    while (this.pages.has(id)) {
      id = `page_${baseId}_${crypto.randomBytes(2).toString('hex')}`;
    }

    const nowIso = new Date().toISOString();
    const snapshot: CmsPageSnapshot = {
      titleEn: cleanTitleEn,
      titleBn: sanitizeText(input.titleBn, 180).trim() || cleanTitleEn,
      subtitleEn: sanitizeText(input.subtitleEn, 500),
      subtitleBn: sanitizeText(input.subtitleBn, 500),
      descriptionEn: '',
      descriptionBn: '',
      slug: cleanSlug,
      badgeEn: 'Custom Page',
      badgeBn: 'কাস্টম পেজ',
      spacing: 'standard',
      typographyScale: 'modern',
      containerWidth: 'standard',
      seoTitle: `${cleanTitleEn} | Nazmul Anam Mollah`,
      seoDescription: sanitizeText(input.subtitleEn, 320) || cleanTitleEn,
      seoKeywords: ['Nazmul Anam Mollah', cleanTitleEn],
      sections: [
        {
          id: `sec_${Date.now().toString(36)}`,
          visible: true,
          headingEn: cleanTitleEn,
          headingBn: sanitizeText(input.titleBn, 180).trim() || cleanTitleEn,
          bodyEn: 'Add your custom page content in the CMS editor.',
          bodyBn: 'এডিটর থেকে এই পেজের বিস্তারিত কনটেন্ট যুক্ত করুন।',
          spacing: 'standard',
          layout: 'stack',
        },
      ],
    };

    const record: CmsPageRecord = {
      id,
      category: 'custom',
      isCore: false,
      draft: structuredClone(snapshot),
      published: structuredClone(snapshot),
      hasUnpublishedChanges: false,
      lastModifiedAt: nowIso,
      lastModifiedBy: `${adminUser.displayName} (${adminUser.email})`,
      lastPublishedAt: nowIso,
      lastPublishedBy: `${adminUser.displayName} (${adminUser.email})`,
      currentVersionNumber: 1,
      versions: [
        {
          versionId: `v1_${Date.now().toString(36)}`,
          versionNumber: 1,
          publishedAt: nowIso,
          modifiedBy: adminUser.displayName,
          modifiedByEmail: adminUser.email,
          summary: 'Created custom page',
          snapshot: structuredClone(snapshot),
        },
      ],
    };

    this.pages.set(id, record);
    this.persist();
    return record;
  }

  deleteCustomPage(pageId: string): void {
    const record = this.pages.get(pageId);
    if (!record) {
      throw new Error('PAGE_NOT_FOUND');
    }
    if (record.isCore || CORE_CMS_PAGE_IDS.has(pageId)) {
      throw new Error('CORE_PAGE_PROTECTED');
    }
    this.pages.delete(pageId);
    this.persist();
  }
}
