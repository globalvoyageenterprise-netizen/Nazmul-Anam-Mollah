import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Moon,
  Sparkles,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { CmsSectionsRenderer, isValidCmsHex } from '../components/CmsSectionsRenderer';
import { SafeImage, TypingRoles } from '../components/SharedUI';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { DEFAULT_SERVICES } from '../data/seedData';
import { TRANSLATIONS, pickText } from '../i18n/translations';
import type {
  BlogPostItem,
  CmsPageSnapshot,
  HomepageConfig,
  ProjectItem,
  ServiceItem,
  SiteMainConfig,
  SkillItem,
} from '../types';

interface HomePageProps {
  onNavigate: (path: string) => void;
  mainConfig: SiteMainConfig;
  homepage: HomepageConfig;
  projects: ProjectItem[];
  skills: SkillItem[];
  posts: BlogPostItem[];
  cmsPage?: CmsPageSnapshot;
}

export const HomePage: React.FC<HomePageProps> = ({
  onNavigate,
  mainConfig,
  homepage,
  projects,
  skills,
  posts,
  cmsPage,
}) => {
  const { lang, t } = useLanguage();
  const { accent } = useTheme();
  const slides =
    homepage.coverSlides && homepage.coverSlides.length > 0
      ? homepage.coverSlides
      : [
          {
            id: 'default_slide',
            title: homepage.heroName,
            caption: homepage.heroTagline,
            imageUrl: '/assets/brand/nazmul-anam-mollah-smartphone-website-it-services.jpeg',
          },
        ];

  const [activeSlide, setActiveSlide] = useState(0);
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  useEffect(() => {
    if (!selectedService) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedService(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedService]);

  const currentSlide = slides[activeSlide % slides.length] || slides[0];
  const featuredProjects = projects.filter((p) => p.featured).slice(0, 3);
  const displayProjects = featuredProjects.length > 0 ? featuredProjects : projects.slice(0, 3);

  // Prioritize fresh IT News & most recently published featured articles
  const featuredPosts = useMemo(() => {
    return [...posts]
      .filter((p) => p.status === 'published')
      .sort((a, b) => {
        const aNews =
          a.postType === 'news' || a.category.toLowerCase().includes('news') ? 1 : 0;
        const bNews =
          b.postType === 'news' || b.category.toLowerCase().includes('news') ? 1 : 0;
        if (bNews !== aNews) return bNews - aNews;
        const aDate = a.publishedAt || '';
        const bDate = b.publishedAt || '';
        if (bDate !== aDate) return bDate.localeCompare(aDate);
        return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
      })
      .slice(0, 3);
  }, [posts]);

  const availableServices = useMemo(() => {
    return homepage.services && homepage.services.length > 0
      ? homepage.services
      : DEFAULT_SERVICES;
  }, [homepage.services]);

  const topSkills = skills.slice(0, 6);

  const activeRoles =
    lang === 'bn' && homepage.heroRolesBn && homepage.heroRolesBn.length > 0
      ? homepage.heroRolesBn
      : homepage.heroRoles;

  const localizedTagline =
    lang === 'bn'
      ? homepage.heroTaglineBn || homepage.heroTagline
      : homepage.heroTagline;

  const localizedIntro =
    lang === 'bn' ? homepage.heroIntroBn || homepage.heroIntro : homepage.heroIntro;

  const extraCmsSections = useMemo(() => {
    return (cmsPage?.sections || []).filter((s) => s.id !== 'sec_home_focus');
  }, [cmsPage?.sections]);

  const wrapperStyle: React.CSSProperties = {};
  if (isValidCmsHex(cmsPage?.backgroundColor)) wrapperStyle.backgroundColor = cmsPage!.backgroundColor;
  if (isValidCmsHex(cmsPage?.textColor)) wrapperStyle.color = cmsPage!.textColor;

  return (
    <div style={wrapperStyle} className="relative overflow-hidden">
      {/* Hero Cover Slider & Passport Profile Section */}
      <section className="relative max-w-7xl mx-auto px-6 pt-8 pb-16 lg:pt-10 lg:pb-20 space-y-8">
        {/* Tasteful Seasonal Greeting ONLY on New Year Special or Ramadan Special Themes */}
        {(accent === 'new-year-special' || accent === 'ramadan-special') && (
          <div className="rounded-2xl border theme-border-strong theme-surface backdrop-blur-xl px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-xl brand-bg-soft flex items-center justify-center shrink-0">
                {accent === 'ramadan-special' ? (
                  <Moon className="w-4 h-4" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
              </span>
              <div>
                <p className="font-display text-sm font-bold brand-text-accent">
                  {accent === 'ramadan-special'
                    ? pickText(lang, TRANSLATIONS.greetings.ramadanTitle)
                    : pickText(lang, TRANSLATIONS.greetings.newYearTitle)}
                </p>
                <p className="text-xs theme-text-secondary">
                  {accent === 'ramadan-special'
                    ? pickText(lang, TRANSLATIONS.greetings.ramadanSubtitle)
                    : pickText(lang, TRANSLATIONS.greetings.newYearSubtitle)}
                </p>
              </div>
            </div>
            <span className="text-[11px] font-mono-tabular theme-text-muted">
              {homepage.heroName}
            </span>
          </div>
        )}

        {/* Cover Photo Slider */}
        <div className="relative rounded-3xl overflow-hidden border theme-border-strong bg-[#031926] aspect-[16/9] max-h-[680px] w-full shadow-xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentSlide.id || activeSlide}
              initial={{ opacity: 0.35, scale: 1.01 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0.35 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0"
            >
              <SafeImage
                src={currentSlide.imageUrl}
                alt={currentSlide.title}
                loading="eager"
                className="w-full h-full object-cover object-center"
                fallbackTitle={currentSlide.title}
              />
              {!currentSlide.imageUrl?.includes('/assets/brand/') && (
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-slate-950/15" />
              )}
            </motion.div>
          </AnimatePresence>

          {/* Cover Caption (hidden on graphic banners that already contain baked-in titles) */}
          {!currentSlide.imageUrl?.includes('/assets/brand/') && (
            <div className="absolute bottom-6 left-6 right-28 sm:left-8 sm:bottom-8 z-10 text-white max-w-xl">
              <p className="font-display text-lg sm:text-2xl font-bold tracking-tight text-white">
                {currentSlide.title}
              </p>
              <p className="text-xs sm:text-sm text-slate-200 mt-1 line-clamp-2">
                {currentSlide.caption}
              </p>
            </div>
          )}

          {/* Slider Prev / Next & Indicators */}
          {slides.length > 1 && (
            <div className="absolute bottom-6 right-6 z-10 flex items-center gap-2">
              <button
                type="button"
                aria-label={t('আগের কভার স্লাইড', 'Previous cover slide')}
                onClick={() =>
                  setActiveSlide((prev) => (prev - 1 + slides.length) % slides.length)
                }
                className="w-9 h-9 rounded-xl bg-slate-950/70 hover:bg-slate-950/95 text-white border border-white/25 flex items-center justify-center backdrop-blur-md transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label={t('পরের কভার স্লাইড', 'Next cover slide')}
                onClick={() => setActiveSlide((prev) => (prev + 1) % slides.length)}
                className="w-9 h-9 rounded-xl bg-slate-950/70 hover:bg-slate-950/95 text-white border border-white/25 flex items-center justify-center backdrop-blur-md transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {slides.length > 1 && (
            <div className="absolute top-5 right-6 z-10 flex items-center gap-1.5">
              {slides.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  aria-label={t(`স্লাইড ${idx + 1}`, `Go to cover slide ${idx + 1}`)}
                  onClick={() => setActiveSlide(idx)}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === activeSlide
                      ? 'w-7 bg-white'
                      : 'w-2 bg-white/45 hover:bg-white/75'
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        {/* Identity Row with Passport-Size Personal Photo + Intro */}
        <div className="rounded-3xl border theme-border theme-surface backdrop-blur-xl p-6 sm:p-8 lg:p-10">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
              {/* Passport-Size Personal Photo Frame */}
              <div className="shrink-0">
                <div className="w-28 h-36 sm:w-32 sm:h-40 rounded-2xl overflow-hidden border-2 theme-border-strong shadow-lg bg-black">
                  <SafeImage
                    src={homepage.heroImage}
                    alt={`${homepage.heroName} — ${t('পাসপোর্ট পোর্ট্রেট', 'Passport Portrait')}`}
                    loading="eager"
                    className="w-full h-full object-cover object-top bg-black"
                    fallbackTitle={homepage.heroName}
                  />
                </div>
              </div>

              <div className="space-y-3 max-w-2xl">
                <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.85rem] font-bold tracking-tight leading-[1.1] theme-text-primary text-balance">
                  {homepage.heroName}
                </h1>

                <div className="text-base sm:text-lg font-medium min-h-[1.75rem]">
                  <TypingRoles roles={activeRoles} />
                </div>

                <p className="text-sm sm:text-base theme-text-secondary leading-relaxed">
                  {localizedTagline} {localizedIntro}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => onNavigate('/portfolio')}
                    className="brand-btn-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>{t('পোর্টফোলিও দেখুন', 'Explore Portfolio')}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('/biography')}
                    className="brand-btn-secondary inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                  >
                    <BookOpen className="w-4 h-4 brand-text-accent" />
                    <span>{t('বায়োগ্রাফি পড়ুন', 'Read Biography')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('/contact')}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl theme-text-secondary hover:opacity-80 text-sm font-semibold transition-opacity whitespace-nowrap shrink-0"
                  >
                    <span>{t('যোগাযোগ করুন', 'Contact Me')}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Location & Core Practice Summary */}
            <div className="lg:self-start shrink-0 space-y-1.5 text-left lg:text-right">
              <p className="text-xs font-semibold brand-text-accent">
                {t('মোবাইল হার্ডওয়্যার ও সফটওয়্যার ল্যাব', 'Mobile Hardware & Software Lab')}
              </p>
              <p className="text-xs font-medium theme-text-secondary">
                {t('চায়না থেকে মোবাইল ব্যাকশেল ও পার্টস আমদানি', 'China Mobile Back Shells & Parts Import')}
              </p>
              <p className="text-xs theme-text-muted pt-0.5">
                {mainConfig.location}
              </p>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Animated Statistics Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 border theme-border rounded-2xl theme-surface backdrop-blur-md divide-y lg:divide-y-0 lg:divide-x">
          {homepage.stats.map((stat, idx) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: idx * 0.06 }}
              className="p-6 theme-border"
            >
              <p className="font-mono-tabular text-3xl sm:text-4xl font-bold theme-text-primary tracking-tight">
                {stat.value}
              </p>
              <p className="text-sm font-semibold theme-text-secondary mt-1">
                {stat.label}
              </p>
              <p className="text-xs theme-text-muted mt-0.5">{stat.unit}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Featured Portfolio Work — Uniform 3-Column Banner Geometry */}
      <section className="border-t theme-border py-20 theme-surface">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold brand-text-accent mb-2">
                {t('০১. নির্বাচিত প্রজেক্টসমূহ', '01. Selected Case Studies')}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold theme-text-primary tracking-tight text-balance">
                {t('বিশেষ পোর্টফোলিও কাজ', 'Featured Portfolio Work')}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/portfolio')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold brand-text-accent hover:underline whitespace-nowrap shrink-0"
            >
              <span>{t('সব প্রজেক্ট দেখুন', 'View All Projects')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {displayProjects.map((project) => (
              <article
                key={project.id}
                onClick={() => onNavigate(`/portfolio/${project.slug}`)}
                className="group cursor-pointer rounded-2xl border theme-border theme-surface-solid overflow-hidden hover:border-[var(--brand-accent)] transition-all duration-200 flex flex-col"
              >
                <div className="w-full aspect-[16/10] overflow-hidden theme-surface-muted shrink-0">
                  <SafeImage
                    src={project.featuredImage}
                    alt={project.title}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    fallbackTitle={project.title}
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs theme-text-muted mb-2">
                      <span className="font-medium brand-text-accent">{project.category}</span>
                      <span aria-hidden="true">&middot;</span>
                      <span className="font-mono-tabular">{project.completionDate}</span>
                    </div>
                    <h3 className="font-display text-lg font-semibold theme-text-primary transition-colors">
                      {project.title}
                    </h3>
                    <p className="text-sm theme-text-secondary mt-2 leading-relaxed line-clamp-3">
                      {project.summary}
                    </p>
                  </div>
                  {project.impactMetric && (
                    <p className="text-xs font-semibold brand-text-accent pt-3 border-t theme-border">
                      {project.impactMetric}
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Skills & Achievements Split */}
      <section className="border-t theme-border py-20">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-6 space-y-6">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold brand-text-accent mb-2">
                  {t('০২. মূল দক্ষতা', '02. Core Capabilities')}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold theme-text-primary tracking-tight">
                  {t('দক্ষতা ও অভিজ্ঞতা', 'Skills & Expertise')}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/skills')}
                className="text-sm font-semibold brand-text-accent hover:underline whitespace-nowrap shrink-0"
              >
                {t('সম্পূর্ণ তালিকা', 'Full Matrix')}
              </button>
            </div>

            <div className="space-y-5 pt-2">
              {topSkills.map((skill) => (
                <div key={skill.id} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold theme-text-primary">
                      {skill.name}
                    </span>
                    <span className="font-mono-tabular text-xs font-semibold brand-text-accent">
                      {skill.proficiency}%
                    </span>
                  </div>
                  <div className="h-2 rounded-full theme-surface-muted overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${skill.proficiency}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                      className="h-full rounded-full brand-gradient-bar"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 space-y-6">
            <div>
              <p className="text-xs font-semibold brand-text-accent mb-2">
                {t('০৩. স্বীকৃতি ও অর্জন', '03. Recognition & Milestones')}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold theme-text-primary tracking-tight">
                {t('পেশাগত অর্জনসমূহ', 'Professional Achievements')}
              </h2>
            </div>

            <div className="divide-y theme-border border rounded-2xl theme-surface-solid">
              {homepage.achievements.map((item) => (
                <div key={item.id} className="p-5 flex gap-4 theme-border">
                  <div className="shrink-0 w-10 h-10 rounded-xl brand-bg-soft flex items-center justify-center">
                    <Award className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs theme-text-muted">
                      <span className="font-mono-tabular font-semibold brand-text-accent">
                        {item.year}
                      </span>
                      <span aria-hidden="true">&middot;</span>
                      <span>{item.organization}</span>
                    </div>
                    <h3 className="font-display text-base font-semibold theme-text-primary mt-0.5">
                      {item.title}
                    </h3>
                    <p className="text-sm theme-text-secondary mt-1 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Verified Client Outcomes — Enterprise Name, Designation & Executive Portrait */}
      <section className="border-t theme-border py-20 theme-surface">
        <div className="max-w-7xl mx-auto px-6">
          <div className="mb-10 max-w-2xl">
            <p className="text-xs font-semibold brand-text-accent mb-2">
              {t('০৪. ক্লায়েন্ট মতামত', '04. Enterprise Perspectives')}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold theme-text-primary tracking-tight">
              {t('গ্রাহকদের যাচাইকৃত অভিজ্ঞতা', 'Verified Client Outcomes')}
            </h2>
            <p className="text-sm theme-text-secondary mt-2 leading-relaxed">
              {t(
                'শীর্ষ প্রযুক্তি ও বাণিজ্যিক প্রতিষ্ঠানের নেতৃত্বস্থানীয় ক্লায়েন্টদের বাস্তব অভিজ্ঞতা ও ফলাফল।',
                'Direct feedback from leaders at growing technology and enterprise organizations.',
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {homepage.testimonials.map((item) => {
              const initials = item.name
                .split(/\s+/)
                .map((w) => w[0])
                .join('')
                .slice(0, 2)
                .toUpperCase();
              return (
                <blockquote
                  key={item.id}
                  className="rounded-2xl border theme-border theme-surface-solid p-6 flex flex-col justify-between space-y-6"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-3 pb-4 border-b theme-border">
                      <div className="flex items-center gap-2 min-w-0">
                        <Building2 className="w-4 h-4 brand-text-accent shrink-0" />
                        <span className="font-display text-sm font-bold theme-text-primary truncate">
                          {item.organization}
                        </span>
                      </div>
                      <span className="text-[11px] font-mono-tabular font-semibold brand-text-accent shrink-0">
                        {item.companyLogoText || item.organization.slice(0, 6).toUpperCase()}
                      </span>
                    </div>

                    <p className="text-sm theme-text-secondary leading-relaxed">
                      &ldquo;{item.quote}&rdquo;
                    </p>
                  </div>

                  <footer className="pt-4 border-t theme-border space-y-3">
                    <p className="text-xs font-semibold brand-text-accent">{item.outcome}</p>
                    <div className="flex items-center gap-3.5">
                      {item.avatarUrl ? (
                        <div className="w-12 h-12 rounded-full overflow-hidden border-2 theme-border-strong shrink-0 theme-surface-muted">
                          <SafeImage
                            src={item.avatarUrl}
                            alt={`${item.name}, ${item.role} at ${item.organization}`}
                            className="w-full h-full object-cover object-top"
                            fallbackTitle={initials}
                          />
                        </div>
                      ) : (
                        <div className="w-12 h-12 rounded-full border-2 theme-border-strong brand-bg-soft flex items-center justify-center font-display text-sm font-bold shrink-0">
                          {initials}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="font-display text-sm font-bold theme-text-primary truncate">
                          {item.name}
                        </p>
                        <p className="text-xs font-medium theme-text-secondary truncate">
                          {item.role}
                        </p>
                        <p className="text-xs theme-text-muted truncate">
                          {item.organization}
                        </p>
                      </div>
                    </div>
                  </footer>
                </blockquote>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Blog Articles — Latest IT News & Research */}
      <section className="border-t theme-border py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold brand-text-accent mb-2">
                {t('০৫. সর্বশেষ আইটি নিউজ ও ব্লগ', '05. Latest IT News & Journal')}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold theme-text-primary tracking-tight">
                {t('নির্বাচিত ব্লগ আর্টিকেল ও আইটি নিউজ', 'Featured Blog Articles')}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/blog')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold brand-text-accent hover:underline whitespace-nowrap shrink-0"
            >
              <span>{t('সব নিউজ ও আর্টিকেল পড়ুন', 'Read All Articles')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredPosts.map((post) => {
              const title =
                lang === 'bn' ? post.titleBn || post.title : post.titleEn || post.title;
              const excerpt =
                lang === 'bn' ? post.excerptBn || post.excerpt : post.excerptEn || post.excerpt;
              const category =
                lang === 'bn' ? post.categoryBn || post.category : post.categoryEn || post.category;
              return (
                <article
                  key={post.id}
                  onClick={() => onNavigate(`/blog/${post.slug}`)}
                  className="group cursor-pointer rounded-2xl border theme-border theme-surface-solid overflow-hidden hover:border-[var(--brand-accent)] transition-all duration-200 flex flex-col"
                >
                  <div className="w-full aspect-[16/10] overflow-hidden theme-surface-muted shrink-0">
                    <SafeImage
                      src={post.featuredImage}
                      alt={post.imageAlt || title}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                      fallbackTitle={title}
                    />
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between space-y-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs theme-text-muted mb-2">
                        <span className="font-semibold brand-text-accent">{category}</span>
                        <span aria-hidden="true">&middot;</span>
                        <span className="font-mono-tabular">
                          {post.readingTimeMinutes} {t('মিনিট পাঠ', 'min read')}
                        </span>
                      </div>
                      <h3 className="font-display text-lg font-semibold theme-text-primary transition-colors leading-snug">
                        {title}
                      </h3>
                      <p className="text-sm theme-text-secondary mt-2 line-clamp-3 leading-relaxed">
                        {excerpt}
                      </p>
                    </div>
                    <div className="flex items-center justify-between text-xs theme-text-muted pt-3 border-t theme-border">
                      <span>{post.publishedAt}</span>
                      <span className="inline-flex items-center gap-1 font-semibold brand-text-accent">
                        <span>{t('পড়ুন', 'Read')}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Integrated Digital Craft & Hardware Precision — Available Services with Rotating Circular Badges */}
      <section className="border-t theme-border py-20 theme-surface">
        <div className="max-w-7xl mx-auto px-6 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-semibold brand-text-accent">
                {t('০৬. আমাদের উপলব্ধ সেবাসমূহ', '06. Available Services')}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold theme-text-primary tracking-tight text-balance">
                {t(
                  'ডিজিটাল প্রযুক্তি ও হার্ডওয়্যার দক্ষতার সমন্বয়',
                  'Integrated Digital Craft & Hardware Precision',
                )}
              </h2>
              <p className="text-sm theme-text-secondary leading-relaxed">
                {t(
                  'ওয়েব ডেভেলপমেন্ট, সাইবারসিকিউরিটি, ইউআই/ইউএক্স ডিজাইন, স্মার্টফোন হার্ডওয়্যার-সফটওয়্যার রিপেয়ার এবং চায়না পার্টস আমদানি—যেকোনো সেবার বিস্তারিত জানতে নিচের এক্সপ্লোর বাটনে ক্লিক করুন।',
                  'Explore every service available right now across web engineering, security audits, brand design, smartphone hardware diagnostics, firmware recovery, and direct China spare parts sourcing.',
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/contact')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold brand-text-accent hover:underline whitespace-nowrap shrink-0"
            >
              <span>{t('কাস্টম কোটেশন নিন', 'Request Consultation')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {availableServices.map((service) => {
              const title = lang === 'bn' ? service.titleBn || service.titleEn : service.titleEn;
              const category =
                lang === 'bn' ? service.categoryBn || service.categoryEn : service.categoryEn;
              const summary =
                lang === 'bn' ? service.summaryBn || service.summaryEn : service.summaryEn;
              const turnaround =
                lang === 'bn' ? service.turnaroundBn || service.turnaroundEn : service.turnaroundEn;
              const ctaLabel =
                lang === 'bn'
                  ? service.ctaLabelBn || 'বিস্তারিত দেখুন'
                  : service.ctaLabelEn || 'Explore Service';

              return (
                <article
                  key={service.id}
                  className="group rounded-2xl border theme-border theme-surface-solid p-6 flex flex-col justify-between space-y-5 hover:border-[var(--brand-accent)] transition-colors duration-200"
                >
                  <div className="space-y-4">
                    <div className="flex items-center gap-4">
                      {/* Animated Rotating Circular Service Image */}
                      <div className="relative w-14 h-14 shrink-0">
                        <div className="w-14 h-14 rounded-full p-0.5 border-2 theme-border-strong overflow-hidden theme-surface-muted shadow-sm">
                          <SafeImage
                            src={service.imageUrl}
                            alt={title}
                            className="w-full h-full rounded-full object-cover animate-service-spin"
                            fallbackTitle={title.slice(0, 2).toUpperCase()}
                          />
                        </div>
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold brand-text-accent truncate">
                          {category}
                        </p>
                        <h3 className="font-display text-base font-bold theme-text-primary leading-snug">
                          {title}
                        </h3>
                      </div>
                    </div>

                    <p className="text-sm theme-text-secondary leading-relaxed">
                      {summary}
                    </p>
                  </div>

                  <div className="pt-4 border-t theme-border flex items-center justify-between gap-3">
                    {turnaround ? (
                      <span className="inline-flex items-center gap-1.5 text-xs theme-text-muted">
                        <Clock className="w-3.5 h-3.5 shrink-0" />
                        <span>{turnaround}</span>
                      </span>
                    ) : (
                      <span />
                    )}
                    <button
                      type="button"
                      onClick={() => setSelectedService(service)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold brand-text-accent hover:underline whitespace-nowrap shrink-0"
                    >
                      <span>{ctaLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Extra Custom CMS Sections (if admin adds additional sections to Home in Page Designer) */}
      {extraCmsSections.length > 0 && (
        <section className="border-t theme-border py-12">
          <CmsSectionsRenderer
            sections={extraCmsSections}
            containerWidth={cmsPage?.containerWidth}
            defaultSpacing={cmsPage?.spacing}
            onNavigate={onNavigate}
          />
        </section>
      )}

      {/* Service Detail Modal */}
      <AnimatePresence>
        {selectedService && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedService(null)}
            className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-labelledby="service-detail-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.22 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-3xl border theme-border-strong theme-surface-solid shadow-2xl"
            >
              <div className="p-6 sm:p-8 space-y-6">
                <div className="flex items-start justify-between gap-4 border-b theme-border pb-5">
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-16 h-16 rounded-full p-0.5 border-2 theme-border-strong overflow-hidden shrink-0 theme-surface-muted">
                      <SafeImage
                        src={selectedService.imageUrl}
                        alt={lang === 'bn' ? selectedService.titleBn : selectedService.titleEn}
                        className="w-full h-full rounded-full object-cover animate-service-spin"
                        fallbackTitle={selectedService.titleEn.slice(0, 2).toUpperCase()}
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold brand-text-accent">
                        {lang === 'bn'
                          ? selectedService.categoryBn || selectedService.categoryEn
                          : selectedService.categoryEn}
                      </p>
                      <h3
                        id="service-detail-title"
                        className="font-display text-xl sm:text-2xl font-bold theme-text-primary leading-tight mt-0.5"
                      >
                        {lang === 'bn'
                          ? selectedService.titleBn || selectedService.titleEn
                          : selectedService.titleEn}
                      </h3>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedService(null)}
                    aria-label={t('বন্ধ করুন', 'Close service details')}
                    className="w-9 h-9 rounded-xl brand-btn-secondary flex items-center justify-center shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <p className="text-sm sm:text-base theme-text-secondary leading-relaxed">
                  {lang === 'bn'
                    ? selectedService.detailsBn || selectedService.detailsEn
                    : selectedService.detailsEn}
                </p>

                <div className="rounded-2xl border theme-border theme-surface-muted p-5 space-y-3">
                  <p className="text-xs font-bold theme-text-primary uppercase tracking-wider">
                    {t('এই সেবায় যা যা থাকছে', 'What Is Included')}
                  </p>
                  <ul className="space-y-2.5">
                    {(lang === 'bn' && selectedService.deliverablesBn?.length
                      ? selectedService.deliverablesBn
                      : selectedService.deliverablesEn
                    ).map((item, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-sm theme-text-secondary"
                      >
                        <CheckCircle2 className="w-4 h-4 brand-text-accent shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <div className="text-xs theme-text-muted space-y-0.5">
                    {(selectedService.turnaroundEn || selectedService.turnaroundBn) && (
                      <p className="flex items-center gap-1.5 font-medium theme-text-secondary">
                        <Clock className="w-3.5 h-3.5 brand-text-accent" />
                        <span>
                          {t('সময়কাল:', 'Estimated Delivery:')}{' '}
                          {lang === 'bn'
                            ? selectedService.turnaroundBn || selectedService.turnaroundEn
                            : selectedService.turnaroundEn}
                        </span>
                      </p>
                    )}
                    {selectedService.startingPrice && (
                      <p className="font-mono-tabular">
                        {t('শুরুর মূল্য:', 'Starting From:')} {selectedService.startingPrice}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setSelectedService(null)}
                      className="px-4 py-2.5 rounded-xl brand-btn-secondary text-xs font-semibold"
                    >
                      {t('বন্ধ করুন', 'Close')}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedService(null);
                        onNavigate('/contact');
                      }}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl brand-btn-primary text-xs font-semibold"
                    >
                      <span>{t('এই সেবাটি অর্ডার / কথা বলুন', 'Request This Service')}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
