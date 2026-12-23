import React, { useEffect, useState } from 'react';
import { ArrowUp, Compass, Layers } from 'lucide-react';
import { motion } from 'motion/react';
import { useLanguage } from '../context/LanguageContext';

export const SafeImage: React.FC<{
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  loading?: 'lazy' | 'eager';
}> = ({ src, alt, className = '', fallbackTitle, loading = 'lazy' }) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center theme-surface-muted theme-text-muted p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Layers className="w-8 h-8 brand-text-accent mb-2 opacity-80" />
        <span className="text-xs font-medium tracking-wide theme-text-secondary max-w-[200px] truncate">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};

export const TypingRoles: React.FC<{ roles: string[] }> = ({ roles }) => {
  const [roleIndex, setRoleIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  const safeRoles = roles.length > 0 ? roles : ['Web Developer & Digital Architect'];
  const currentRole = safeRoles[roleIndex % safeRoles.length] || '';

  useEffect(() => {
    setCharIndex(0);
    setIsDeleting(false);
  }, [roles]);

  useEffect(() => {
    const isAtEnd = !isDeleting && charIndex >= currentRole.length;
    const speed = isAtEnd ? 1600 : isDeleting ? 35 : 65;
    const timeout = window.setTimeout(() => {
      if (!isDeleting && charIndex < currentRole.length) {
        setCharIndex((c) => c + 1);
      } else if (isAtEnd) {
        setIsDeleting(true);
      } else if (isDeleting && charIndex > 0) {
        setCharIndex((c) => c - 1);
      } else if (isDeleting && charIndex === 0) {
        setIsDeleting(false);
        setRoleIndex((i) => (i + 1) % safeRoles.length);
      }
    }, speed);
    return () => window.clearTimeout(timeout);
  }, [charIndex, isDeleting, currentRole, safeRoles.length]);

  return (
    <span className="inline-flex items-center brand-text-accent font-medium">
      <span>{currentRole.slice(0, charIndex)}</span>
      <span
        aria-hidden="true"
        className="ml-0.5 inline-block w-0.5 h-5 brand-gradient-bar"
      />
    </span>
  );
};

export const ReadingProgressBar: React.FC = () => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setProgress(0);
        return;
      }
      setProgress(Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div
      className="fixed top-0 left-0 right-0 z-50 h-0.5 bg-transparent pointer-events-none"
      aria-hidden="true"
    >
      <div
        className="h-full brand-gradient-bar transition-[width] duration-100"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
};

export const BackToTopButton: React.FC = () => {
  const { t } = useLanguage();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 420);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label={t('উপরে ফিরে যান', 'Back to top')}
      className="fixed bottom-6 right-6 z-40 w-11 h-11 rounded-xl border theme-border-strong theme-surface-solid theme-text-primary hover:opacity-90 shadow-lg flex items-center justify-center transition-all duration-150"
    >
      <ArrowUp className="w-4 h-4" />
    </button>
  );
};

export const PageLoader: React.FC = () => {
  const { t } = useLanguage();
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center p-8">
      <motion.div
        initial={{ opacity: 0.4, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, repeat: Infinity, repeatType: 'reverse' }}
        className="w-12 h-12 rounded-2xl border theme-border-strong brand-bg-soft flex items-center justify-center mb-4"
      >
        <div
          className="w-5 h-5 rounded-full border-2 border-t-transparent animate-spin"
          style={{ borderColor: 'var(--brand-accent)', borderTopColor: 'transparent' }}
        />
      </motion.div>
      <p className="text-sm theme-text-muted">
        {t('ওয়ার্কস্পেস লোড হচ্ছে...', 'Loading workspace...')}
      </p>
    </div>
  );
};

export const NotFoundView: React.FC<{ onNavigate: (path: string) => void }> = ({
  onNavigate,
}) => {
  const { t } = useLanguage();
  return (
    <section className="max-w-3xl mx-auto px-6 py-24 text-center">
      <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl border theme-border theme-surface-solid mb-6">
        <Compass className="w-7 h-7 brand-text-accent" />
      </div>
      <p className="font-mono-tabular text-sm brand-text-accent mb-3">
        {t('৪০৪ · পেজ পাওয়া যায়নি', '404 · Page Not Found')}
      </p>
      <h1 className="text-3xl sm:text-4xl font-bold theme-text-primary tracking-tight text-balance mb-4">
        {t('এই ঠিকানাটি প্ল্যাটফর্মে বিদ্যমান নয়', 'This route does not exist on the platform')}
      </h1>
      <p className="theme-text-secondary max-w-lg mx-auto mb-8 leading-relaxed">
        {t(
          'আপনি যে প্রজেক্ট, আর্টিকেল বা পেজটি খুঁজছেন তা সরানো হয়ে থাকতে পারে। নিচে থেকে মূল পেজে ফিরে যান।',
          'The portfolio case study, article, or page you requested may have moved or been archived. Explore the main directory below.',
        )}
      </p>
      <div className="flex flex-wrap items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="px-5 py-2.5 rounded-xl brand-btn-primary text-sm font-medium transition-colors whitespace-nowrap shrink-0"
        >
          {t('হোমে ফিরুন', 'Return Home')}
        </button>
        <button
          type="button"
          onClick={() => onNavigate('/portfolio')}
          className="px-5 py-2.5 rounded-xl brand-btn-secondary text-sm font-medium transition-colors whitespace-nowrap shrink-0"
        >
          {t('পোর্টফোলিও দেখুন', 'Explore Portfolio')}
        </button>
      </div>
    </section>
  );
};
