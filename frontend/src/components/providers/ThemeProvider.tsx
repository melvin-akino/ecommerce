'use client';
import { useEffect } from 'react';
import { useSiteStore } from '@/store/siteStore';

export default function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { settings, fetchSettings } = useSiteStore();

  // Fetch fresh settings from server on mount
  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  // Apply theme to <html> whenever it changes
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.theme || 'ocean');
  }, [settings.theme]);

  return <>{children}</>;
}
