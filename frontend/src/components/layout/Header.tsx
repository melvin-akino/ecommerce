'use client';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { ShoppingCart, Heart, User, Search, Menu, X, ChevronDown, Globe } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useCartStore } from '@/store/cartStore';
import { useLanguageStore } from '@/store/languageStore';
import { useSiteStore } from '@/store/siteStore';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

export default function Header() {
  const { user, isAuthenticated, logout } = useAuthStore();
  const { itemCount } = useCartStore();
  const { t, toggle, language } = useLanguageStore();
  const { settings } = useSiteStore();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/products?search=${encodeURIComponent(searchQuery)}`);
      setSearchQuery('');
    }
  };

  const handleLogout = async () => {
    await logout();
    router.push('/');
    setUserMenuOpen(false);
  };

  return (
    <header className={`sticky top-0 z-50 bg-white transition-shadow duration-200 ${scrolled ? 'shadow-md' : 'border-b border-gray-100'}`}>
      {/* Top bar */}
      <div className="bg-primary-600 text-white text-xs py-1.5 px-4 text-center">
        Free shipping on orders over ₱1,500 in Metro Manila! | COD available nationwide
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2 min-w-0 shrink-0">
            {settings.logo_url ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img src={settings.logo_url} alt={settings.company_name} className="h-9 w-auto object-contain" />
            ) : (
              <>
                <span className="text-2xl font-extrabold text-primary-600 truncate max-w-[160px]">{settings.company_name}</span>
                <span className="text-xs font-bold text-ph-yellow bg-ph-blue px-1.5 py-0.5 rounded shrink-0">PH</span>
              </>
            )}
          </Link>

          {/* Search — desktop */}
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-xl mx-8">
            <div className="relative w-full">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.nav.search_placeholder}
                className="input-field pr-10 py-2 text-sm"
              />
              <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-primary-600">
                <Search size={18} />
              </button>
            </div>
          </form>

          {/* Actions */}
          <div className="flex items-center space-x-2">
            {/* Language toggle */}
            <button
              onClick={toggle}
              className="hidden md:flex items-center space-x-1 text-xs text-gray-600 hover:text-primary-600 px-2 py-1.5 rounded-md hover:bg-gray-50 transition-colors"
            >
              <Globe size={15} />
              <span>{t.nav.language}</span>
            </button>

            {/* Wishlist */}
            {isAuthenticated && (
              <Link href="/account/wishlist" className="relative p-2 text-gray-600 hover:text-primary-600 transition-colors">
                <Heart size={22} />
              </Link>
            )}

            {/* Cart */}
            <Link href="/cart" className="relative p-2 text-gray-600 hover:text-primary-600 transition-colors">
              <ShoppingCart size={22} />
              {itemCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-primary-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                  {itemCount > 99 ? '99+' : itemCount}
                </span>
              )}
            </Link>

            {/* User menu */}
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center space-x-1.5 p-2 text-gray-600 hover:text-primary-600 transition-colors"
                >
                  {user?.avatar ? (
                    <Image src={user.avatar} alt="avatar" width={28} height={28} className="rounded-full" />
                  ) : (
                    <User size={22} />
                  )}
                  <ChevronDown size={14} />
                </button>
                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-100 py-1 animate-slide-down">
                    <div className="px-4 py-2 text-sm text-gray-500 border-b border-gray-100">
                      Hi, {user?.first_name}!
                    </div>
                    <Link href="/account" onClick={() => setUserMenuOpen(false)} className="block px-4 py-2 text-sm hover:bg-gray-50">{t.nav.account}</Link>
                    <Link href="/account/orders" onClick={() => setUserMenuOpen(false)} className="block px-4 py-2 text-sm hover:bg-gray-50">{t.nav.orders}</Link>
                    {['admin', 'super_admin'].includes(user?.role ?? '') && (
                      <Link href="/admin" onClick={() => setUserMenuOpen(false)} className="block px-4 py-2 text-sm hover:bg-gray-50 text-primary-600 font-medium">{t.nav.admin}</Link>
                    )}
                    <hr className="my-1" />
                    <button onClick={handleLogout} className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-50 text-red-600">{t.nav.logout}</button>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden md:flex items-center space-x-2">
                <Link href="/auth/login" className="btn-secondary py-2 px-4 text-sm">{t.nav.login}</Link>
                <Link href="/auth/register" className="btn-primary py-2 px-4 text-sm">{t.nav.register}</Link>
              </div>
            )}

            {/* Mobile menu toggle */}
            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="md:hidden p-2 text-gray-600">
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="hidden md:flex items-center space-x-6 py-2 text-sm border-t border-gray-100">
          <Link href="/" className="text-gray-600 hover:text-primary-600 transition-colors font-medium">{t.nav.home}</Link>
          <Link href="/products" className="text-gray-600 hover:text-primary-600 transition-colors font-medium">{t.nav.products}</Link>
          <Link href="/products?featured=true" className="text-gray-600 hover:text-primary-600 transition-colors font-medium">{t.home.featured}</Link>
          <Link href="/products?sort=sold_count&order=DESC" className="text-gray-600 hover:text-primary-600 transition-colors font-medium">{t.home.best_sellers}</Link>
        </nav>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white animate-slide-down">
          <div className="px-4 py-3">
            <form onSubmit={handleSearch} className="mb-4">
              <div className="relative">
                <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder={t.nav.search_placeholder} className="input-field pr-10 py-2 text-sm" />
                <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"><Search size={16} /></button>
              </div>
            </form>
            <div className="space-y-1">
              {[['/', t.nav.home], ['/products', t.nav.products], ['/cart', t.nav.cart]].map(([href, label]) => (
                <Link key={href} href={href} onClick={() => setMobileMenuOpen(false)} className="block py-2 text-gray-700 hover:text-primary-600">{label}</Link>
              ))}
              {!isAuthenticated ? (
                <div className="flex space-x-2 pt-2">
                  <Link href="/auth/login" onClick={() => setMobileMenuOpen(false)} className="btn-secondary flex-1 text-center text-sm py-2">{t.nav.login}</Link>
                  <Link href="/auth/register" onClick={() => setMobileMenuOpen(false)} className="btn-primary flex-1 text-center text-sm py-2">{t.nav.register}</Link>
                </div>
              ) : (
                <>
                  <Link href="/account" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-gray-700">{t.nav.account}</Link>
                  <Link href="/account/orders" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-gray-700">{t.nav.orders}</Link>
                  <button onClick={handleLogout} className="block py-2 text-red-600">{t.nav.logout}</button>
                </>
              )}
              <button onClick={() => { toggle(); setMobileMenuOpen(false); }} className="flex items-center space-x-2 py-2 text-gray-600">
                <Globe size={15} /><span>{t.nav.language}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
