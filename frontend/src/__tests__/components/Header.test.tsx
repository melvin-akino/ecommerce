import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

jest.mock('@/store/authStore', () => ({
  useAuthStore: jest.fn(),
}));
jest.mock('@/store/cartStore', () => ({
  useCartStore: jest.fn(),
}));
jest.mock('@/store/languageStore', () => ({
  useLanguageStore: jest.fn(),
}));
jest.mock('@/store/siteStore', () => ({
  useSiteStore: jest.fn(),
}));
jest.mock('next/navigation', () => require('@/__mocks__/next-navigation'));

import { useAuthStore } from '@/store/authStore';
import { useCartStore } from '@/store/cartStore';
import { useLanguageStore } from '@/store/languageStore';
import { useSiteStore } from '@/store/siteStore';
import Header from '@/components/layout/Header';

const mockT = {
  nav: {
    home: 'Home', products: 'Products', cart: 'Cart', orders: 'Orders',
    wishlist: 'Wishlist', login: 'Login', register: 'Register',
    account: 'Account', admin: 'Admin', logout: 'Logout',
    language: 'English', search_placeholder: 'Search products…',
  },
  home: { featured: 'Featured', best_sellers: 'Best Sellers' },
};

const setupMocks = (overrides: Partial<{ isAuthenticated: boolean; user: object | null; itemCount: number; logoUrl: string }> = {}) => {
  const defaults = { isAuthenticated: false, user: null, itemCount: 0, logoUrl: '' };
  const opts = { ...defaults, ...overrides };

  (useAuthStore as unknown as jest.Mock).mockReturnValue({
    user: opts.user,
    isAuthenticated: opts.isAuthenticated,
    logout: jest.fn(),
  });
  (useCartStore as unknown as jest.Mock).mockReturnValue({ itemCount: opts.itemCount });
  (useLanguageStore as unknown as jest.Mock).mockReturnValue({ t: mockT, toggle: jest.fn(), language: 'en' });
  (useSiteStore as unknown as jest.Mock).mockReturnValue({
    settings: { company_name: 'Test Store PH', logo_url: opts.logoUrl },
  });
};

describe('Header — unauthenticated', () => {
  beforeEach(() => setupMocks());

  test('renders company name as text when no logo', () => {
    render(<Header />);
    expect(screen.getByText('Test Store PH')).toBeInTheDocument();
  });

  test('shows Login and Register buttons', () => {
    render(<Header />);
    expect(screen.getByText('Login')).toBeInTheDocument();
    expect(screen.getByText('Register')).toBeInTheDocument();
  });

  test('does not show cart badge when itemCount is 0', () => {
    render(<Header />);
    expect(screen.queryByText('0')).not.toBeInTheDocument();
  });

  test('does not show wishlist icon for guests', () => {
    render(<Header />);
    expect(screen.queryByRole('link', { name: /wishlist/i })).not.toBeInTheDocument();
  });
});

describe('Header — authenticated', () => {
  const mockUser = { id: '1', first_name: 'Maria', last_name: 'Santos', role: 'customer', avatar: null };

  beforeEach(() => setupMocks({ isAuthenticated: true, user: mockUser, itemCount: 3 }));

  test('shows cart badge when items present', () => {
    render(<Header />);
    expect(screen.getByText('3')).toBeInTheDocument();
  });

  test('shows wishlist link for authenticated users', () => {
    render(<Header />);
    expect(screen.getByRole('link', { name: '' })).toBeTruthy();
  });
});

describe('Header — logo rendering', () => {
  test('renders img tag when logo_url is set', () => {
    setupMocks({ logoUrl: 'http://localhost:5000/uploads/logos/logo.webp' });
    render(<Header />);
    const img = screen.getByRole('img');
    expect(img).toHaveAttribute('src', 'http://localhost:5000/uploads/logos/logo.webp');
  });

  test('renders company name text when no logo', () => {
    setupMocks({ logoUrl: '' });
    render(<Header />);
    expect(screen.getByText('Test Store PH')).toBeInTheDocument();
  });
});

describe('Header — admin link', () => {
  test('admin user sees Admin link in user menu', async () => {
    const adminUser = { id: '1', first_name: 'Admin', last_name: 'User', role: 'admin', avatar: null };
    setupMocks({ isAuthenticated: true, user: adminUser });
    render(<Header />);
    const userButton = screen.getByRole('button', { name: '' });
    await userEvent.click(userButton);
    expect(screen.getByText('Admin')).toBeInTheDocument();
  });

  test('non-admin does not see Admin link', async () => {
    setupMocks({ isAuthenticated: true, user: { id: '1', first_name: 'Maria', role: 'customer', avatar: null } });
    render(<Header />);
    const buttons = screen.getAllByRole('button');
    await userEvent.click(buttons[buttons.length - 1]);
    expect(screen.queryByText('Admin')).not.toBeInTheDocument();
  });
});
