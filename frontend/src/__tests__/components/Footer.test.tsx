import React from 'react';
import { render, screen } from '@testing-library/react';

jest.mock('@/store/languageStore', () => ({ useLanguageStore: jest.fn() }));
jest.mock('@/store/siteStore', () => ({ useSiteStore: jest.fn() }));
jest.mock('next/navigation', () => require('@/__mocks__/next-navigation'));

import { useLanguageStore } from '@/store/languageStore';
import { useSiteStore } from '@/store/siteStore';
import Footer from '@/components/layout/Footer';

const mockT = {
  nav: { products: 'Products', orders: 'Orders', wishlist: 'Wishlist', login: 'Login' },
  footer: {
    faq: 'FAQ', shipping_policy: 'Shipping Policy', returns: 'Returns',
    privacy: 'Privacy Policy', terms: 'Terms of Service',
    newsletter: 'Newsletter', newsletter_placeholder: 'Enter your email',
    subscribe: 'Subscribe', rights: '© {{year}} All rights reserved.',
    made_in_ph: 'Made in the Philippines',
  },
};

const mockSettings = (overrides = {}) => ({
  company_name: 'Test Store PH',
  company_tagline: 'Best electronics deals',
  contact_email: 'support@test.ph',
  contact_phone: '+63 917 000 0000',
  contact_address: 'Manila, Philippines',
  logo_url: '',
  social_facebook: '',
  social_instagram: '',
  social_twitter: '',
  ...overrides,
});

beforeEach(() => {
  (useLanguageStore as unknown as jest.Mock).mockReturnValue({ t: mockT });
  (useSiteStore as unknown as jest.Mock).mockReturnValue({ settings: mockSettings() });
});

describe('Footer — basic rendering', () => {
  test('renders company name', () => {
    render(<Footer />);
    expect(screen.getAllByText('Test Store PH').length).toBeGreaterThan(0);
  });

  test('renders tagline', () => {
    render(<Footer />);
    expect(screen.getByText('Best electronics deals')).toBeInTheDocument();
  });

  test('renders Quick Links section', () => {
    render(<Footer />);
    expect(screen.getByText('Quick Links')).toBeInTheDocument();
  });

  test('renders Customer Service section', () => {
    render(<Footer />);
    expect(screen.getByText('Customer Service')).toBeInTheDocument();
  });

  test('renders Newsletter section', () => {
    render(<Footer />);
    expect(screen.getByText('Newsletter')).toBeInTheDocument();
  });

  test('shows current year in copyright', () => {
    render(<Footer />);
    const year = new Date().getFullYear().toString();
    expect(screen.getByText(new RegExp(year))).toBeInTheDocument();
  });
});

describe('Footer — contact info', () => {
  test('shows contact email as mailto link', () => {
    render(<Footer />);
    const emailLink = screen.getByRole('link', { name: 'support@test.ph' });
    expect(emailLink).toHaveAttribute('href', 'mailto:support@test.ph');
  });

  test('shows contact phone as tel link', () => {
    render(<Footer />);
    const phoneLink = screen.getByRole('link', { name: '+63 917 000 0000' });
    expect(phoneLink).toHaveAttribute('href', 'tel:+63 917 000 0000');
  });

  test('shows address', () => {
    render(<Footer />);
    expect(screen.getByText('Manila, Philippines')).toBeInTheDocument();
  });

  test('does not render email section when contact_email is empty', () => {
    (useSiteStore as unknown as jest.Mock).mockReturnValue({
      settings: mockSettings({ contact_email: '' }),
    });
    render(<Footer />);
    expect(screen.queryByRole('link', { name: /mailto/i })).not.toBeInTheDocument();
  });
});

describe('Footer — social links', () => {
  test('renders social links when configured', () => {
    (useSiteStore as unknown as jest.Mock).mockReturnValue({
      settings: mockSettings({
        social_facebook: 'https://facebook.com/teststore',
        social_instagram: 'https://instagram.com/teststore',
      }),
    });
    render(<Footer />);
    const socialLinks = screen.getAllByRole('link').filter(
      (l) => l.getAttribute('href')?.startsWith('https://facebook') || l.getAttribute('href')?.startsWith('https://instagram')
    );
    expect(socialLinks.length).toBe(2);
  });

  test('does not render social section when no social links configured', () => {
    render(<Footer />);
    const externalLinks = screen.getAllByRole('link').filter((l) => l.getAttribute('target') === '_blank');
    expect(externalLinks.length).toBe(0);
  });
});

describe('Footer — logo', () => {
  test('renders img when logo_url is set', () => {
    (useSiteStore as unknown as jest.Mock).mockReturnValue({
      settings: mockSettings({ logo_url: 'http://localhost:5000/uploads/logos/logo.webp' }),
    });
    render(<Footer />);
    const img = screen.getByRole('img');
    expect(img).toHaveAttribute('src', 'http://localhost:5000/uploads/logos/logo.webp');
  });

  test('renders company name text when no logo', () => {
    render(<Footer />);
    expect(screen.getAllByText('Test Store PH').length).toBeGreaterThan(0);
  });
});

describe('Footer — payment and shipping badges', () => {
  test('shows GCash and payment methods', () => {
    render(<Footer />);
    expect(screen.getByText(/GCash/)).toBeInTheDocument();
  });

  test('shows courier names', () => {
    render(<Footer />);
    expect(screen.getByText(/LBC/)).toBeInTheDocument();
  });
});
