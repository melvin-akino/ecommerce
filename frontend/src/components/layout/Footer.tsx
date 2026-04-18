'use client';
import Link from 'next/link';
import { Facebook, Instagram, Twitter, Youtube, Mail } from 'lucide-react';
import { useLanguageStore } from '@/store/languageStore';

export default function Footer() {
  const { t } = useLanguageStore();
  const year = new Date().getFullYear();

  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <span className="text-2xl font-extrabold text-white">Your Store</span>
              <span className="text-xs font-bold text-ph-yellow bg-ph-blue px-1.5 py-0.5 rounded">PH</span>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed">
              Your trusted online marketplace in the Philippines. Quality products, fast delivery.
            </p>
            <div className="flex space-x-4">
              {[
                { Icon: Facebook, href: '#' },
                { Icon: Instagram, href: '#' },
                { Icon: Twitter, href: '#' },
                { Icon: Youtube, href: '#' },
              ].map(({ Icon, href }) => (
                <a key={href} href={href} className="text-gray-400 hover:text-white transition-colors">
                  <Icon size={20} />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              {[
                ['/products', t.nav.products],
                ['/account/orders', t.nav.orders],
                ['/account/wishlist', t.nav.wishlist],
                ['/auth/login', t.nav.login],
              ].map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className="hover:text-white transition-colors">{label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h3 className="text-white font-semibold mb-4">Customer Service</h3>
            <ul className="space-y-2 text-sm">
              {[
                ['/faq', t.footer.faq],
                ['/shipping-policy', t.footer.shipping_policy],
                ['/returns', t.footer.returns],
                ['/privacy', t.footer.privacy],
                ['/terms', t.footer.terms],
              ].map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className="hover:text-white transition-colors">{label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h3 className="text-white font-semibold mb-4">{t.footer.newsletter}</h3>
            <form className="space-y-3" onSubmit={(e) => e.preventDefault()}>
              <div className="flex">
                <input
                  type="email"
                  placeholder={t.footer.newsletter_placeholder}
                  className="flex-1 bg-gray-800 border border-gray-700 text-white placeholder-gray-500 px-3 py-2 text-sm rounded-l-lg focus:outline-none focus:border-primary-500"
                />
                <button type="submit" className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-r-lg text-sm font-medium transition-colors">
                  {t.footer.subscribe}
                </button>
              </div>
            </form>

            <div className="mt-6 space-y-2 text-xs text-gray-500">
              <div className="flex items-center space-x-2">
                <span className="text-green-500">✓</span>
                <span>GCash | Maya | DragonPay | PayPal | COD</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-green-500">✓</span>
                <span>LBC | J&T Express | Ninja Van</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-green-500">✓</span>
                <span>SSL Secured | Data Protected</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-8 border-t border-gray-800 flex flex-col md:flex-row items-center justify-between space-y-2 md:space-y-0 text-xs text-gray-500">
          <p>{t.footer.rights.replace('{{year}}', String(year))}</p>
          <p>{t.footer.made_in_ph} 🇵🇭</p>
        </div>
      </div>
    </footer>
  );
}
