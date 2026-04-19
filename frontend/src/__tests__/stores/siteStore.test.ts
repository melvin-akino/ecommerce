import { act } from 'react';

global.fetch = jest.fn();

import { useSiteStore } from '@/store/siteStore';

const mockSettings = {
  company_name: 'Test Store PH',
  company_tagline: 'Best deals',
  contact_email: 'support@test.ph',
  contact_phone: '+63 917 000 0000',
  contact_address: 'Manila, Philippines',
  about_us: 'We sell electronics.',
  logo_url: '',
  theme: 'ocean' as const,
  social_facebook: '',
  social_instagram: '',
  social_twitter: '',
};

beforeEach(() => {
  useSiteStore.setState({ settings: { ...mockSettings } });
  jest.clearAllMocks();
});

describe('siteStore — fetchSettings', () => {
  test('fetches and merges settings from API', async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => ({ settings: { ...mockSettings, company_name: 'Updated Store' } }),
    });

    await act(async () => {
      await useSiteStore.getState().fetchSettings();
    });

    expect(useSiteStore.getState().settings.company_name).toBe('Updated Store');
  });

  test('keeps existing settings on fetch failure', async () => {
    (global.fetch as jest.Mock).mockRejectedValue(new Error('Network error'));

    await act(async () => {
      await useSiteStore.getState().fetchSettings();
    });

    expect(useSiteStore.getState().settings.company_name).toBe('Test Store PH');
  });

  test('keeps existing settings on non-ok response', async () => {
    (global.fetch as jest.Mock).mockResolvedValue({ ok: false, status: 500 });

    await act(async () => {
      await useSiteStore.getState().fetchSettings();
    });

    expect(useSiteStore.getState().settings.company_name).toBe('Test Store PH');
  });
});

describe('siteStore — updateSettings', () => {
  test('merges partial settings update', () => {
    act(() => {
      useSiteStore.getState().updateSettings({ company_name: 'New Name PH', theme: 'violet' });
    });

    const { settings } = useSiteStore.getState();
    expect(settings.company_name).toBe('New Name PH');
    expect(settings.theme).toBe('violet');
    expect(settings.contact_email).toBe('support@test.ph');
  });

  test('updating logo_url reflects immediately', () => {
    act(() => {
      useSiteStore.getState().updateSettings({ logo_url: 'http://localhost:5000/uploads/logos/logo.webp' });
    });

    expect(useSiteStore.getState().settings.logo_url).toBe('http://localhost:5000/uploads/logos/logo.webp');
  });
});
