import React from 'react';
import { ArrowRight, BookOpen, FolderGit2 } from 'lucide-react';
import {
  CmsSectionsRenderer,
  getCmsContainerClass,
  getCmsSpacingClass,
  isSafeCmsLink,
  isValidCmsHex,
} from '../components/CmsSectionsRenderer';
import { SafeImage } from '../components/SharedUI';
import { useLanguage } from '../context/LanguageContext';
import type { BlogPostItem, CmsPageSnapshot, ProjectItem } from '../types';

interface CmsPageCanvasProps {
  pageId: string;
  snapshot: CmsPageSnapshot;
  onNavigate: (path: string) => void;
  projects?: ProjectItem[];
  posts?: BlogPostItem[];
  previewLang?: 'en' | 'bn';
  isPreviewFrame?: boolean;
}

export const CmsPagePreviewCanvas: React.FC<CmsPageCanvasProps> = ({
  pageId,
  snapshot,
  onNavigate,
  projects = [],
  posts = [],
  previewLang,
  isPreviewFrame = false,
}) => {
  const { lang: contextLang } = useLanguage();
  const activeLang = previewLang || contextLang;

  const pick = (en?: string, bn?: string) =>
    activeLang === 'bn' ? bn || en || '' : en || bn || '';

  const title = pick(snapshot.titleEn, snapshot.titleBn);
  const subtitle = pick(snapshot.subtitleEn, snapshot.subtitleBn);
  const description = pick(snapshot.descriptionEn, snapshot.descriptionBn);
  const badge = pick(snapshot.badgeEn, snapshot.badgeBn);
  const ctaLabel = pick(snapshot.primaryButtonLabelEn, snapshot.primaryButtonLabelBn);
  const ctaHref = isSafeCmsLink(snapshot.primaryButtonLink)
    ? snapshot.primaryButtonLink!.trim()
    : '';
  const heroCaption = pick(snapshot.heroImageCaptionEn, snapshot.heroImageCaptionBn);

  const containerClass = getCmsContainerClass(snapshot.containerWidth);
  const spacingClass = getCmsSpacingClass(snapshot.spacing);

  const headingScaleClass =
    snapshot.typographyScale === 'bold'
      ? 'text-4xl sm:text-5xl font-extrabold tracking-tight'
      : snapshot.typographyScale === 'editorial'
        ? 'text-3xl sm:text-4xl font-semibold tracking-tight'
        : 'text-3xl sm:text-4xl font-bold tracking-tight';

  const pageCustomStyle: React.CSSProperties = {};
  if (isValidCmsHex(snapshot.backgroundColor)) {
    pageCustomStyle.backgroundColor = snapshot.backgroundColor.trim();
  }
  if (isValidCmsHex(snapshot.textColor)) {
    pageCustomStyle.color = snapshot.textColor.trim();
  }

  const cardSurfaceStyle: React.CSSProperties = {};
  if (isValidCmsHex(snapshot.surfaceColor)) {
    cardSurfaceStyle.backgroundColor = snapshot.surfaceColor.trim();
  }

  // Handle chrome pseudo-pages cleanly when previewed inside the visual editor
  if (pageId === 'navigation') {
    const items = snapshot.navItems || [];
    return (
      <div
        style={pageCustomStyle}
        className="p-6 sm:p-8 space-y-6 theme-text-primary"
      >
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] brand-text-accent">
            {badge || (activeLang === 'bn' ? 'নেভিগেশন মেনু' : 'Navigation Menu')}
          </p>
          <h1 className={`font-display ${headingScaleClass}`}>{title}</h1>
          {subtitle && <p className="text-sm theme-text-secondary">{subtitle}</p>}
        </div>

        <div
          style={cardSurfaceStyle}
          className="rounded-2xl border theme-border theme-surface-solid p-5 space-y-4"
        >
          <p className="text-xs font-bold uppercase tracking-wider theme-text-muted">
            {activeLang === 'bn' ? 'শীর্ষ নেভিগেশন প্রিভিউ' : 'Header Navbar Links Preview'}
          </p>
          <div className="flex flex-wrap items-center gap-2 border-b theme-border pb-4">
            {items
              .filter((item) => item.visible !== false && item.showInNavbar !== false)
              .map((item) => (
                <span
                  key={item.id}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold theme-surface-muted theme-text-primary border theme-border"
                >
                  {activeLang === 'bn' ? item.labelBn || item.labelEn : item.labelEn}
                </span>
              ))}
          </div>

          <p className="text-xs font-bold uppercase tracking-wider theme-text-muted pt-1">
            {activeLang === 'bn' ? 'ফুটার নেভিগেশন প্রিভিউ' : 'Footer Navigation Preview'}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            {items
              .filter((item) => item.visible !== false && item.showInFooter !== false)
              .map((item) => (
                <span key={item.id} className="text-xs font-medium theme-text-secondary">
                  {activeLang === 'bn' ? item.labelBn || item.labelEn : item.labelEn} ({item.path})
                </span>
              ))}
          </div>
        </div>
      </div>
    );
  }

  if (pageId === 'header' || pageId === 'footer') {
    return (
      <div style={pageCustomStyle} className="p-6 sm:p-8 space-y-6 theme-text-primary">
        <div
          style={cardSurfaceStyle}
          className="rounded-2xl border theme-border theme-surface-solid p-6 space-y-4"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.16em] brand-text-accent">
            {badge || pageId.toUpperCase()}
          </p>
          <h2 className="font-display text-2xl font-bold">{title}</h2>
          {subtitle && <p className="text-sm theme-text-secondary">{subtitle}</p>}
          {description && <p className="text-sm theme-text-muted leading-relaxed">{description}</p>}

          {pageId === 'header' && (
            <div className="pt-3 border-t theme-border flex flex-wrap items-center justify-between gap-3">
              <span className="font-display text-base font-bold theme-text-primary">{title}</span>
              <span className="px-3 py-1.5 rounded-xl border theme-border text-[11px] font-medium theme-text-muted">
                {activeLang === 'bn'
                  ? 'পাবলিক সাইন ইন বাটন লুকানো আছে (লগইনের পর প্রদর্শিত হয়)'
                  : 'Public Sign In hidden (CTA shown after login)'}
              </span>
            </div>
          )}

          {pageId === 'footer' && (
            <div className="pt-3 border-t theme-border space-y-2 text-xs theme-text-muted">
              <p className="font-semibold theme-text-primary">
                {activeLang === 'bn'
                  ? snapshot.footerNewsletterTitleBn || snapshot.footerNewsletterTitleEn
                  : snapshot.footerNewsletterTitleEn}
              </p>
              <p>
                {activeLang === 'bn'
                  ? snapshot.footerNewsletterDescBn || snapshot.footerNewsletterDescEn
                  : snapshot.footerNewsletterDescEn}
              </p>
              <p className="pt-2 font-mono-tabular">
                {activeLang === 'bn'
                  ? snapshot.footerCopyrightBn || snapshot.footerCopyrightEn
                  : snapshot.footerCopyrightEn}
              </p>
            </div>
          )}
        </div>
        <CmsSectionsRenderer
          sections={snapshot.sections}
          containerWidth={snapshot.containerWidth}
          defaultSpacing={snapshot.spacing}
          onNavigate={onNavigate}
          previewLang={activeLang}
        />
      </div>
    );
  }

  return (
    <div style={pageCustomStyle} className={isPreviewFrame ? 'py-6' : 'py-10 sm:py-14'}>
      <div className={`${containerClass} mx-auto px-6 space-y-8`}>
        {/* Hero / Header Card */}
        <header
          style={cardSurfaceStyle}
          className={`rounded-3xl border theme-border ${
            isValidCmsHex(snapshot.surfaceColor) ? '' : 'theme-surface-solid'
          } ${isValidCmsHex(snapshot.textColor) ? '' : 'theme-text-primary'} p-6 sm:p-10`}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className={snapshot.heroImageUrl ? 'lg:col-span-7 space-y-4' : 'lg:col-span-12 space-y-4'}>
              {badge && (
                <p className="text-xs font-semibold uppercase tracking-[0.18em] brand-text-accent">
                  {badge}
                </p>
              )}
              <h1 className={`font-display ${headingScaleClass}`}>{title}</h1>
              {subtitle && (
                <p className="text-base sm:text-lg theme-text-secondary leading-relaxed">
                  {subtitle}
                </p>
              )}
              {description && (
                <p className="text-sm sm:text-base theme-text-muted leading-relaxed whitespace-pre-line">
                  {description}
                </p>
              )}
              {ctaLabel && ctaHref && (
                <div className="pt-2">
                  {ctaHref.startsWith('/') ? (
                    <button
                      type="button"
                      onClick={() => !isPreviewFrame && onNavigate(ctaHref)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl brand-btn-primary text-xs sm:text-sm font-semibold"
                    >
                      <span>{ctaLabel}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <a
                      href={ctaHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => isPreviewFrame && e.preventDefault()}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl brand-btn-primary text-xs sm:text-sm font-semibold"
                    >
                      <span>{ctaLabel}</span>
                      <ArrowRight className="w-4 h-4" />
                    </a>
                  )}
                </div>
              )}
            </div>

            {snapshot.heroImageUrl && isSafeCmsLink(snapshot.heroImageUrl) && (
              <figure className="lg:col-span-5 space-y-2">
                <div className="rounded-2xl overflow-hidden border theme-border bg-black/5">
                  <SafeImage
                    src={snapshot.heroImageUrl}
                    alt={snapshot.heroImageAlt || title}
                    fallbackTitle={title}
                    className="w-full h-auto max-h-[340px] object-cover"
                  />
                </div>
                {heroCaption && (
                  <figcaption className="text-xs theme-text-muted">{heroCaption}</figcaption>
                )}
              </figure>
            )}
          </div>
        </header>
      </div>

      {/* Dynamic CMS Sections */}
      <div className={spacingClass}>
        <CmsSectionsRenderer
          sections={snapshot.sections}
          containerWidth={snapshot.containerWidth}
          defaultSpacing={snapshot.spacing}
          onNavigate={isPreviewFrame ? () => {} : onNavigate}
          previewLang={activeLang}
        />
      </div>

      {/* Linked Live Archive Grids for /projects and /blog-posts CMS pages */}
      {pageId === 'projects' && projects.length > 0 && (
        <div className={`${containerClass} mx-auto px-6 pb-8 space-y-4`}>
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-xl font-bold theme-text-primary">
              {activeLang === 'bn' ? 'প্রকাশিত প্রজেক্ট তালিকা' : 'Published Projects Archive'}
            </h2>
            <button
              type="button"
              onClick={() => !isPreviewFrame && onNavigate('/portfolio')}
              className="text-xs font-semibold brand-text-accent hover:underline"
            >
              {activeLang === 'bn' ? 'পূর্ণ পোর্টফোলিও দেখুন' : 'Open Full Portfolio'}
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {projects.map((proj) => (
              <button
                key={proj.id}
                type="button"
                onClick={() => !isPreviewFrame && onNavigate(`/portfolio/${proj.slug}`)}
                className="text-left rounded-2xl border theme-border theme-surface-solid overflow-hidden hover:border-[var(--brand-accent)] transition-colors flex flex-col"
              >
                <div className="h-44 w-full overflow-hidden">
                  <SafeImage
                    src={proj.featuredImage}
                    alt={proj.title}
                    fallbackTitle={proj.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-5 space-y-2">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold brand-text-accent">
                    <FolderGit2 className="w-3.5 h-3.5" />
                    <span>{proj.category}</span>
                  </div>
                  <h3 className="font-display text-base font-bold theme-text-primary line-clamp-1">
                    {proj.title}
                  </h3>
                  <p className="text-xs theme-text-muted line-clamp-2">{proj.summary}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {pageId === 'blog-posts' && posts.length > 0 && (
        <div className={`${containerClass} mx-auto px-6 pb-8 space-y-4`}>
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-xl font-bold theme-text-primary">
              {activeLang === 'bn' ? 'সর্বশেষ ব্লগ আর্টিকেল' : 'Latest Published Articles'}
            </h2>
            <button
              type="button"
              onClick={() => !isPreviewFrame && onNavigate('/blog')}
              className="text-xs font-semibold brand-text-accent hover:underline"
            >
              {activeLang === 'bn' ? 'পূর্ণ জার্নাল দেখুন' : 'Open Full Journal'}
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {posts
              .filter((p) => p.status === 'published')
              .map((post) => {
                const postTitle =
                  activeLang === 'bn' ? post.titleBn || post.title : post.titleEn || post.title;
                const postExcerpt =
                  activeLang === 'bn'
                    ? post.excerptBn || post.excerpt
                    : post.excerptEn || post.excerpt;
                return (
                  <button
                    key={post.id}
                    type="button"
                    onClick={() => !isPreviewFrame && onNavigate(`/blog/${post.slug}`)}
                    className="text-left rounded-2xl border theme-border theme-surface-solid overflow-hidden hover:border-[var(--brand-accent)] transition-colors flex flex-col"
                  >
                    <div className="h-44 w-full overflow-hidden">
                      <SafeImage
                        src={post.featuredImage}
                        alt={postTitle}
                        fallbackTitle={postTitle}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-5 space-y-2">
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold brand-text-accent">
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>{post.category}</span>
                      </div>
                      <h3 className="font-display text-base font-bold theme-text-primary line-clamp-2">
                        {postTitle}
                      </h3>
                      <p className="text-xs theme-text-muted line-clamp-2">{postExcerpt}</p>
                    </div>
                  </button>
                );
              })}
          </div>
        </div>
      )}
    </div>
  );
};

export const CmsManagedPageView: React.FC<{
  pageId: string;
  snapshot: CmsPageSnapshot;
  onNavigate: (path: string) => void;
  projects?: ProjectItem[];
  posts?: BlogPostItem[];
}> = ({ pageId, snapshot, onNavigate, projects, posts }) => {
  return (
    <CmsPagePreviewCanvas
      pageId={pageId}
      snapshot={snapshot}
      onNavigate={onNavigate}
      projects={projects}
      posts={posts}
      isPreviewFrame={false}
    />
  );
};
