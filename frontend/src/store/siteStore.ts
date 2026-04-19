import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Theme = 'ocean' | 'forest' | 'crimson' | 'violet';

export interface SiteSettings {
  company_name: string;
  company_tagline: string;
  contact_email: string;
  contact_phone: string;
  contact_address: string;
  about_us: string;
  logo_url: string;
  theme: Theme;
  social_facebook: string;
  social_instagram: string;
  social_twitter: string;
}

const DEFAULTS: SiteSettings = {
  company_name: 'Your Store PH',
  company_tagline: 'Your trusted electronics store in the Philippines',
  contact_email: 'support@yourstore.ph',
  contact_phone: '+63 917 000 0000',
  contact_address: 'Manila, Philippines',
  about_us: '',
  logo_url: '',
  theme: 'ocean',
  social_facebook: '',
  social_instagram: '',
  social_twitter: '',
};

interface SiteState {
  settings: SiteSettings;
  isLoading: boolean;
  fetchSettings: () => Promise<void>;
  updateSettings: (data: Partial<SiteSettings>) => void;
}

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export const useSiteStore = create<SiteState>()(
  persist(
    (set) => ({
      settings: DEFAULTS,
      isLoading: false,

      fetchSettings: async () => {
        try {
          set({ isLoading: true });
          const res = await fetch(`${API}/settings`);
          if (!res.ok) return;
          const { settings } = await res.json();
          set({ settings: { ...DEFAULTS, ...settings } });
        } catch (_) {
        } finally {
          set({ isLoading: false });
        }
      },

      updateSettings: (data) =>
        set((state) => ({ settings: { ...state.settings, ...data } })),
    }),
    {
      name: 'site-settings',
      partialize: (state) => ({ settings: state.settings }),
    }
  )
);
