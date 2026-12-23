import React, { useState } from 'react';
import { Download, Smartphone } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { t } = useLanguage();
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl brand-btn-primary text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
      >
        <Download className="w-3.5 h-3.5" />
        <span>{t('অ্যাপ ইনস্টল করুন', 'Install App')}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl brand-btn-secondary text-xs font-medium transition-colors whitespace-nowrap shrink-0"
        >
          <Smartphone className="w-3.5 h-3.5" />
          <span>{t('iOS-এ ইনস্টল করুন', 'Install on iOS')}</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className="w-full max-w-sm rounded-2xl border theme-border-strong theme-surface-solid p-6 shadow-xl">
              <h3 className="text-lg font-semibold theme-text-primary">
                {t('iPhone বা iPad-এ ইনস্টল করুন', 'Install on iPhone or iPad')}
              </h3>
              <p className="mt-2 text-sm theme-text-secondary leading-relaxed">
                {t('১. Safari টুলবার থেকে Share বাটনে ট্যাপ করুন।', '1. Tap the Share button in your Safari toolbar.')}
                <br />
                {t('২. নিচে স্ক্রল করে Add to Home Screen-এ ট্যাপ করুন।', '2. Scroll down and tap Add to Home Screen.')}
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full py-2.5 rounded-xl brand-btn-primary text-sm font-semibold"
              >
                {t('বন্ধ করুন', 'Close')}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
