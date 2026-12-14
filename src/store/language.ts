import { create } from 'zustand';

export type Locale = 'vi' | 'en';

const STORAGE_KEY = 'ulab_locale';

interface LanguageState {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
  hydrateLocale: () => void;
}

function applyLocaleToDom(locale: Locale) {
  if (typeof document !== 'undefined') {
    document.documentElement.lang = locale;
  }
}

export const useLanguageStore = create<LanguageState>((set, get) => ({
  locale: 'vi',

  setLocale: (locale) => {
    try {
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(STORAGE_KEY, locale);
      }
    } catch {
      // Ignore storage errors (e.g. private mode)
    }
    applyLocaleToDom(locale);
    set({ locale });
  },

  toggleLocale: () => {
    const next: Locale = get().locale === 'vi' ? 'en' : 'vi';
    get().setLocale(next);
  },

  hydrateLocale: () => {
    try {
      if (typeof window === 'undefined') return;
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === 'en' || saved === 'vi') {
        applyLocaleToDom(saved);
        if (get().locale !== saved) {
          set({ locale: saved });
        }
      }
    } catch {
      // Ignore storage errors
    }
  },
}));
