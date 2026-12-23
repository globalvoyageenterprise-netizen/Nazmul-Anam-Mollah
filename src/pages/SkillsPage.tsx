import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { CmsSectionsRenderer, isValidCmsHex } from '../components/CmsSectionsRenderer';
import { useLanguage } from '../context/LanguageContext';
import { SKILL_CATEGORIES, type CmsPageSnapshot, type SkillItem } from '../types';

const SKILL_CATEGORY_BN: Record<string, string> = {
  All: 'সবগুলো',
  'Design & UX': 'ডিজাইন ও UX',
  'Engineering & Web': 'ইঞ্জিনিয়ারিং ও ওয়েব',
  'Brand & Growth': 'ব্র্যান্ড ও গ্রোথ',
  'Strategy & Leadership': 'কৌশল ও নেতৃত্ব',
};

interface SkillsPageProps {
  skills: SkillItem[];
  onNavigate?: (path: string) => void;
  cmsPage?: CmsPageSnapshot;
}

export const SkillsPage: React.FC<SkillsPageProps> = ({ skills, onNavigate, cmsPage }) => {
  const { lang, t } = useLanguage();
  const [activeGroup, setActiveGroup] = useState<string>('All');

  const grouped = useMemo(() => {
    const targetGroups =
      activeGroup === 'All'
        ? SKILL_CATEGORIES
        : SKILL_CATEGORIES.filter((c) => c === activeGroup);

    return targetGroups
      .map((cat) => ({
        category: cat,
        items: skills.filter((s) => s.category === cat),
      }))
      .filter((g) => g.items.length > 0);
  }, [skills, activeGroup]);

  const pageStyle: React.CSSProperties = {};
  if (isValidCmsHex(cmsPage?.backgroundColor)) pageStyle.backgroundColor = cmsPage!.backgroundColor;
  if (isValidCmsHex(cmsPage?.textColor)) pageStyle.color = cmsPage!.textColor;

  const heading =
    (lang === 'bn' ? cmsPage?.titleBn || cmsPage?.titleEn : cmsPage?.titleEn) ||
    t('ডিজাইন, ইঞ্জিনিয়ারিং ও কৌশলগত দক্ষতা', 'Design, Engineering & Strategic Depth');
  const subheading =
    (lang === 'bn' ? cmsPage?.subtitleBn || cmsPage?.subtitleEn : cmsPage?.subtitleEn) ||
    t(
      'নিচের প্রতিটি দক্ষতা স্টুডিও ড্যাশবোর্ড থেকে সরাসরি পরিচালিত হয়—মোবাইল সার্ভিসিং থেকে পূর্ণাঙ্গ প্রোডাক্ট আর্কিটেকচার পর্যন্ত।',
      'Every capability below is maintained dynamically from the studio dashboard, pairing visual craft with production systems discipline.',
    );

  return (
    <div style={pageStyle} className="max-w-7xl mx-auto px-6 py-16 space-y-12">
      <header className="space-y-4 max-w-3xl">
        <div className="flex items-center gap-2 text-xs font-medium brand-text-accent">
          <span>{t('দক্ষতা', 'Capabilities')}</span>
          <span aria-hidden="true">&middot;</span>
          <span>{t('দক্ষতা ও প্রযুক্তিগত পারদর্শিতা', 'Skills & Technical Mastery')}</span>
        </div>
        <h1 className="font-display text-3xl sm:text-5xl font-bold theme-text-primary tracking-tight text-balance">
          {heading}
        </h1>
        <p className="text-base theme-text-secondary leading-relaxed">
          {subheading}
        </p>
      </header>

      <div className="flex flex-wrap gap-2 border-y theme-border py-4">
        {['All', ...SKILL_CATEGORIES].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setActiveGroup(cat)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeGroup === cat
                ? 'brand-btn-primary'
                : 'theme-text-secondary hover:opacity-80'
            }`}
          >
            {lang === 'bn' ? SKILL_CATEGORY_BN[cat] || cat : cat}
          </button>
        ))}
      </div>

      <div className="space-y-12">
        {grouped.map((group) => (
          <section key={group.category} className="space-y-5">
            <h2 className="font-display text-xl font-bold theme-text-primary">
              {lang === 'bn' ? SKILL_CATEGORY_BN[group.category] || group.category : group.category}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {group.items.map((skill, idx) => (
                <div
                  key={skill.id}
                  className="rounded-2xl border theme-border theme-surface-solid p-6 space-y-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-display text-base font-bold theme-text-primary">
                      {skill.name}
                    </h3>
                    <span className="font-mono-tabular text-sm font-bold brand-text-accent">
                      {skill.proficiency}%
                    </span>
                  </div>

                  <div className="h-2 rounded-full theme-surface-muted overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${skill.proficiency}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.55, delay: idx * 0.04 }}
                      className="h-full rounded-full brand-gradient-bar"
                    />
                  </div>

                  <p className="text-sm theme-text-secondary leading-relaxed">
                    {skill.description}
                  </p>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>

      {cmsPage?.sections && cmsPage.sections.length > 0 && (
        <section className="border-t theme-border pt-10">
          <CmsSectionsRenderer
            sections={cmsPage.sections}
            containerWidth={cmsPage.containerWidth}
            defaultSpacing={cmsPage.spacing}
            onNavigate={onNavigate || (() => {})}
          />
        </section>
      )}
    </div>
  );
};
