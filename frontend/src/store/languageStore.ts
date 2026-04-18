import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Language } from '@/types';
import en from '@/i18n/en';
import fil from '@/i18n/fil';

interface LanguageState {
  language: Language;
  t: typeof en;
  setLanguage: (lang: Language) => void;
  toggle: () => void;
}

export const useLanguageStore = create<LanguageState>()(
  persist(
    (set, get) => ({
      language: 'en',
      t: en,

      setLanguage: (lang) => {
        set({ language: lang, t: lang === 'en' ? en : fil });
      },

      toggle: () => {
        const next = get().language === 'en' ? 'fil' : 'en';
        set({ language: next, t: next === 'en' ? en : fil });
      },
    }),
    {
      name: 'language-store',
      partialize: (state) => ({ language: state.language }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.t = state.language === 'en' ? en : fil;
        }
      },
    }
  )
);
