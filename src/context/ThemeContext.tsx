import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DEFAULT_THEME_BACKGROUNDS } from '../data/seedData';
import type { ThemeAccent, ThemeAnimationIntensity, ThemeAnimationStyle } from '../types';

export type ThemeMode = 'dark' | 'light';
export type ResolvedMotionStyle = Exclude<ThemeAnimationStyle, 'auto'>;

export interface ThemePresetMeta {
  id: ThemeAccent;
  label: string;
  labelBn: string;
  subtitle: string;
  subtitleBn: string;
  mode: ThemeMode;
  swatch: string;
  secondarySwatch: string;
  canvasPreview: string;
  textPreview: string;
  defaultBgImage: string;
  motionStyle: ResolvedMotionStyle;
  motionLabel: string;
  isDefault?: boolean;
  greetingEn?: string;
  greetingBn?: string;
}

export const THEME_ACCENTS: ThemePresetMeta[] = [
  {
    id: 'modern-tech-blue',
    label: 'Modern Tech Blue',
    labelBn: 'মডার্ন টেক ব্লু',
    subtitle: 'Crisp White, Tech Blue & Subtle Cyan Glow',
    subtitleBn: 'সাদা ও টেক ব্লু গ্র্যাডিয়েন্টের আধুনিক ইন্টারফেস',
    mode: 'light',
    swatch: '#0284C7',
    secondarySwatch: '#06B6D4',
    canvasPreview: '#F1F6FD',
    textPreview: '#0C1A30',
    defaultBgImage: DEFAULT_THEME_BACKGROUNDS['modern-tech-blue'],
    motionStyle: 'glide',
    motionLabel: 'Fluid Tech Glide',
    isDefault: true,
  },
  {
    id: 'midnight-dark',
    label: 'Midnight Dark',
    labelBn: 'মিডনাইট ডার্ক',
    subtitle: 'Obsidian Navy, Electric Blue & Cyan Network',
    subtitleBn: 'ডিপ নেভি, ইলেকট্রিক ব্লু ও ডিজিটাল নেটওয়ার্ক',
    mode: 'dark',
    swatch: '#06B6D4',
    secondarySwatch: '#3B82F6',
    canvasPreview: '#050A14',
    textPreview: '#F1F5F9',
    defaultBgImage: DEFAULT_THEME_BACKGROUNDS['midnight-dark'],
    motionStyle: 'kinetic',
    motionLabel: 'Digital Network',
  },
  {
    id: 'luxury-gold',
    label: 'Luxury Gold',
    labelBn: 'লাক্সারি গোল্ড',
    subtitle: 'Deep Charcoal Obsidian & Metallic Champagne Gold',
    subtitleBn: 'ডিপ চারকোল ও মেটালিক শ্যাম্পেইন গোল্ড গ্লো',
    mode: 'dark',
    swatch: '#D4AF37',
    secondarySwatch: '#F3D078',
    canvasPreview: '#090806',
    textPreview: '#FBF7ED',
    defaultBgImage: DEFAULT_THEME_BACKGROUNDS['luxury-gold'],
    motionStyle: 'shimmer',
    motionLabel: 'Champagne Shimmer',
  },
  {
    id: 'new-year-special',
    label: 'New Year Special',
    labelBn: 'নিউ ইয়ার স্পেশাল',
    subtitle: 'Midnight Blue, Golden Fireworks & Champagne Light',
    subtitleBn: 'মিডনাইট ব্লু, গোল্ডেন পার্টিকেল ও শুভ নববর্ষের আলো',
    mode: 'dark',
    swatch: '#F59E0B',
    secondarySwatch: '#FDE68A',
    canvasPreview: '#070D22',
    textPreview: '#F8FAFC',
    defaultBgImage: DEFAULT_THEME_BACKGROUNDS['new-year-special'],
    motionStyle: 'aurora',
    motionLabel: 'Celebration Glow',
    greetingEn: 'Happy New Year',
    greetingBn: 'শুভ নববর্ষ',
  },
  {
    id: 'ramadan-special',
    label: 'Ramadan Special',
    labelBn: 'রমজান স্পেশাল',
    subtitle: 'Emerald Green, Deep Navy & Islamic Starlight Gold',
    subtitleBn: 'এমেরাল্ড গ্রিন, ডিপ নেভি ও পবিত্র ইসলামিক নকশা',
    mode: 'dark',
    swatch: '#10B981',
    secondarySwatch: '#E2B857',
    canvasPreview: '#051815',
    textPreview: '#F2FBF8',
    defaultBgImage: DEFAULT_THEME_BACKGROUNDS['ramadan-special'],
    motionStyle: 'aurora',
    motionLabel: 'Lantern & Crescent',
    greetingEn: 'Ramadan Kareem',
    greetingBn: 'রমজান কারীম',
  },
];

export const VALID_ACCENTS: ThemeAccent[] = THEME_ACCENTS.map((item) => item.id);
const VALID_MOTIONS: ThemeAnimationStyle[] = ['auto', 'glide', 'kinetic', 'aurora', 'shimmer'];
const VALID_INTENSITIES: ThemeAnimationIntensity[] = ['low', 'medium', 'high'];

export function normalizeThemeId(raw: unknown): ThemeAccent {
  if (typeof raw !== 'string') return 'modern-tech-blue';
  const val = raw.trim().toLowerCase();
  if (VALID_ACCENTS.includes(val as ThemeAccent)) return val as ThemeAccent;
  if (val === 'blue') return 'modern-tech-blue';
  if (val === 'dark') return 'midnight-dark';
  if (val === 'gold') return 'luxury-gold';
  if (val === 'pink') return 'new-year-special';
  return 'modern-tech-blue';
}

export function getPresetMode(accent: ThemeAccent): ThemeMode {
  return THEME_ACCENTS.find((t) => t.id === accent)?.mode || 'light';
}

export function isValidHex(hex?: string): hex is string {
  return Boolean(hex && /^#[0-9a-fA-F]{6}$/.test(hex.trim()));
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '');
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

function relativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const srgb = [r, g, b].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * srgb[0] + 0.7152 * srgb[1] + 0.0722 * srgb[2];
}

function darkenHex(hex: string, factor = 0.14): string {
  const { r, g, b } = hexToRgb(hex);
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  const nr = clamp(r * (1 - factor)).toString(16).padStart(2, '0');
  const ng = clamp(g * (1 - factor)).toString(16).padStart(2, '0');
  const nb = clamp(b * (1 - factor)).toString(16).padStart(2, '0');
  return `#${nr}${ng}${nb}`;
}

function lightenHex(hex: string, factor = 0.16): string {
  const { r, g, b } = hexToRgb(hex);
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  const nr = clamp(r + (255 - r) * factor).toString(16).padStart(2, '0');
  const ng = clamp(g + (255 - g) * factor).toString(16).padStart(2, '0');
  const nb = clamp(b + (255 - b) * factor).toString(16).padStart(2, '0');
  return `#${nr}${ng}${nb}`;
}

function mixHex(hexA: string, hexB: string, weightB: number): string {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  const nr = clamp(a.r * (1 - weightB) + b.r * weightB).toString(16).padStart(2, '0');
  const ng = clamp(a.g * (1 - weightB) + b.g * weightB).toString(16).padStart(2, '0');
  const nb = clamp(a.b * (1 - weightB) + b.b * weightB).toString(16).padStart(2, '0');
  return `#${nr}${ng}${nb}`;
}

function purgeLegacyVisitorOverrides(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem('nam_visitor_mode_override');
    window.localStorage.removeItem('nam_visitor_accent_override');
    const keysToRemove: string[] = [];
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith('nam_user_theme_mode_v1:')) {
        keysToRemove.push(k);
      }
    }
    keysToRemove.forEach((k) => window.localStorage.removeItem(k));
  } catch {
    // ignore
  }
}

export interface ThemePreviewPayload {
  themeDefault?: ThemeMode;
  themeAccent: ThemeAccent;
  themeAnimation?: ThemeAnimationStyle;
  themeAnimationEnabled?: boolean;
  themeAnimationIntensity?: ThemeAnimationIntensity;
  themePrimaryColor?: string;
  themeSecondaryColor?: string;
  themeBgColor?: string;
  themeSurfaceColor?: string;
  themeTextColor?: string;
  themeButtonTextColor?: string;
}

interface ThemeContextValue {
  theme: ThemeMode;
  accent: ThemeAccent;
  motionStyle: ResolvedMotionStyle;
  animationEnabled: boolean;
  animationIntensity: ThemeAnimationIntensity;
  customPrimaryColor: string;
  customSecondaryColor: string;
  customBgColor: string;
  customSurfaceColor: string;
  customTextColor: string;
  customButtonTextColor: string;
  activePreset: ThemePresetMeta;
  isPreviewActive: boolean;
  previewState: ThemePreviewPayload | null;
  startPreview: (payload: ThemePreviewPayload) => void;
  discardPreview: () => void;
  applySavedTheme: (
    config: {
      themeDefault?: ThemeMode;
      themeAccent?: ThemeAccent | string;
      themeAnimation?: ThemeAnimationStyle;
      themeAnimationEnabled?: boolean;
      themeAnimationIntensity?: ThemeAnimationIntensity;
      themePrimaryColor?: string;
      themeSecondaryColor?: string;
      themeBgColor?: string;
      themeSurfaceColor?: string;
      themeTextColor?: string;
      themeButtonTextColor?: string;
    },
    options?: { clearVisitorOverride?: boolean },
  ) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);
const THEME_PREF_KEY = 'nam_theme_pref';

export const ThemeProvider: React.FC<{
  defaultTheme?: ThemeMode;
  defaultAccent?: ThemeAccent;
  children: React.ReactNode;
}> = ({ defaultTheme = 'light', defaultAccent = 'modern-tech-blue', children }) => {
  const [accent, setAccentState] = useState<ThemeAccent>(() => {
    purgeLegacyVisitorOverrides();
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('nam_accent_pref');
      if (saved) return normalizeThemeId(saved);
    }
    return defaultAccent;
  });

  const [theme, setThemeState] = useState<ThemeMode>(() => {
    if (typeof window !== 'undefined') {
      const savedTheme = window.localStorage.getItem(THEME_PREF_KEY);
      if (savedTheme === 'light' || savedTheme === 'dark') return savedTheme;
    }
    return defaultTheme;
  });

  const [motionOverride, setMotionOverrideState] = useState<ThemeAnimationStyle>(() => {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('nam_motion_pref');
      if (saved && VALID_MOTIONS.includes(saved as ThemeAnimationStyle)) {
        return saved as ThemeAnimationStyle;
      }
    }
    return 'auto';
  });

  const [animationEnabled, setAnimationEnabled] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('nam_anim_enabled');
      if (saved === 'false') return false;
    }
    return true;
  });

  const [animationIntensity, setAnimationIntensity] = useState<ThemeAnimationIntensity>(() => {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('nam_anim_intensity');
      if (saved && VALID_INTENSITIES.includes(saved as ThemeAnimationIntensity)) {
        return saved as ThemeAnimationIntensity;
      }
    }
    return 'medium';
  });

  const [customPrimaryColor, setCustomPrimaryColor] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('nam_primary_color_pref') || '';
      return isValidHex(saved) ? saved : '';
    }
    return '';
  });

  const [customSecondaryColor, setCustomSecondaryColor] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('nam_secondary_color_pref') || '';
      return isValidHex(saved) ? saved : '';
    }
    return '';
  });

  const [customBgColor, setCustomBgColor] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('nam_bg_color_pref') || '';
      return isValidHex(saved) ? saved : '';
    }
    return '';
  });

  const [customSurfaceColor, setCustomSurfaceColor] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('nam_surface_color_pref') || '';
      return isValidHex(saved) ? saved : '';
    }
    return '';
  });

  const [customTextColor, setCustomTextColor] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('nam_text_color_pref') || '';
      return isValidHex(saved) ? saved : '';
    }
    return '';
  });

  const [customButtonTextColor, setCustomButtonTextColor] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('nam_button_text_color_pref') || '';
      return isValidHex(saved) ? saved : '';
    }
    return '';
  });

  // In-memory Admin Live Preview state — never affects DB or other visitors until published
  const [previewState, setPreviewState] = useState<ThemePreviewPayload | null>(null);

  const effectiveAccent = previewState ? normalizeThemeId(previewState.themeAccent) : accent;
  const effectiveTheme: ThemeMode = previewState?.themeDefault || theme;
  const effectiveAnimEnabled = previewState
    ? previewState.themeAnimationEnabled !== false
    : animationEnabled;
  const effectiveAnimIntensity = previewState?.themeAnimationIntensity || animationIntensity;
  const effectivePrimary = previewState
    ? previewState.themePrimaryColor || ''
    : customPrimaryColor;
  const effectiveSecondary = previewState
    ? previewState.themeSecondaryColor || ''
    : customSecondaryColor;
  const effectiveBgColor = previewState
    ? previewState.themeBgColor || ''
    : customBgColor;
  const effectiveSurfaceColor = previewState
    ? previewState.themeSurfaceColor || ''
    : customSurfaceColor;
  const effectiveTextColor = previewState
    ? previewState.themeTextColor || ''
    : customTextColor;
  const effectiveButtonTextColor = previewState
    ? previewState.themeButtonTextColor || ''
    : customButtonTextColor;

  const activePreset = useMemo(
    () => THEME_ACCENTS.find((t) => t.id === effectiveAccent) || THEME_ACCENTS[0],
    [effectiveAccent],
  );

  const resolvedMotionOverride = previewState?.themeAnimation ?? motionOverride;
  const motionStyle: ResolvedMotionStyle =
    resolvedMotionOverride && resolvedMotionOverride !== 'auto'
      ? resolvedMotionOverride
      : activePreset.motionStyle;

  useEffect(() => {
    const root = document.documentElement;
    if (effectiveTheme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.setAttribute('data-accent', effectiveAccent);
    root.setAttribute('data-motion', motionStyle);
    root.setAttribute('data-animations', effectiveAnimEnabled ? 'on' : 'off');
    root.setAttribute('data-anim-intensity', effectiveAnimIntensity);

    // 1. Custom Canvas / Background color override
    if (isValidHex(effectiveBgColor)) {
      const { r, g, b } = hexToRgb(effectiveBgColor);
      root.style.setProperty('--brand-canvas', effectiveBgColor);
      root.style.setProperty('--brand-nav-bg', `rgba(${r}, ${g}, ${b}, 0.92)`);
    } else {
      root.style.removeProperty('--brand-canvas');
      root.style.removeProperty('--brand-nav-bg');
    }

    // 2. Custom Surface / Card color override
    if (isValidHex(effectiveSurfaceColor)) {
      const { r, g, b } = hexToRgb(effectiveSurfaceColor);
      const mutedSurface =
        relativeLuminance(effectiveSurfaceColor) > 0.45
          ? darkenHex(effectiveSurfaceColor, 0.06)
          : lightenHex(effectiveSurfaceColor, 0.08);
      root.style.setProperty('--brand-surface-solid', effectiveSurfaceColor);
      root.style.setProperty('--brand-surface', `rgba(${r}, ${g}, ${b}, 0.92)`);
      root.style.setProperty('--brand-surface-muted', mutedSurface);
      root.style.setProperty('--brand-input-bg', effectiveSurfaceColor);
    } else {
      root.style.removeProperty('--brand-surface-solid');
      root.style.removeProperty('--brand-surface');
      root.style.removeProperty('--brand-surface-muted');
      root.style.removeProperty('--brand-input-bg');
    }

    // 3. Custom Text color override (preserving hierarchy for secondary & muted ink)
    if (isValidHex(effectiveTextColor)) {
      const mixTarget =
        isValidHex(effectiveBgColor)
          ? effectiveBgColor
          : effectiveTheme === 'dark'
            ? '#050a14'
            : '#f8fafc';
      root.style.setProperty('--brand-ink', effectiveTextColor);
      root.style.setProperty('--brand-ink-secondary', mixHex(effectiveTextColor, mixTarget, 0.18));
      root.style.setProperty('--brand-ink-muted', mixHex(effectiveTextColor, mixTarget, 0.42));
    } else {
      root.style.removeProperty('--brand-ink');
      root.style.removeProperty('--brand-ink-secondary');
      root.style.removeProperty('--brand-ink-muted');
    }

    // 4. Custom Primary / Accent + Button Text color overrides
    if (isValidHex(effectivePrimary)) {
      const lum = relativeLuminance(effectivePrimary);
      const computedFg = lum > 0.38 ? '#09101d' : '#ffffff';
      const fg = isValidHex(effectiveButtonTextColor) ? effectiveButtonTextColor : computedFg;
      const hover =
        effectiveTheme === 'dark' ? lightenHex(effectivePrimary, 0.14) : darkenHex(effectivePrimary, 0.14);
      const accessibleText =
        effectiveTheme === 'light'
          ? lum > 0.42
            ? darkenHex(effectivePrimary, 0.35)
            : effectivePrimary
          : lum < 0.22
            ? lightenHex(effectivePrimary, 0.42)
            : effectivePrimary;
      const { r, g, b } = hexToRgb(effectivePrimary);

      root.style.setProperty('--brand-accent', effectivePrimary);
      root.style.setProperty('--brand-accent-hover', hover);
      root.style.setProperty('--brand-accent-fg', fg);
      root.style.setProperty('--brand-accent-text', accessibleText);
      root.style.setProperty('--brand-accent-soft', `rgba(${r}, ${g}, ${b}, 0.15)`);
      root.style.setProperty('--brand-gradient-from', effectivePrimary);
    } else {
      root.style.removeProperty('--brand-accent');
      root.style.removeProperty('--brand-accent-hover');
      root.style.removeProperty('--brand-accent-text');
      root.style.removeProperty('--brand-accent-soft');
      root.style.removeProperty('--brand-gradient-from');
      if (isValidHex(effectiveButtonTextColor)) {
        root.style.setProperty('--brand-accent-fg', effectiveButtonTextColor);
      } else {
        root.style.removeProperty('--brand-accent-fg');
      }
    }

    if (isValidHex(effectiveSecondary)) {
      root.style.setProperty('--brand-accent-secondary', effectiveSecondary);
      root.style.setProperty('--brand-gradient-to', effectiveSecondary);
    } else {
      root.style.removeProperty('--brand-accent-secondary');
      root.style.removeProperty('--brand-gradient-to');
    }

    // Update browser chrome theme-color meta tag
    const metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (metaThemeColor) {
      metaThemeColor.setAttribute(
        'content',
        isValidHex(effectivePrimary)
          ? effectivePrimary
          : isValidHex(effectiveBgColor)
            ? effectiveBgColor
            : effectiveTheme === 'dark'
              ? '#050A14'
              : '#F3F7FD',
      );
    }

    if (!previewState) {
      try {
        window.localStorage.setItem(THEME_PREF_KEY, theme);
        window.localStorage.setItem('nam_accent_pref', accent);
        window.localStorage.setItem('nam_motion_pref', motionOverride);
        window.localStorage.setItem('nam_anim_enabled', String(animationEnabled));
        window.localStorage.setItem('nam_anim_intensity', animationIntensity);
        window.localStorage.setItem('nam_primary_color_pref', customPrimaryColor);
        window.localStorage.setItem('nam_secondary_color_pref', customSecondaryColor);
        window.localStorage.setItem('nam_bg_color_pref', customBgColor);
        window.localStorage.setItem('nam_surface_color_pref', customSurfaceColor);
        window.localStorage.setItem('nam_text_color_pref', customTextColor);
        window.localStorage.setItem('nam_button_text_color_pref', customButtonTextColor);
      } catch {
        // Ignore storage failures
      }
    }
  }, [
    effectiveTheme,
    effectiveAccent,
    motionStyle,
    effectiveAnimEnabled,
    effectiveAnimIntensity,
    effectivePrimary,
    effectiveSecondary,
    effectiveBgColor,
    effectiveSurfaceColor,
    effectiveTextColor,
    effectiveButtonTextColor,
    activePreset,
    previewState,
    theme,
    accent,
    motionOverride,
    animationEnabled,
    animationIntensity,
    customPrimaryColor,
    customSecondaryColor,
    customBgColor,
    customSurfaceColor,
    customTextColor,
    customButtonTextColor,
  ]);

  const startPreview = useCallback((payload: ThemePreviewPayload) => {
    setPreviewState({
      ...payload,
      themeAccent: normalizeThemeId(payload.themeAccent),
    });
  }, []);

  const discardPreview = useCallback(() => {
    setPreviewState(null);
  }, []);

  const applySavedTheme = useCallback(
    (
      config: {
        themeDefault?: ThemeMode;
        themeAccent?: ThemeAccent | string;
        themeAnimation?: ThemeAnimationStyle;
        themeAnimationEnabled?: boolean;
        themeAnimationIntensity?: ThemeAnimationIntensity;
        themePrimaryColor?: string;
        themeSecondaryColor?: string;
        themeBgColor?: string;
        themeSurfaceColor?: string;
        themeTextColor?: string;
        themeButtonTextColor?: string;
      },
    ) => {
      purgeLegacyVisitorOverrides();
      const normalized = normalizeThemeId(config.themeAccent);
      const serverMode: ThemeMode = config.themeDefault === 'dark' ? 'dark' : 'light';
      setAccentState(normalized);
      setThemeState(serverMode);
      setMotionOverrideState(
        config.themeAnimation && VALID_MOTIONS.includes(config.themeAnimation)
          ? config.themeAnimation
          : 'auto',
      );
      setAnimationEnabled(config.themeAnimationEnabled !== false);
      setAnimationIntensity(
        config.themeAnimationIntensity && VALID_INTENSITIES.includes(config.themeAnimationIntensity)
          ? config.themeAnimationIntensity
          : 'medium',
      );
      setCustomPrimaryColor(isValidHex(config.themePrimaryColor) ? config.themePrimaryColor : '');
      setCustomSecondaryColor(isValidHex(config.themeSecondaryColor) ? config.themeSecondaryColor : '');
      setCustomBgColor(isValidHex(config.themeBgColor) ? config.themeBgColor : '');
      setCustomSurfaceColor(isValidHex(config.themeSurfaceColor) ? config.themeSurfaceColor : '');
      setCustomTextColor(isValidHex(config.themeTextColor) ? config.themeTextColor : '');
      setCustomButtonTextColor(isValidHex(config.themeButtonTextColor) ? config.themeButtonTextColor : '');
      setPreviewState(null);
    },
    [],
  );

  return (
    <ThemeContext.Provider
      value={{
        theme: effectiveTheme,
        accent: effectiveAccent,
        motionStyle,
        animationEnabled: effectiveAnimEnabled,
        animationIntensity: effectiveAnimIntensity,
        customPrimaryColor: effectivePrimary,
        customSecondaryColor: effectiveSecondary,
        customBgColor: effectiveBgColor,
        customSurfaceColor: effectiveSurfaceColor,
        customTextColor: effectiveTextColor,
        customButtonTextColor: effectiveButtonTextColor,
        activePreset,
        isPreviewActive: previewState !== null,
        previewState,
        startPreview,
        discardPreview,
        applySavedTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}
