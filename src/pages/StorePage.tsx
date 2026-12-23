import React from 'react';
import { ExternalLink, Store } from 'lucide-react';
import { CmsSectionsRenderer, isValidCmsHex } from '../components/CmsSectionsRenderer';
import { SafeImage } from '../components/SharedUI';
import { useLanguage } from '../context/LanguageContext';
import type { CmsPageSnapshot, EcommerceConfig } from '../types';

interface StorePageProps {
  ecommerce: EcommerceConfig;
  onNavigate: (path: string) => void;
  cmsPage?: CmsPageSnapshot;
}

export const StorePage: React.FC<StorePageProps> = ({ ecommerce, onNavigate, cmsPage }) => {
  const { lang, t } = useLanguage();
  const platforms = ecommerce.platforms || [];

  const pageStyle: React.CSSProperties = {};
  if (isValidCmsHex(cmsPage?.backgroundColor)) pageStyle.backgroundColor = cmsPage!.backgroundColor;
  if (isValidCmsHex(cmsPage?.textColor)) pageStyle.color = cmsPage!.textColor;

  const heading =
    (lang === 'bn' ? cmsPage?.titleBn || cmsPage?.titleEn : cmsPage?.titleEn) ||
    ecommerce.sectionTitle ||
    t('আমাদের স্টোরসমূহ', 'Our Stores');
  const subheading =
    (lang === 'bn' ? cmsPage?.subtitleBn || cmsPage?.subtitleEn : cmsPage?.subtitleEn) ||
    ecommerce.sectionSubtitle ||
    t(
      'চায়না থেকে সরাসরি আমদানিকৃত মোবাইল ব্যাকশেল, ডিসপ্লে ও স্পেয়ার পার্টস এবং আমাদের বিশ্বস্ত অনলাইন স্টোরসমূহ।',
      'Direct China-imported mobile back shells, displays, spare parts, and our trusted partner storefronts.',
    );

  return (
    <div style={pageStyle} className="max-w-7xl mx-auto px-6 py-16 space-y-16">
      <header className="space-y-4 max-w-3xl">
        <div className="flex items-center gap-2 text-xs font-medium brand-text-accent">
          <span>{t('ই-কমার্স স্টোর', 'E-Commerce')}</span>
          <span aria-hidden="true">&middot;</span>
          <span>{t('অনলাইন শপ ও প্ল্যাটফর্ম', 'Connected Storefronts')}</span>
        </div>
        <h1 className="font-display text-3xl sm:text-5xl font-bold theme-text-primary tracking-tight text-balance">
          {heading}
        </h1>
        <p className="text-base theme-text-secondary leading-relaxed">
          {subheading}
        </p>
      </header>

      {/* Connected Stores Directory (Clean Store Names, Zero Pill Clutter) */}
      <section className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {platforms.map((plat) => {
            const safeUrl = /^https?:\/\//i.test(plat.storeUrl) ? plat.storeUrl : '#';
            return (
              <a
                key={plat.id}
                href={safeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group rounded-3xl border theme-border theme-surface-solid p-8 flex flex-col justify-between gap-6 hover:border-[var(--brand-accent)] transition-all duration-300 hover:shadow-xl"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="w-12 h-12 rounded-2xl brand-btn-primary flex items-center justify-center shadow-md">
                      <Store className="w-6 h-6" />
                    </span>
                    <span className="font-mono-tabular text-xs font-semibold brand-text-accent">
                      {plat.region}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h2 className="font-display text-2xl font-bold theme-text-primary transition-colors">
                      {plat.name}
                    </h2>
                    <p className="font-mono-tabular text-xs theme-text-muted">
                      {plat.handle}
                    </p>
                  </div>

                  <p className="text-sm theme-text-secondary leading-relaxed">
                    {plat.tagline}
                  </p>
                </div>

                <div className="pt-4 border-t theme-border flex items-center justify-between text-xs font-semibold brand-text-accent">
                  <span>{t('ভিজিট করুন', 'Visit Store')}</span>
                  <ExternalLink className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </a>
            );
          })}
        </div>
      </section>

      {/* China Direct Mobile Back Shells & Parts Import Banner */}
      <section className="rounded-3xl border theme-border theme-surface-solid overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch shadow-lg">
        <div className="lg:col-span-5 aspect-[4/3] lg:aspect-auto theme-surface-muted">
          <SafeImage
            src="/src/assets/images/mobile_parts_backshell_1797104753272.jpg"
            alt="Direct China Imported Mobile Back Shells and Smartphone Spare Parts"
            className="w-full h-full object-cover"
            fallbackTitle="China Mobile Back Shells & Parts"
          />
        </div>
        <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <p className="text-xs font-semibold brand-text-accent">
              {t('চীন থেকে সরাসরি ইমপোর্ট · টেকনিশিয়ান গ্রেড', 'Direct China Import · Technician Grade')}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold theme-text-primary tracking-tight text-balance">
              {t('মোবাইল ব্যাকশেল ও পার্টস সরাসরি চীন থেকে আমদানিকৃত', 'Mobile Back Shells & Parts Imported Directly from China')}
            </h2>
            <p className="text-sm sm:text-base theme-text-secondary leading-relaxed">
              {t(
                'একজন পেশাদার মোবাইল টেকনিশিয়ান হিসেবে আমরা চীন (শেনজেন ও গুয়াংজু) থেকে সরাসরি জেনুইন স্পেসিফিকেশনের মোবাইল ব্যাকশেল, রিয়ার গ্লাস হাউজিং, ওএলইডি ডিসপ্লে, ব্যাটারি এবং রিপেয়ার পার্টস ইমপোর্ট করে থাকি—খুচরা ও পাইকারি মূল্যে।',
                'As a working Mobile Phone Technician, we source and import genuine-spec mobile back shells, rear glass housings, OLED displays, and repair spare parts directly from factories in Shenzhen and Guangzhou, China.',
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-4 border-t theme-border">
            <button
              type="button"
              onClick={() => onNavigate('/contact')}
              className="px-6 py-3 rounded-xl brand-btn-primary text-xs font-semibold transition-colors"
            >
              {t('পাইকারি ও সার্ভিসিং ইনকোয়ারি', 'Wholesale & Repair Inquiry')}
            </button>
          </div>
        </div>
      </section>

      {cmsPage?.sections && cmsPage.sections.length > 0 && (
        <section className="border-t theme-border pt-10">
          <CmsSectionsRenderer
            sections={cmsPage.sections}
            containerWidth={cmsPage.containerWidth}
            defaultSpacing={cmsPage.spacing}
            onNavigate={onNavigate}
          />
        </section>
      )}
    </div>
  );
};
