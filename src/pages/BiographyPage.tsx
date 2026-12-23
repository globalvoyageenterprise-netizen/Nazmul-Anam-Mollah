import React from 'react';
import { Award, Briefcase, Compass, Globe, GraduationCap, Youtube } from 'lucide-react';
import { CmsSectionsRenderer, isValidCmsHex } from '../components/CmsSectionsRenderer';
import { SafeImage } from '../components/SharedUI';
import { useLanguage } from '../context/LanguageContext';
import type {
  BiographyConfig,
  CmsPageSnapshot,
  HomepageConfig,
  SiteMainConfig,
  SkillItem,
} from '../types';

interface BiographyPageProps {
  biography: BiographyConfig;
  homepage: HomepageConfig;
  mainConfig: SiteMainConfig;
  skills: SkillItem[];
  onNavigate: (path: string) => void;
  cmsPage?: CmsPageSnapshot;
}

function renderSocialIcon(platform: string) {
  const p = platform.toLowerCase();
  if (p.includes('facebook')) {
    return (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
        <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.6V4.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V11H7.5v3h2.8v8h3.2z" />
      </svg>
    );
  }
  if (p.includes('linkedin')) {
    return (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
        <path d="M6.9 8.5H3.6V20h3.3V8.5zM5.2 3.5a1.9 1.9 0 1 0 0 3.8 1.9 1.9 0 0 0 0-3.8zM20.4 13.1c0-3.2-1.7-4.8-4.1-4.8-1.9 0-2.7 1-3.2 1.8V8.5H9.9V20h3.3v-5.7c0-1.5.3-3 2.1-3 1.8 0 1.8 1.7 1.8 3.1V20h3.3v-6.9z" />
      </svg>
    );
  }
  if (p.includes('github')) {
    return (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
        <path d="M12 .5a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2.2c-3.3.7-4-1.4-4-1.4-.5-1.4-1.3-1.8-1.3-1.8-1.1-.7.1-.7.1-.7 1.2.1 1.9 1.2 1.9 1.2 1.1 1.9 2.9 1.3 3.6 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.4 11.4 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.6 1.7.2 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.7-2.8 5.7-5.5 6 .4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .5z" />
      </svg>
    );
  }
  if (p.includes('instagram')) {
    return (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current" strokeWidth="2" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  if (p.includes('youtube')) {
    return <Youtube className="w-4 h-4" aria-hidden="true" />;
  }
  if (p.includes('telegram')) {
    return (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
        <path d="M21.9 4.6 18.7 19.8c-.2 1-.9 1.3-1.8.8l-5-3.7-2.4 2.3c-.3.3-.5.5-1 .5l.4-5.1L18.2 6c.4-.4-.1-.6-.6-.2L6.1 13.1l-4.9-1.5c-1-.3-1.1-1 .2-1.5l19.1-7.4c.9-.3 1.7.2 1.4 1.9z" />
      </svg>
    );
  }
  return <Globe className="w-4 h-4" aria-hidden="true" />;
}

export const BiographyPage: React.FC<BiographyPageProps> = ({
  biography,
  homepage,
  mainConfig,
  skills,
  onNavigate,
  cmsPage,
}) => {
  const { lang, t } = useLanguage();
  const safeSocialLinks = (mainConfig.socialLinks || []).filter((l) =>
    /^https?:\/\//i.test(l.url || ''),
  );

  const introText = lang === 'bn' ? biography.introBn || biography.intro : biography.intro;
  const profBg =
    lang === 'bn'
      ? biography.professionalBackgroundBn || biography.professionalBackground
      : biography.professionalBackground;
  const eduBg =
    lang === 'bn'
      ? biography.educationalBackgroundBn || biography.educationalBackground
      : biography.educationalBackground;
  const philosophyText =
    lang === 'bn' ? biography.philosophyBn || biography.philosophy : biography.philosophy;
  const visionText =
    lang === 'bn' ? biography.visionBn || biography.vision : biography.vision;

  const pageStyle: React.CSSProperties = {};
  if (isValidCmsHex(cmsPage?.backgroundColor)) pageStyle.backgroundColor = cmsPage!.backgroundColor;
  if (isValidCmsHex(cmsPage?.textColor)) pageStyle.color = cmsPage!.textColor;

  return (
    <div style={pageStyle} className="max-w-5xl mx-auto px-6 py-16 space-y-16">
      {/* Header & Portrait */}
      <header className="grid grid-cols-1 md:grid-cols-12 gap-10 items-center">
        <div className="md:col-span-7 space-y-5">
          <div className="flex items-center gap-2 text-xs font-medium brand-text-accent">
            <span>{t('বায়োগ্রাফি', 'Biography')}</span>
            <span aria-hidden="true">&middot;</span>
            <span>{t('ব্যক্তিগত ও পেশাগত পরিচিতি', 'Personal & Professional Profile')}</span>
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-bold theme-text-primary tracking-tight text-balance">
            {homepage.heroName}
          </h1>
          <p className="text-base sm:text-lg theme-text-secondary leading-relaxed">
            {introText}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('/portfolio')}
              className="px-5 py-2.5 rounded-xl brand-btn-primary text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              {t('পোর্টফোলিও দেখুন', 'View Portfolio')}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/contact')}
              className="px-5 py-2.5 rounded-xl brand-btn-secondary text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              {t('সরাসরি যোগাযোগ করুন', 'Connect Directly')}
            </button>
          </div>

          {safeSocialLinks.length > 0 && (
            <div className="pt-3 space-y-2">
              <p className="text-xs font-semibold theme-text-muted">
                {t('সোশ্যাল প্ল্যাটফর্মে যুক্ত হোন', 'Connect on Social Platforms')}
              </p>
              <div className="flex flex-wrap items-center gap-2.5">
                {safeSocialLinks.map((link) => (
                  <a
                    key={link.platform + link.url}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={link.label || link.platform}
                    title={link.label || link.platform}
                    className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border theme-border theme-surface-solid text-xs font-semibold theme-text-primary hover:border-[var(--brand-accent)] transition-colors"
                  >
                    <span className="brand-text-accent">{renderSocialIcon(link.platform)}</span>
                    <span>{link.label || link.platform}</span>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="md:col-span-5">
          <div className="aspect-[4/5] rounded-3xl overflow-hidden border theme-border bg-black shadow-xl">
            <SafeImage
              src={homepage.heroImage}
              alt={homepage.heroName}
              className="w-full h-full object-cover object-top bg-black"
              fallbackTitle={homepage.heroName}
            />
          </div>
        </div>
      </header>

      {/* Professional & Educational Narrative */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8 border-t theme-border pt-12">
        <div className="space-y-3">
          <h2 className="font-display text-xl font-bold theme-text-primary">
            {t('০১. পেশাগত পটভূমি', '01. Professional Background')}
          </h2>
          <p className="text-sm sm:text-base theme-text-secondary leading-relaxed">
            {profBg}
          </p>
        </div>
        <div className="space-y-3">
          <h2 className="font-display text-xl font-bold theme-text-primary">
            {t('০২. শিক্ষাগত ভিত্তি', '02. Educational Foundation')}
          </h2>
          <p className="text-sm sm:text-base theme-text-secondary leading-relaxed">
            {eduBg}
          </p>
        </div>
      </section>

      {/* Philosophy & Vision */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl border theme-border theme-surface p-7 space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-semibold brand-text-accent">
            <Compass className="w-4 h-4" />
            <span>{t('ব্যক্তিগত দর্শন', 'Personal Philosophy')}</span>
          </div>
          <p className="text-base theme-text-primary leading-relaxed font-medium">
            &ldquo;{philosophyText}&rdquo;
          </p>
        </div>
        <div className="rounded-2xl border theme-border theme-surface p-7 space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-semibold brand-text-accent">
            <Award className="w-4 h-4" />
            <span>{t('দীর্ঘমেয়াদী লক্ষ্য', 'Long-Term Vision')}</span>
          </div>
          <p className="text-base theme-text-secondary leading-relaxed">
            {visionText}
          </p>
        </div>
      </section>

      {/* Mobile Technician Practice & China Mobile Parts Import */}
      <section className="space-y-6 border-t theme-border pt-12">
        <div className="space-y-2 max-w-3xl">
          <h2 className="font-display text-2xl font-bold theme-text-primary">
            {t(
              '০৩. মোবাইল ফোন ও সফটওয়্যার টেকনিশিয়ান · চায়না পার্টস আমদানি',
              '03. Mobile Hardware & Software Technician · China Parts Import',
            )}
          </h2>
          <p className="text-sm sm:text-base theme-text-secondary leading-relaxed">
            {t(
              'স্মার্টফোন হার্ডওয়্যার ও সফটওয়্যার সার্ভিসিংয়ের পাশাপাশি সরাসরি চায়না থেকে মোবাইলের ব্যাকশেল ও পার্টস আমদানি।',
              'Hands-on smartphone diagnostics and software servicing paired with direct China supply-chain sourcing for mobile repair parts.',
            )}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-2xl border theme-border theme-surface overflow-hidden flex flex-col">
            <div className="aspect-[16/10] theme-surface-muted">
              <SafeImage
                src="/src/assets/images/mobile_repair_bench_1797104754163.jpg"
                alt={t('মোবাইল হার্ডওয়্যার ও সফটওয়্যার ল্যাব', 'Mobile Phone Hardware and Software Repair Lab')}
                className="w-full h-full object-cover"
                fallbackTitle={t('মোবাইল রিপেয়ার ওয়ার্কবেঞ্চ', 'Mobile Repair Workbench')}
              />
            </div>
            <div className="p-6 space-y-2.5">
              <p className="text-xs font-semibold brand-text-accent">
                {t('ফোন হার্ডওয়্যার ও সফটওয়্যার বিশেষজ্ঞ', 'Phone Hardware & Software Specialist')}
              </p>
              <h3 className="font-display text-lg font-bold theme-text-primary">
                {t('স্মার্টফোন বোর্ড ডায়াগনস্টিকস ও সফটওয়্যার সার্ভিসিং', 'Smartphone Board Diagnostics & Software Servicing')}
              </h3>
              <p className="text-sm theme-text-secondary leading-relaxed">
                {t(
                  'মোবাইল ফোনের হার্ডওয়্যার মেরামত, ডিসপ্লে ও চার্জিং আইসি পরিবর্তন, Android/iOS ফার্মওয়্যার ফ্ল্যাশিং, OS রিকভারি এবং জটিল সফটওয়্যার সমস্যার নির্ভরযোগ্য সমাধান।',
                  'Dedicated service covering mobile hardware repair, display and charging IC replacement, Android and iOS firmware flashing, OS recovery, bootloader fixes, and deep software troubleshooting.',
                )}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border theme-border theme-surface overflow-hidden flex flex-col">
            <div className="aspect-[16/10] theme-surface-muted">
              <SafeImage
                src="/src/assets/images/mobile_parts_backshell_1797104753272.jpg"
                alt={t('চীন থেকে আমদানিকৃত মোবাইল ব্যাকশেল ও পার্টস', 'Direct China Imported Mobile Back Shells and Spare Parts')}
                className="w-full h-full object-cover"
                fallbackTitle={t('চায়না মোবাইল পার্টস আমদানি', 'China Mobile Parts Import')}
              />
            </div>
            <div className="p-6 space-y-2.5">
              <p className="text-xs font-semibold brand-text-accent">
                {t('সরাসরি চায়না সোর্সিং ও হোলসেল', 'Direct China Sourcing & Wholesale')}
              </p>
              <h3 className="font-display text-lg font-bold theme-text-primary">
                {t('চীন থেকে মোবাইলের ব্যাকশেল ও পার্টস আমদানি', 'Mobile Back Shells & Spare Parts Imported from China')}
              </h3>
              <p className="text-sm theme-text-secondary leading-relaxed">
                {t(
                  'আমরা সরাসরি চায়নার বিশ্বস্ত ফ্যাক্টরি থেকে অরিজিনাল-গ্রেড মোবাইল ব্যাকশেল, রিয়ার গ্লাস হাউজিং, মিড-ফ্রেম, OLED/LCD ডিসপ্লে, ব্যাটারি এবং চার্জিং ফ্লেক্স ও পার্টস আমদানি করি।',
                  'We import original-grade mobile back shells, rear glass housings, mid-frames, OLED/LCD displays, batteries, charging flexes, and IC components directly from trusted suppliers in China for technicians and retail buyers.',
                )}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Career Journey & Professional Experience */}
      <section className="space-y-6 border-t theme-border pt-12">
        <div className="flex items-center gap-2">
          <Briefcase className="w-5 h-5 brand-text-accent" />
          <h2 className="font-display text-2xl font-bold theme-text-primary">
            {t('কর্মজীবন ও পেশাগত অভিজ্ঞতা', 'Career Journey & Experience')}
          </h2>
        </div>

        <div className="divide-y theme-border border rounded-2xl theme-surface">
          {biography.careerJourney.map((job) => (
            <div key={job.id} className="p-6 grid grid-cols-1 md:grid-cols-12 gap-4 theme-border">
              <div className="md:col-span-4 space-y-1">
                <p className="font-mono-tabular text-xs font-semibold brand-text-accent">
                  {job.period}
                </p>
                <p className="text-sm font-semibold theme-text-primary">
                  {job.organization}
                </p>
                <p className="text-xs theme-text-muted">{job.location}</p>
              </div>
              <div className="md:col-span-8 space-y-1.5">
                <h3 className="font-display text-base font-bold theme-text-primary">
                  {job.role}
                </h3>
                <p className="text-sm theme-text-secondary leading-relaxed">
                  {job.summary}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Educational Timeline */}
      <section className="space-y-6 border-t theme-border pt-12">
        <div className="flex items-center gap-2">
          <GraduationCap className="w-5 h-5 brand-text-accent" />
          <h2 className="font-display text-2xl font-bold theme-text-primary">
            {t('শিক্ষাগত যোগ্যতা', 'Academic Credentials')}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {biography.educationList.map((edu) => (
            <div
              key={edu.id}
              className="rounded-2xl border theme-border theme-surface p-6 space-y-2"
            >
              <p className="font-mono-tabular text-xs font-semibold brand-text-accent">
                {edu.period}
              </p>
              <h3 className="font-display text-base font-bold theme-text-primary">
                {edu.degree}
              </h3>
              <p className="text-sm font-medium theme-text-secondary">
                {edu.institution}
              </p>
              <p className="text-xs theme-text-muted leading-relaxed pt-1">
                {edu.highlight}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Core Expertise & Interests */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8 border-t theme-border pt-12">
        <div className="space-y-4">
          <h2 className="font-display text-xl font-bold theme-text-primary">
            {t('মূল দক্ষতা ও ক্ষেত্রসমূহ', 'Core Disciplines')}
          </h2>
          <ul className="space-y-2 text-sm theme-text-secondary">
            {skills.slice(0, 8).map((s) => (
              <li
                key={s.id}
                className="flex items-center justify-between py-1.5 border-b theme-border"
              >
                <span>{s.name}</span>
                <span className="font-mono-tabular text-xs brand-text-accent">
                  {s.proficiency}%
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-4">
          <h2 className="font-display text-xl font-bold theme-text-primary">
            {t('আগ্রহ ও গবেষণা কার্যক্রম', 'Interests & Research Activities')}
          </h2>
          <ul className="space-y-2 text-sm theme-text-secondary">
            {biography.interests.map((interest) => (
              <li
                key={interest}
                className="py-1.5 border-b theme-border"
              >
                {interest}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {cmsPage?.sections && cmsPage.sections.length > 0 && (
        <section className="border-t theme-border pt-12">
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
