import React, { useState } from 'react';
import { Globe, MessageCircle, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { DEFAULT_CMS_NAV_ITEMS } from '../data/defaultCmsPages';
import type { CmsNavItem, CmsPageSnapshot, SiteMainConfig } from '../types';

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  mainConfig: SiteMainConfig;
  navItems?: CmsNavItem[];
  headerSnapshot?: CmsPageSnapshot | null;
}

function isSafeLink(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/')) return true;
  return /^https?:\/\//i.test(trimmed);
}

export const Navbar: React.FC<NavbarProps> = ({
  currentPath,
  onNavigate,
  mainConfig,
  navItems,
  headerSnapshot,
}) => {
  const { user } = useAuth();
  const { lang, toggleLang, t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLink = (path: string, external?: boolean) => {
    setMobileOpen(false);
    if (!isSafeLink(path)) return;
    if (external || /^https?:\/\//i.test(path)) {
      window.open(path, '_blank', 'noopener,noreferrer');
      return;
    }
    onNavigate(path);
  };

  const activeNavLinks = (navItems && navItems.length > 0 ? navItems : DEFAULT_CMS_NAV_ITEMS).filter(
    (item) => item.visible !== false && item.showInNavbar !== false && isSafeLink(item.path),
  );

  const brandWordmark =
    (lang === 'bn' ? headerSnapshot?.titleBn : headerSnapshot?.titleEn) ||
    mainConfig.logoText ||
    'Nazmul Anam Mollah';

  const isAdmin = user?.role === 'admin';
  const primaryCtaPath = isAdmin ? '/admin' : '';
  const primaryCtaLabel = isAdmin ? t('অ্যাডমিন স্টুডিও', 'Admin Studio') : '';

  const handleTawkOpen = () => {
    if (window.Tawk_API && typeof window.Tawk_API.toggle === 'function') {
      window.Tawk_API.toggle();
    } else {
      onNavigate('/contact');
    }
  };

  const whatsappNum = (mainConfig.whatsappNumber || '8801700000000').replace(/\D/g, '');
  const whatsappUrl = `https://wa.me/${whatsappNum}?text=${encodeURIComponent(
    'Hello Nazmul Anam Mollah, I would like to inquire about your services.',
  )}`;

  return (
    <header className="sticky top-0 z-40 border-b theme-nav backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
        {/* Zone 1: Brand Wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleLink('/');
          }}
          className="font-display text-lg font-bold tracking-tight theme-text-primary whitespace-nowrap shrink-0 hover:opacity-80 transition-opacity"
        >
          {brandWordmark}
        </a>

        {/* Zone 2: CMS-Controlled Navigation Links */}
        <nav className="hidden lg:flex items-center gap-5 text-sm font-medium theme-text-secondary overflow-x-auto">
          {activeNavLinks.map((item) => {
            const active =
              currentPath === item.path ||
              (item.path !== '/' && currentPath.startsWith(item.path + '/'));
            const label = lang === 'bn' ? item.labelBn || item.labelEn : item.labelEn || item.labelBn;
            return (
              <a
                key={item.id || item.path}
                href={item.path}
                target={item.openInNewTab ? '_blank' : undefined}
                rel={item.openInNewTab ? 'noopener noreferrer' : undefined}
                onClick={(e) => {
                  if (!item.openInNewTab && !/^https?:\/\//i.test(item.path)) {
                    e.preventDefault();
                    handleLink(item.path);
                  }
                }}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors hover:opacity-100 ${
                  active ? 'brand-text-accent font-semibold opacity-100' : 'opacity-90'
                }`}
              >
                {label}
                {active && (
                  <span className="absolute left-0 right-0 -bottom-[21px] h-0.5 brand-gradient-bar" />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Quick Response Icons (WhatsApp & Tawk), Language Toggle, & CTA (Zero User Theme Switcher) */}
        <div className="flex items-center gap-2.5 shrink-0">
          {/* WhatsApp Quick Chat */}
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            title={t('হোয়াটসঅ্যাপ কুইক চ্যাট', 'WhatsApp Quick Chat')}
            aria-label={t('হোয়াটসঅ্যাপ কুইক চ্যাট', 'WhatsApp Quick Chat')}
            className="w-9 h-9 rounded-xl border border-emerald-500/35 bg-emerald-500/12 hover:bg-emerald-500/20 text-emerald-500 flex items-center justify-center transition-colors"
          >
            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
              <path d="M12.04 2c-5.52 0-10 4.48-10 10 0 1.77.46 3.45 1.33 4.93L2 22l5.25-1.35c1.42.78 3.03 1.22 4.79 1.22 5.52 0 10-4.48 10-10s-4.48-10-10-10zm5.83 14.39c-.24.67-1.39 1.25-1.92 1.33-.5.08-1.14.12-1.84-.11-.43-.14-.99-.33-1.7-.64-3-1.31-4.97-4.37-5.12-4.57-.15-.2-1.22-1.62-1.22-3.09 0-1.47.77-2.19 1.04-2.49.27-.3.59-.38.79-.38.2 0 .4 0 .57.01.18.01.42-.07.66.5.24.58.82 2.01.89 2.16.07.15.12.33.02.53-.1.2-.15.33-.3.51-.15.18-.32.4-.45.54-.15.15-.31.31-.13.61.18.3 1.02 1.68 2.18 2.72 1.5 1.33 2.76 1.74 3.15 1.93.39.19.62.16.85-.1.23-.27.99-1.15 1.25-1.54.27-.4.53-.33.89-.2.36.13 2.29 1.08 2.68 1.28.39.2.65.3.75.46.1.16.1.92-.14 1.59z"/>
            </svg>
          </a>

          {/* Tawk.to Live Chat */}
          <button
            type="button"
            onClick={handleTawkOpen}
            title={t('লাইভ চ্যাট', 'Live Chat')}
            aria-label={t('লাইভ চ্যাট', 'Live Chat')}
            className="w-9 h-9 rounded-xl border theme-border-strong brand-bg-soft flex items-center justify-center transition-colors hover:opacity-90"
          >
            <MessageCircle className="w-4 h-4" />
          </button>

          {/* Language Switcher (EN default / BN secondary) */}
          <button
            type="button"
            onClick={toggleLang}
            title={lang === 'bn' ? 'Switch to English' : 'বাংলায় পরিবর্তন করুন'}
            aria-label={lang === 'bn' ? 'Switch to English' : 'Switch to Bengali'}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border theme-border-strong theme-surface-solid text-xs font-semibold theme-text-primary hover:opacity-90 transition-opacity"
          >
            <Globe className="w-3.5 h-3.5 brand-text-accent" />
            <span className="uppercase">{lang === 'bn' ? 'EN' : 'BN'}</span>
          </button>

          {isAdmin && (
            <button
              type="button"
              onClick={() => handleLink(primaryCtaPath)}
              className="hidden lg:inline-flex items-center justify-center px-4 py-2 rounded-xl brand-btn-primary text-xs font-semibold tracking-wide transition-colors whitespace-nowrap shrink-0"
            >
              {primaryCtaLabel}
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden w-10 h-10 rounded-xl border theme-border-strong theme-surface-solid flex items-center justify-center theme-text-primary"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t theme-border theme-surface-solid px-6 py-4 space-y-2">
          {activeNavLinks.map((item) => {
            const active = currentPath === item.path;
            const label = lang === 'bn' ? item.labelBn || item.labelEn : item.labelEn || item.labelBn;
            return (
              <a
                key={item.id || item.path}
                href={item.path}
                target={item.openInNewTab ? '_blank' : undefined}
                rel={item.openInNewTab ? 'noopener noreferrer' : undefined}
                onClick={(e) => {
                  if (!item.openInNewTab && !/^https?:\/\//i.test(item.path)) {
                    e.preventDefault();
                    handleLink(item.path);
                  }
                }}
                className={`block py-2.5 text-sm font-medium ${
                  active ? 'brand-text-accent font-semibold' : 'theme-text-primary'
                }`}
              >
                {label}
              </a>
            );
          })}
          {isAdmin && (
            <div className="pt-2 border-t theme-border flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => handleLink(primaryCtaPath)}
                className="flex-1 py-2.5 rounded-xl brand-btn-primary text-sm font-semibold"
              >
                {primaryCtaLabel}
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
};
