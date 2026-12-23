import React, { createContext, useContext, useEffect, useState } from 'react';

export type LanguageMode = 'bn' | 'en';

interface LanguageContextValue {
  lang: LanguageMode;
  setLang: (lang: LanguageMode) => void;
  toggleLang: () => void;
  t: (bnText: string, enText: string) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<LanguageMode>(() => {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('nam_lang_pref');
      if (saved === 'bn' || saved === 'en') return saved;
    }
    return 'en'; // Default language requested as English
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem('nam_lang_pref', lang);
        document.documentElement.setAttribute('lang', lang);
      } catch {
        // ignore
      }
    }
  }, [lang]);

  const setLang = (next: LanguageMode) => setLangState(next);
  const toggleLang = () => setLangState((prev) => (prev === 'bn' ? 'en' : 'bn'));

  const t = (bnText: string, enText: string): string => {
    return lang === 'bn' ? bnText : enText;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used inside LanguageProvider');
  return ctx;
}
