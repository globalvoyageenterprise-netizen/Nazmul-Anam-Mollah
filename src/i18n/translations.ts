import type { LanguageMode } from '../context/LanguageContext';

export interface TranslationPair {
  en: string;
  bn: string;
}

export const TRANSLATIONS = {
  nav: {
    home: { en: 'Home', bn: 'হোম' },
    biography: { en: 'Biography', bn: 'বায়োগ্রাফি' },
    portfolio: { en: 'Portfolio', bn: 'পোর্টফোলিও' },
    videos: { en: 'Videos', bn: 'ভিডিও' },
    store: { en: 'Store', bn: 'স্টোর' },
    skills: { en: 'Skills', bn: 'দক্ষতা' },
    blog: { en: 'Blog', bn: 'ব্লগ' },
    contact: { en: 'Contact', bn: 'যোগাযোগ' },
    account: { en: 'Account', bn: 'অ্যাকাউন্ট' },
    adminPanel: { en: 'Admin', bn: 'এডমিন' },
    signIn: { en: 'Sign In', bn: 'সাইন ইন' },
    signOut: { en: 'Sign Out', bn: 'সাইন আউট' },
    liveChat: { en: 'Live Chat', bn: 'লাইভ চ্যাট' },
    whatsapp: { en: 'WhatsApp', bn: 'হোয়াটসঅ্যাপ' },
  },
  greetings: {
    newYearTitle: { en: 'Happy New Year', bn: 'শুভ নববর্ষ' },
    newYearSubtitle: {
      en: 'Wishing you innovation, clarity, and breakthrough milestones ahead.',
      bn: 'সামনের দিনগুলোতে উদ্ভাবন, স্বচ্ছতা ও সাফল্যের নতুন দিগন্তের শুভেচ্ছা।',
    },
    ramadanTitle: { en: 'Ramadan Kareem', bn: 'রমজান কারীম' },
    ramadanSubtitle: {
      en: 'Peace, reflection, and blessings throughout this sacred month.',
      bn: 'এই পবিত্র মাসে আপনার জীবন হোক শান্তি, চিন্তা ও বরকতে আলোকিত।',
    },
  },
  common: {
    readMore: { en: 'Read Article', bn: 'পড়ুন' },
    viewProject: { en: 'View Case Study', bn: 'বিস্তারিত দেখুন' },
    backToHome: { en: 'Back to Home', bn: 'হোমে ফিরুন' },
    saveChanges: { en: 'Save Permanently', bn: 'স্থায়ীভাবে সেভ করুন' },
    resetDefault: { en: 'Reset to Default', bn: 'ডিফল্টে রিসেট' },
    saving: { en: 'Saving...', bn: 'সেভ হচ্ছে...' },
    loading: { en: 'Loading platform...', bn: 'লোড হচ্ছে...' },
  },
  themes: {
    'modern-tech-blue': {
      name: { en: 'Modern Tech Blue', bn: 'মডার্ন টেক ব্লু' },
      badge: { en: 'Default', bn: 'ডিফল্ট' },
      desc: {
        en: 'Crisp blue & white tech interface with soft gradients',
        bn: 'নীল ও সাদা আধুনিক টেক ইন্টারফেস ও সফট গ্র্যাডিয়েন্ট',
      },
    },
    'midnight-dark': {
      name: { en: 'Midnight Dark', bn: 'মিডনাইট ডার্ক' },
      badge: { en: 'Dark Pro', bn: 'ডার্ক প্রো' },
      desc: {
        en: 'Deep obsidian navy with electric cyan & network particles',
        bn: 'ডিপ ব্ল্যাক ও নেভির সাথে ইলেকট্রিক সায়ান ও ডিজিটাল নেটওয়ার্ক',
      },
    },
    'luxury-gold': {
      name: { en: 'Luxury Gold', bn: 'লাক্সারি গোল্ড' },
      badge: { en: 'Signature', bn: 'সিগনেচার' },
      desc: {
        en: 'Deep charcoal obsidian accented with metallic champagne gold',
        bn: 'ডার্ক চারকোল ব্যাকগ্রাউন্ডে মেটালিক গোল্ড ও শ্যাম্পেইন গ্লো',
      },
    },
    'new-year-special': {
      name: { en: 'New Year Special', bn: 'নিউ ইয়ার স্পেশাল' },
      badge: { en: 'Festive', bn: 'উৎসব' },
      desc: {
        en: 'Midnight blue & champagne gold with celebratory light bursts',
        bn: 'মিডনাইট ব্লু ও গোল্ডেন পার্টিকেলসহ শুভ নববর্ষ থিম',
      },
    },
    'ramadan-special': {
      name: { en: 'Ramadan Special', bn: 'রমজান স্পেশাল' },
      badge: { en: 'Sacred', bn: 'পবিত্র' },
      desc: {
        en: 'Emerald green, deep navy & gold with geometric starlight',
        bn: 'এমেরাল্ড গ্রিন, ডিপ নেভি ও গোল্ডে ইসলামিক জ্যামিতিক প্যাটার্ন',
      },
    },
  },
} as const;

export function pickText(lang: LanguageMode, pair: TranslationPair): string {
  return lang === 'bn' ? pair.bn : pair.en;
}
