'use client';
import Link from 'next/link';
import { Facebook, Instagram, Twitter, Mail, Phone, MapPin } from 'lucide-react';
import { useLanguageStore } from '@/store/languageStore';
import { useSiteStore } from '@/store/siteStore';

export default function Footer() {
  const { t } = useLanguageStore();
  const { settings } = useSiteStore();
  const year = new Date().getFullYear();

  const socials = [
    { Icon: Facebook, href: settings.social_facebook, label: 'Facebook' },
    { Icon: Instagram, href: settings.social_instagram, label: 'Instagram' },
    { Icon: Twitter, href: settings.social_twitter, label: 'Twitter' },
  ].filter((s) => s.href);

  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              {settings.logo_url ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={settings.logo_url} alt={settings.company_name} className="h-8 w-auto object-contain brightness-0 invert" />
              ) : (
                <>
                  <span className="text-xl font-extrabold text-white">{settings.company_name}</span>
                  <span className="text-xs font-bold text-ph-yellow bg-ph-blue px-1.5 py-0.5 rounded">PH</span>
                </>
              )}
            </div>
            <p className="text-sm text-gray-400 leading-relaxed">{settings.company_tagline}</p>

            {/* Contact info */}
            <div className="space-y-1.5 text-xs text-gray-400">
              {settings.contact_email && (
                <div className="flex items-center gap-2">
                  <Mail size={13} className="shrink-0 text-primary-400" />
                  <a href={`mailto:${settings.contact_email}`} className="hover:text-white transition-colors">{settings.contact_email}</a>
                </div>
              )}
              {settings.contact_phone && (
                <div className="flex items-center gap-2">
                  <Phone size={13} className="shrink-0 text-primary-400" />
                  <a href={`tel:${settings.contact_phone}`} className="hover:text-white transition-colors">{settings.contact_phone}</a>
                </div>
              )}
              {settings.contact_address && (
                <div className="flex items-start gap-2">
                  <MapPin size={13} className="shrink-0 mt-0.5 text-primary-400" />
                  <span>{settings.contact_address}</span>
                </div>
              )}
            </div>

            {/* Social links */}
            {socials.length > 0 && (
              <div className="flex space-x-3 pt-1">
                {socials.map(({ Icon, href, label }) => (
                  <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white transition-colors">
                    <Icon size={18} />
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              {[
                ['/products', t.nav.products],
                ['/account/orders', t.nav.orders],
                ['/account/wishlist', t.nav.wishlist],
                ['/help', 'Help Center'],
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
              <div className="flex items-center space-x-2"><span className="text-green-500">✓</span><span>GCash | Maya | DragonPay | PayPal | COD</span></div>
              <div className="flex items-center space-x-2"><span className="text-green-500">✓</span><span>LBC | J&T Express | Ninja Van</span></div>
              <div className="flex items-center space-x-2"><span className="text-green-500">✓</span><span>SSL Secured | Data Protected</span></div>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-8 border-t border-gray-800 flex flex-col md:flex-row items-center justify-between space-y-2 md:space-y-0 text-xs text-gray-500">
          <p>© {year} {settings.company_name}. {t.footer.rights.replace('{{year}}', String(year)).split('.').slice(1).join('.').trim() || 'All rights reserved.'}</p>
          <p>{t.footer.made_in_ph} 🇵🇭</p>
        </div>
      </div>
    </footer>
  );
}
