import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Bookmark, Search } from 'lucide-react';
import { CmsSectionsRenderer, isValidCmsHex } from '../components/CmsSectionsRenderer';
import { SafeImage } from '../components/SharedUI';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { toggleUserSavedItem } from '../services/dataService';
import { PROJECT_CATEGORIES, type CmsPageSnapshot, type ProjectItem } from '../types';

const PROJECT_CATEGORY_BN: Record<string, string> = {
  All: 'সবগুলো',
  'UI/UX Design': 'UI/UX ডিজাইন',
  'Website Development': 'ওয়েবসাইট ডেভেলপমেন্ট',
  'Graphics Design': 'গ্রাফিক্স ডিজাইন',
  'Web Applications': 'ওয়েব অ্যাপ্লিকেশন',
  'Digital Solutions': 'ডিজিটাল সলিউশন',
  'Technology Projects': 'প্রযুক্তি প্রজেক্ট',
  'Other Creative Projects': 'অন্যান্য ক্রিয়েটিভ প্রজেক্ট',
};

interface PortfolioPageProps {
  projects: ProjectItem[];
  savedProjectIds: string[];
  onSavedChange: (projectId: string, saved: boolean) => void;
  onNavigate: (path: string) => void;
  cmsPage?: CmsPageSnapshot;
}

export const PortfolioPage: React.FC<PortfolioPageProps> = ({
  projects,
  savedProjectIds,
  onSavedChange,
  onNavigate,
  cmsPage,
}) => {
  const { user } = useAuth();
  const { lang, t } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((p) => {
      const catMatch = selectedCategory === 'All' || p.category === selectedCategory;
      const textMatch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.technologies.some((t) => t.toLowerCase().includes(q));
      return catMatch && textMatch;
    });
  }, [projects, selectedCategory, searchQuery]);

  const handleToggleFavorite = async (e: React.MouseEvent, project: ProjectItem) => {
    e.stopPropagation();
    if (!user) return;
    const currentlySaved = savedProjectIds.includes(project.id);
    if (user.authSource === 'firebase') {
      await toggleUserSavedItem(
        user.uid,
        'saved_projects',
        {
          itemId: project.id,
          title: project.title,
          slug: project.slug,
          category: project.category,
          image: project.featuredImage,
        },
        currentlySaved,
      );
    }
    onSavedChange(project.id, !currentlySaved);
  };

  const pageStyle: React.CSSProperties = {};
  if (isValidCmsHex(cmsPage?.backgroundColor)) pageStyle.backgroundColor = cmsPage!.backgroundColor;
  if (isValidCmsHex(cmsPage?.textColor)) pageStyle.color = cmsPage!.textColor;

  const heading =
    (lang === 'bn' ? cmsPage?.titleBn || cmsPage?.titleEn : cmsPage?.titleEn) ||
    t('ডিজিটাল প্রোডাক্ট, ডিজাইন সিস্টেম ও ব্র্যান্ড কাজ', 'Digital Products, Design Systems & Brand Craft');
  const subheading =
    (lang === 'bn' ? cmsPage?.subtitleBn || cmsPage?.subtitleEn : cmsPage?.subtitleEn) ||
    t(
      'UI/UX আর্কিটেকচার, ফুল-স্ট্যাক ওয়েব ইঞ্জিনিয়ারিং, গ্রাফিক ডিজাইন এবং এন্টারপ্রাইজ ডিজিটাল সলিউশনের কাজ দেখুন।',
      'Explore work spanning UI/UX architecture, full-stack web engineering, graphic design, and enterprise digital solutions.',
    );

  return (
    <div style={pageStyle} className="max-w-7xl mx-auto px-6 py-16 space-y-10">
      <header className="space-y-4 max-w-3xl">
        <div className="flex items-center gap-2 text-xs font-medium brand-text-accent">
          <span>{t('পোর্টফোলিও', 'Portfolio')}</span>
          <span aria-hidden="true">&middot;</span>
          <span>{t('নির্বাচিত কাজ ও কেস স্টাডি', 'Selected Works & Case Studies')}</span>
        </div>
        <h1 className="font-display text-3xl sm:text-5xl font-bold theme-text-primary tracking-tight text-balance">
          {heading}
        </h1>
        <p className="text-base theme-text-secondary leading-relaxed">
          {subheading}
        </p>
      </header>

      {/* Interactive Filter Tabs & Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-y theme-border py-4">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
          {['All', ...PROJECT_CATEGORIES].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                selectedCategory === cat
                  ? 'brand-btn-primary'
                  : 'theme-text-secondary hover:opacity-80'
              }`}
            >
              {lang === 'bn' ? PROJECT_CATEGORY_BN[cat] || cat : cat}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72 shrink-0">
          <Search className="w-4 h-4 theme-text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('প্রজেক্ট বা প্রযুক্তি খুঁজুন...', 'Search projects or stack...')}
            aria-label={t('পোর্টফোলিও প্রজেক্ট খুঁজুন', 'Search portfolio projects')}
            className="w-full pl-10 pr-4 py-2 rounded-xl border theme-input text-sm"
          />
        </div>
      </div>

      {/* Project Grid */}
      {filteredProjects.length === 0 ? (
        <div className="rounded-2xl border theme-border theme-surface-solid p-12 text-center space-y-3">
          <p className="font-display text-lg font-semibold theme-text-primary">
            {t('কোনো প্রজেক্ট পাওয়া যায়নি', 'No matching projects found')}
          </p>
          <p className="text-sm theme-text-muted">
            {t(
              'অন্য ক্যাটাগরি বেছে নিন অথবা সার্চ ফিল্টার রিসেট করুন।',
              'Try selecting a different category or clearing your search query.',
            )}
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All');
              setSearchQuery('');
            }}
            className="px-4 py-2 rounded-xl brand-btn-primary text-xs font-semibold"
          >
            {t('ফিল্টার রিসেট করুন', 'Reset Filters')}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project) => {
            const isSaved = savedProjectIds.includes(project.id);
            return (
              <article
                key={project.id}
                onClick={() => onNavigate(`/portfolio/${project.slug}`)}
                className="group cursor-pointer rounded-2xl border theme-border theme-surface-solid overflow-hidden hover:border-[var(--brand-accent)] transition-all duration-200 flex flex-col"
              >
                <div className="relative aspect-[4/3] overflow-hidden theme-surface-muted">
                  <SafeImage
                    src={project.featuredImage}
                    alt={project.title}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    fallbackTitle={project.title}
                  />
                  {user && (
                    <button
                      type="button"
                      onClick={(e) => handleToggleFavorite(e, project)}
                      aria-label={
                        isSaved
                          ? t('পছন্দের তালিকা থেকে সরান', 'Remove project from favorites')
                          : t('প্রজেক্ট সেভ করুন', 'Save project to favorites')
                      }
                      className={`absolute top-3 right-3 w-9 h-9 rounded-xl backdrop-blur-md border flex items-center justify-center transition-colors ${
                        isSaved
                          ? 'brand-btn-primary'
                          : 'bg-slate-950/65 border-white/25 text-white hover:bg-slate-950/85'
                      }`}
                    >
                      <Bookmark className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs theme-text-muted mb-2">
                      <span>{lang === 'bn' ? PROJECT_CATEGORY_BN[project.category] || project.category : project.category}</span>
                      <span aria-hidden="true">&middot;</span>
                      <span className="font-mono-tabular">{project.completionDate}</span>
                    </div>
                    <h2 className="font-display text-lg font-semibold theme-text-primary transition-colors">
                      {project.title}
                    </h2>
                    <p className="text-sm theme-text-secondary mt-2 leading-relaxed">
                      {project.summary}
                    </p>
                  </div>

                  <div className="pt-3 border-t theme-border flex items-center justify-between gap-4 text-xs">
                    <span className="theme-text-muted truncate">
                      {project.technologies.slice(0, 3).join(' · ')}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold brand-text-accent shrink-0">
                      <span>{t('বিস্তারিত দেখুন', 'Case Study')}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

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
