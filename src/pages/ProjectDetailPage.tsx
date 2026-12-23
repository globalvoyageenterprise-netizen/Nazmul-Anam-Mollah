import React, { useState } from 'react';
import { ArrowLeft, Bookmark, Code2, ExternalLink, X } from 'lucide-react';
import { SafeImage } from '../components/SharedUI';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { toggleUserSavedItem } from '../services/dataService';
import type { ProjectItem } from '../types';

interface ProjectDetailPageProps {
  project: ProjectItem;
  savedProjectIds: string[];
  onSavedChange: (projectId: string, saved: boolean) => void;
  onNavigate: (path: string) => void;
}

export const ProjectDetailPage: React.FC<ProjectDetailPageProps> = ({
  project,
  savedProjectIds,
  onSavedChange,
  onNavigate,
}) => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const isSaved = savedProjectIds.includes(project.id);

  const handleSave = async () => {
    if (!user) return;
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
        isSaved,
      );
    }
    onSavedChange(project.id, !isSaved);
  };

  return (
    <div className="max-w-5xl mx-auto px-6 py-14 space-y-12">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => onNavigate('/portfolio')}
          className="inline-flex items-center gap-2 text-sm font-medium theme-text-secondary hover:opacity-80"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t('পোর্টফোলিওতে ফিরুন', 'Back to Portfolio')}</span>
        </button>

        {user && (
          <button
            type="button"
            onClick={handleSave}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-xs font-semibold transition-colors ${
              isSaved ? 'brand-btn-primary' : 'brand-btn-secondary'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>{isSaved ? t('পছন্দে সংরক্ষিত', 'Saved to Favorites') : t('প্রজেক্ট সেভ করুন', 'Save Project')}</span>
          </button>
        )}
      </div>

      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-xs theme-text-muted">
          <span className="font-semibold brand-text-accent">{project.category}</span>
          <span aria-hidden="true">&middot;</span>
          <span>{project.clientName || t('স্বতন্ত্র রিলিজ', 'Independent Release')}</span>
          <span aria-hidden="true">&middot;</span>
          <span className="font-mono-tabular">{project.completionDate}</span>
        </div>

        <h1 className="font-display text-3xl sm:text-5xl font-bold theme-text-primary tracking-tight text-balance">
          {project.title}
        </h1>
        <p className="text-base sm:text-lg theme-text-secondary leading-relaxed max-w-3xl">
          {project.summary}
        </p>

        <div className="flex flex-wrap gap-3 pt-2">
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl brand-btn-primary text-sm font-semibold transition-colors"
            >
              <span>{t('লাইভ প্রজেক্ট দেখুন', 'Visit Live Project')}</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          )}
          {project.sourceUrl && (
            <a
              href={project.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl brand-btn-secondary text-sm font-semibold transition-colors"
            >
              <Code2 className="w-4 h-4" />
              <span>{t('সোর্স রিপোজিটরি', 'Source Repository')}</span>
            </a>
          )}
        </div>
      </header>

      <div className="rounded-3xl overflow-hidden border theme-border theme-surface-muted aspect-[16/10]">
        <SafeImage
          src={project.featuredImage}
          alt={project.title}
          loading="eager"
          className="w-full h-full object-cover"
          fallbackTitle={project.title}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-10 border-t theme-border pt-10">
        <div className="md:col-span-8 space-y-4">
          <h2 className="font-display text-xl font-bold theme-text-primary">
            {t('আর্কিটেকচার ও বাস্তবায়ন বিবরণ', 'Architecture & Execution Overview')}
          </h2>
          <p className="text-base theme-text-secondary leading-relaxed whitespace-pre-line">
            {project.description}
          </p>
        </div>

        <aside className="md:col-span-4 space-y-6 rounded-2xl border theme-border theme-surface-solid p-6 h-fit">
          <div>
            <h3 className="text-xs font-semibold theme-text-muted mb-1">
              {t('অর্জিত ফলাফল', 'Measured Outcome')}
            </h3>
            <p className="text-sm font-semibold brand-text-accent">
              {project.impactMetric || t('প্রোডাকশন ভেরিফায়েড', 'Production Verified')}
            </p>
          </div>
          <div>
            <h3 className="text-xs font-semibold theme-text-muted mb-2">
              {t('ব্যবহৃত প্রযুক্তি', 'Technologies Used')}
            </h3>
            <p className="text-sm theme-text-primary leading-relaxed">
              {project.technologies.join(' · ')}
            </p>
          </div>
          <div>
            <h3 className="text-xs font-semibold theme-text-muted mb-1">
              {t('সমাপ্তির তারিখ', 'Completion Date')}
            </h3>
            <p className="font-mono-tabular text-sm theme-text-primary">
              {project.completionDate}
            </p>
          </div>
        </aside>
      </div>

      {project.gallery && project.gallery.length > 0 && (
        <section className="space-y-4 border-t theme-border pt-10">
          <h2 className="font-display text-xl font-bold theme-text-primary">
            {t('প্রজেক্ট গ্যালারি', 'Project Gallery')}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {project.gallery.map((img, i) => (
              <button
                key={`${img}-${i}`}
                type="button"
                onClick={() => setLightboxImage(img)}
                className="aspect-[16/10] rounded-2xl overflow-hidden border theme-border hover:border-[var(--brand-accent)] transition-colors"
              >
                <SafeImage
                  src={img}
                  alt={`${project.title} view ${i + 1}`}
                  className="w-full h-full object-cover"
                  fallbackTitle={project.title}
                />
              </button>
            ))}
          </div>
        </section>
      )}

      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-6"
          onClick={() => setLightboxImage(null)}
        >
          <button
            type="button"
            aria-label={t('ছবি বন্ধ করুন', 'Close lightbox')}
            onClick={() => setLightboxImage(null)}
            className="absolute top-6 right-6 w-11 h-11 rounded-xl bg-white/10 text-white hover:bg-white/20 flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={lightboxImage}
            alt={project.title}
            className="max-w-full max-h-[88vh] rounded-2xl object-contain"
          />
        </div>
      )}
    </div>
  );
};
