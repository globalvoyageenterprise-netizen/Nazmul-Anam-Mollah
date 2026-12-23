import React, { useState } from 'react';
import { Check, ExternalLink, Send } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { DEFAULT_CMS_NAV_ITEMS } from '../data/defaultCmsPages';
import { subscribeNewsletter } from '../services/dataService';
import type { CmsNavItem, CmsPageSnapshot, SiteMainConfig } from '../types';
import { PWAInstallButton } from './PWAInstallButton';

interface FooterProps {
  onNavigate: (path: string) => void;
  mainConfig: SiteMainConfig;
  navItems?: CmsNavItem[];
  footerSnapshot?: CmsPageSnapshot | null;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigate,
  mainConfig,
  navItems,
  footerSnapshot,
}) => {
  const { lang, t } = useLanguage();
  const [email, setEmail] = useState('');
  const [subState, setSubState] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [subMsg, setSubMsg] = useState('');

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setSubState('error');
      setSubMsg(t('সঠিক ইমেইল ঠিকানা লিখুন।', 'Please enter a valid email address.'));
      return;
    }
    setSubState('loading');
    try {
      await subscribeNewsletter(cleaned);
      setSubState('success');
      setSubMsg(t('নিউজলেটারে সফলভাবে সাবস্ক্রাইব করা হয়েছে।', 'Subscribed to editorial dispatches.'));
      setEmail('');
    } catch {
      setSubState('error');
      setSubMsg(
        t(
          'সাবস্ক্রাইব করা যাচ্ছে না। অনুগ্রহ করে আবার চেষ্টা করুন।',
          'Unable to subscribe right now. Please try again.',
        ),
      );
    }
  };

  const brandTitle =
    (lang === 'bn' ? footerSnapshot?.titleBn : footerSnapshot?.titleEn) || mainConfig.siteTitle;
  const localizedTagline =
    (lang === 'bn' ? footerSnapshot?.subtitleBn : footerSnapshot?.subtitleEn) ||
    (lang === 'bn' ? mainConfig.taglineBn || mainConfig.tagline : mainConfig.tagline);
  const newsletterTitle =
    (lang === 'bn'
      ? footerSnapshot?.footerNewsletterTitleBn
      : footerSnapshot?.footerNewsletterTitleEn) ||
    t('নিউজলেটার ও সোশ্যাল চ্যানেল', 'Newsletter & Social Channels');
  const newsletterDesc =
    (lang === 'bn'
      ? footerSnapshot?.footerNewsletterDescBn
      : footerSnapshot?.footerNewsletterDescEn) ||
    t(
      'কুরআন ও বিজ্ঞান, মোবাইল টেক, এবং নতুন প্রজেক্ট আপডেট ইমেইলে পেতে সাবস্ক্রাইব করুন।',
      'Receive essays on engineering systems, Quran & Science, cybersecurity, and new portfolio releases.',
    );
  const copyrightText =
    (lang === 'bn' ? footerSnapshot?.footerCopyrightBn : footerSnapshot?.footerCopyrightEn) ||
    t('সর্বস্বত্ব সংরক্ষিত।', 'All rights reserved.');

  const activeFooterLinks = (navItems && navItems.length > 0 ? navItems : DEFAULT_CMS_NAV_ITEMS).filter(
    (item) => item.visible !== false && item.showInFooter !== false,
  );

  return (
    <footer className="relative z-10 border-t theme-nav backdrop-blur-md theme-text-secondary">
      <div className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-12 gap-12">
        <div className="md:col-span-5 space-y-4">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="font-display text-xl font-bold tracking-tight theme-text-primary text-left"
          >
            {brandTitle}
          </button>
          <p className="text-sm leading-relaxed theme-text-muted max-w-md">
            {localizedTagline}. {mainConfig.location}.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <PWAInstallButton />
          </div>
        </div>

        <div className="md:col-span-3 space-y-3">
          <h3 className="text-sm font-semibold theme-text-primary">
            {t('নেভিগেশন', 'Navigation')}
          </h3>
          <ul className="space-y-2 text-sm">
            <li>
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/');
                }}
                className="theme-text-secondary hover:opacity-80 transition-opacity"
              >
                {t('হোম', 'Home')}
              </a>
            </li>
            {activeFooterLinks.map((item) => (
              <li key={item.id || item.path}>
                <a
                  href={item.path}
                  target={item.openInNewTab ? '_blank' : undefined}
                  rel={item.openInNewTab ? 'noopener noreferrer' : undefined}
                  onClick={(e) => {
                    if (!item.openInNewTab && !/^https?:\/\//i.test(item.path)) {
                      e.preventDefault();
                      onNavigate(item.path);
                    }
                  }}
                  className="theme-text-secondary hover:opacity-80 transition-opacity"
                >
                  {lang === 'bn' ? item.labelBn || item.labelEn : item.labelEn || item.labelBn}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-4 space-y-4">
          <h3 className="text-sm font-semibold theme-text-primary">{newsletterTitle}</h3>
          <p className="text-xs theme-text-muted leading-relaxed">{newsletterDesc}</p>
          <form onSubmit={handleSubscribe} className="flex gap-2">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              aria-label={t('নিউজলেটার ইমেইল ঠিকানা', 'Newsletter email address')}
              className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl border theme-input text-sm"
            />
            <button
              type="submit"
              disabled={subState === 'loading'}
              className="px-4 py-2.5 rounded-xl brand-btn-primary text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              {subState === 'success' ? <Check className="w-3.5 h-3.5" /> : <Send className="w-3.5 h-3.5" />}
              <span>
                {subState === 'loading' ? t('পাঠানো হচ্ছে', 'Sending') : t('সাবস্ক্রাইব', 'Subscribe')}
              </span>
            </button>
          </form>
          {subMsg && (
            <p
              className={`text-xs ${
                subState === 'error' ? 'text-rose-500' : 'text-emerald-500'
              }`}
            >
              {subMsg}
            </p>
          )}

          <div className="pt-2 flex flex-wrap gap-x-4 gap-y-2 text-xs">
            {mainConfig.socialLinks.map((link) => (
              <a
                key={link.platform}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 theme-text-secondary hover:opacity-80 transition-opacity"
              >
                <span>{link.label || link.platform}</span>
                <ExternalLink className="w-3 h-3 opacity-60" />
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t theme-border py-5 px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs theme-text-muted">
          <p>
            &copy; {new Date().getFullYear()} {brandTitle}. {copyrightText}
          </p>
          <div className="flex items-center gap-4">
            <a href="/sitemap.xml" target="_blank" rel="noopener noreferrer" className="hover:opacity-80">
              {t('এক্সএমএল সাইটম্যাপ', 'XML Sitemap')}
            </a>
            <span aria-hidden="true">&middot;</span>
            <a href="/robots.txt" target="_blank" rel="noopener noreferrer" className="hover:opacity-80">
              Robots.txt
            </a>
            <span aria-hidden="true">&middot;</span>
            <a href={`mailto:${mainConfig.contactEmail}`} className="hover:opacity-80">
              {mainConfig.contactEmail}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
