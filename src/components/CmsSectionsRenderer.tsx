import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import type { CmsContainerWidth, CmsSectionItem, CmsSpacingScale } from '../types';
import { SafeImage } from './SharedUI';

export function isSafeCmsLink(raw?: string): boolean {
  if (!raw || typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/')) return !trimmed.startsWith('//');
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isValidCmsHex(val?: string): val is string {
  return Boolean(val && /^#[0-9a-fA-F]{6}$/.test(val.trim()));
}

export function getCmsContainerClass(width?: CmsContainerWidth): string {
  if (width === 'narrow') return 'max-w-4xl';
  if (width === 'wide') return 'max-w-[1440px]';
  return 'max-w-6xl';
}

export function getCmsSpacingClass(spacing?: CmsSpacingScale): string {
  if (spacing === 'compact') return 'py-6 sm:py-8';
  if (spacing === 'spacious') return 'py-12 sm:py-16';
  return 'py-8 sm:py-12';
}

interface CmsSectionsRendererProps {
  sections?: CmsSectionItem[];
  containerWidth?: CmsContainerWidth;
  defaultSpacing?: CmsSpacingScale;
  onNavigate: (path: string) => void;
  previewLang?: 'en' | 'bn';
}

export const CmsSectionsRenderer: React.FC<CmsSectionsRendererProps> = ({
  sections,
  containerWidth = 'standard',
  defaultSpacing = 'standard',
  onNavigate,
  previewLang,
}) => {
  const { lang: contextLang } = useLanguage();
  const activeLang = previewLang || contextLang;

  const visibleSections = (sections || []).filter((sec) => sec && sec.visible !== false);
  if (visibleSections.length === 0) return null;

  const containerClass = getCmsContainerClass(containerWidth);

  const handleLinkClick = (e: React.MouseEvent, rawUrl?: string) => {
    if (!isSafeCmsLink(rawUrl)) {
      e.preventDefault();
      return;
    }
    const url = rawUrl!.trim();
    if (url.startsWith('/')) {
      e.preventDefault();
      onNavigate(url);
    }
  };

  return (
    <div className={`${containerClass} mx-auto px-6 space-y-6`}>
      {visibleSections.map((section) => {
        const heading =
          activeLang === 'bn'
            ? section.headingBn || section.headingEn
            : section.headingEn || section.headingBn;
        const subheading =
          activeLang === 'bn'
            ? section.subheadingBn || section.subheadingEn
            : section.subheadingEn || section.subheadingBn;
        const body =
          activeLang === 'bn'
            ? section.bodyBn || section.bodyEn
            : section.bodyEn || section.bodyBn;
        const caption =
          activeLang === 'bn'
            ? section.imageCaptionBn || section.imageCaptionEn
            : section.imageCaptionEn || section.imageCaptionBn;
        const buttonLabel =
          activeLang === 'bn'
            ? section.buttonLabelBn || section.buttonLabelEn
            : section.buttonLabelEn || section.buttonLabelBn;
        const buttonHref = isSafeCmsLink(section.buttonLink) ? section.buttonLink!.trim() : '';

        const hasImage = Boolean(section.imageUrl && isSafeCmsLink(section.imageUrl));
        const sectionSpacingClass = getCmsSpacingClass(section.spacing || defaultSpacing);

        const customStyle: React.CSSProperties = {};
        if (isValidCmsHex(section.backgroundColor)) {
          customStyle.backgroundColor = section.backgroundColor.trim();
        }
        if (isValidCmsHex(section.textColor)) {
          customStyle.color = section.textColor.trim();
        }

        const paragraphs = (body || '')
          .split(/\n{2,}/)
          .map((p) => p.trim())
          .filter(Boolean);

        const textBlock = (
          <div className="space-y-4">
            {subheading && (
              <p className="text-xs font-semibold uppercase tracking-[0.16em] brand-text-accent">
                {subheading}
              </p>
            )}
            {heading && (
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
                {heading}
              </h2>
            )}
            {paragraphs.length > 0 && (
              <div className="space-y-3 text-sm sm:text-base leading-relaxed opacity-90">
                {paragraphs.map((para, idx) => (
                  <p key={idx} className="whitespace-pre-line">
                    {para}
                  </p>
                ))}
              </div>
            )}
            {buttonLabel && buttonHref && (
              <div className="pt-2">
                {buttonHref.startsWith('/') ? (
                  <button
                    type="button"
                    onClick={() => onNavigate(buttonHref)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl brand-btn-primary text-xs sm:text-sm font-semibold"
                  >
                    <span>{buttonLabel}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <a
                    href={buttonHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => handleLinkClick(e, buttonHref)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl brand-btn-primary text-xs sm:text-sm font-semibold"
                  >
                    <span>{buttonLabel}</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                )}
              </div>
            )}
          </div>
        );

        const mediaBlock = hasImage ? (
          <figure className="space-y-2">
            <div className="rounded-2xl overflow-hidden border theme-border bg-black/5">
              <SafeImage
                src={section.imageUrl}
                alt={section.imageAlt || heading || 'Section image'}
                fallbackTitle={heading || 'Section media'}
                className="w-full h-auto max-h-[380px] object-cover"
              />
            </div>
            {caption && (
              <figcaption className="text-xs theme-text-muted leading-relaxed">
                {caption}
              </figcaption>
            )}
          </figure>
        ) : null;

        const isSplit =
          hasImage && (section.layout === 'split-left' || section.layout === 'split-right');

        return (
          <section
            key={section.id}
            style={customStyle}
            className={`rounded-2xl border theme-border ${
              isValidCmsHex(section.backgroundColor) ? '' : 'theme-surface-solid'
            } ${isValidCmsHex(section.textColor) ? '' : 'theme-text-primary'} px-6 sm:px-8 ${sectionSpacingClass}`}
          >
            {isSplit ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div
                  className={`lg:col-span-6 ${
                    section.layout === 'split-right' ? 'lg:order-1' : 'lg:order-2'
                  }`}
                >
                  {textBlock}
                </div>
                <div
                  className={`lg:col-span-6 ${
                    section.layout === 'split-right' ? 'lg:order-2' : 'lg:order-1'
                  }`}
                >
                  {mediaBlock}
                </div>
              </div>
            ) : section.layout === 'grid' && paragraphs.length > 1 ? (
              <div className="space-y-5">
                {subheading && (
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] brand-text-accent">
                    {subheading}
                  </p>
                )}
                {heading && (
                  <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
                    {heading}
                  </h2>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {paragraphs.map((para, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border theme-border theme-surface-muted p-4 text-sm leading-relaxed"
                    >
                      {para}
                    </div>
                  ))}
                </div>
                {mediaBlock}
                {buttonLabel && buttonHref && (
                  <div className="pt-1">
                    {buttonHref.startsWith('/') ? (
                      <button
                        type="button"
                        onClick={() => onNavigate(buttonHref)}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl brand-btn-primary text-xs sm:text-sm font-semibold"
                      >
                        <span>{buttonLabel}</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    ) : (
                      <a
                        href={buttonHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl brand-btn-primary text-xs sm:text-sm font-semibold"
                      >
                        <span>{buttonLabel}</span>
                        <ArrowRight className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-6">
                {textBlock}
                {mediaBlock}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
};
