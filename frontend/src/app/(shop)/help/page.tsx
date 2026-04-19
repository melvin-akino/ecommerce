'use client';
import Link from 'next/link';
import { useState } from 'react';
import { ChevronDown, ChevronUp, ShoppingCart, CreditCard, Truck, RotateCcw, Shield, User, MessageCircle, Package } from 'lucide-react';

interface FAQItem { q: string; a: string; }
interface Section { icon: React.ElementType; title: string; faqs: FAQItem[]; }

const SECTIONS: Section[] = [
  {
    icon: ShoppingCart,
    title: 'Ordering',
    faqs: [
      { q: 'How do I place an order?', a: 'Browse products, add items to your cart, and proceed to checkout. You can check out as a guest or with an account. Fill in your shipping address, choose a payment method, and confirm your order.' },
      { q: 'Can I modify or cancel my order?', a: 'You can cancel or modify an order within 1 hour of placing it by going to Account → Orders and selecting the order. After that, please contact our support team as the order may already be processing.' },
      { q: 'How do I track my order?', a: 'Once your order ships, you will receive an email with a tracking number. You can also view tracking in Account → Orders. We ship via LBC, J&T Express, and Ninja Van.' },
      { q: 'Is there a minimum order amount?', a: 'No minimum order amount. Free shipping is available on orders over ₱1,500 within Metro Manila.' },
    ],
  },
  {
    icon: CreditCard,
    title: 'Payments',
    faqs: [
      { q: 'What payment methods are accepted?', a: 'We accept GCash, Maya, DragonPay (online banking, OTC), PayPal, and Cash on Delivery (COD) nationwide.' },
      { q: 'Is it safe to pay online?', a: 'Yes. All transactions are SSL-encrypted. We never store your full card details. GCash and Maya payments are processed directly through their secure apps.' },
      { q: 'How do I pay with GCash or Maya?', a: 'Select GCash or Maya at checkout. You will be redirected to the payment app (or receive a link on mobile). Complete the payment there and you will be returned to our site with a confirmation.' },
      { q: 'When is my payment charged?', a: 'Online payments (GCash, Maya, PayPal, DragonPay) are charged immediately at checkout. COD is collected upon delivery.' },
      { q: 'Can I use a coupon code?', a: 'Yes! Enter your coupon code in the cart before checkout. Discounts are applied automatically. Only one coupon can be used per order.' },
    ],
  },
  {
    icon: Truck,
    title: 'Shipping & Delivery',
    faqs: [
      { q: 'What couriers do you use?', a: 'We ship via LBC Express, J&T Express, and Ninja Van. The courier is selected based on your location and availability.' },
      { q: 'How long does delivery take?', a: 'Metro Manila: 1–3 business days. Luzon: 3–5 business days. Visayas & Mindanao: 5–7 business days. Delivery times may vary during holidays and peak seasons.' },
      { q: 'Do you offer free shipping?', a: 'Yes! Orders over ₱1,500 qualify for free shipping within Metro Manila. Standard rates apply for other areas.' },
      { q: 'Can I ship to multiple addresses?', a: 'Currently, each order ships to a single address. Place separate orders for different delivery addresses.' },
    ],
  },
  {
    icon: RotateCcw,
    title: 'Returns & Refunds',
    faqs: [
      { q: 'What is your return policy?', a: 'We accept returns within 7 days of delivery for defective or incorrectly shipped items. Items must be unused, in original packaging with all accessories and documentation.' },
      { q: 'How do I request a return?', a: 'Go to Account → Orders, select the order and item, and click "Request Return". Fill in the reason and attach photos if the item is damaged. Our team will respond within 1 business day.' },
      { q: 'How long do refunds take?', a: 'Approved refunds are processed within 3–5 business days. GCash and Maya refunds typically appear within 24 hours. Bank transfers take 5–7 business days. COD refunds are handled via bank transfer.' },
    ],
  },
  {
    icon: User,
    title: 'Account & Profile',
    faqs: [
      { q: 'Do I need an account to shop?', a: 'No, you can check out as a guest. However, creating an account lets you track orders, manage your wishlist, save addresses, and view order history.' },
      { q: 'How do I reset my password?', a: 'Click "Login" and then "Forgot Password". Enter your email address and we will send a password reset link valid for 1 hour.' },
      { q: 'Can I change my email address?', a: 'Yes. Go to Account → Profile and update your email. You will need to verify the new email address before the change takes effect.' },
      { q: 'How do I sign in with Google?', a: 'Click "Login with Google" on the login page. If this is your first time, an account will be created automatically using your Google profile.' },
    ],
  },
  {
    icon: Shield,
    title: 'Security & Privacy',
    faqs: [
      { q: 'Is my personal data safe?', a: 'Yes. We follow strict data protection practices. Your personal information is never sold to third parties. Passwords are hashed using bcrypt and never stored in plain text. See our Privacy Policy for full details.' },
      { q: 'Why do you ask for my phone number?', a: 'Your phone number is used only for delivery notifications and to contact you about your order. It is optional at registration.' },
    ],
  },
  {
    icon: Package,
    title: 'Products',
    faqs: [
      { q: 'Are the products authentic/original?', a: 'Yes, all products we sell are sourced from authorised distributors and brand representatives. Every item comes with the manufacturer\'s warranty.' },
      { q: 'What warranty comes with products?', a: 'Warranty varies by product and brand. The warranty period is listed on each product page. For warranty claims, you may need to go directly to the brand\'s authorised service centre, or contact us for assistance.' },
      { q: 'How do I know if a product is in stock?', a: 'Stock availability is shown on each product page. If an item is out of stock, you can add it to your wishlist to be notified when it is available again.' },
    ],
  },
];

function AccordionItem({ faq, isOpen, onToggle }: { faq: FAQItem; isOpen: boolean; onToggle: () => void }) {
  return (
    <div className="border-b border-gray-100 last:border-0">
      <button
        onClick={onToggle}
        className="w-full flex items-start justify-between py-4 text-left gap-4 hover:text-primary-600 transition-colors"
      >
        <span className="font-medium text-gray-900 text-sm leading-relaxed">{faq.q}</span>
        {isOpen ? <ChevronUp size={16} className="shrink-0 mt-0.5 text-primary-600" /> : <ChevronDown size={16} className="shrink-0 mt-0.5 text-gray-400" />}
      </button>
      {isOpen && (
        <p className="pb-4 text-sm text-gray-600 leading-relaxed">{faq.a}</p>
      )}
    </div>
  );
}

export default function HelpPage() {
  const [openItems, setOpenItems] = useState<Record<string, boolean>>({});

  const toggle = (key: string) =>
    setOpenItems((prev) => ({ ...prev, [key]: !prev[key] }));

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      {/* Header */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center w-14 h-14 bg-primary-100 rounded-2xl mb-4">
          <MessageCircle className="text-primary-600" size={28} />
        </div>
        <h1 className="text-3xl font-bold text-gray-900">Help Center</h1>
        <p className="text-gray-500 mt-2 max-w-xl mx-auto">
          Find answers to common questions about ordering, payments, shipping, and your account.
        </p>
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-10">
        {[
          { label: 'Track Order', href: '/account/orders' },
          { label: 'Return Item', href: '/account/orders' },
          { label: 'Privacy Policy', href: '/privacy' },
          { label: 'Contact Us', href: 'mailto:support@yourstore.ph' },
        ].map(({ label, href }) => (
          <Link
            key={label}
            href={href}
            className="flex items-center justify-center text-center text-sm font-medium text-primary-600 bg-primary-50 hover:bg-primary-100 border border-primary-100 rounded-xl py-3 px-2 transition-colors"
          >
            {label}
          </Link>
        ))}
      </div>

      {/* FAQ Sections */}
      <div className="space-y-6">
        {SECTIONS.map((section) => {
          const Icon = section.icon;
          return (
            <div key={section.title} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div className="flex items-center gap-3 px-6 py-4 bg-gray-50 border-b border-gray-100">
                <Icon size={18} className="text-primary-600" />
                <h2 className="font-semibold text-gray-900">{section.title}</h2>
              </div>
              <div className="px-6">
                {section.faqs.map((faq, i) => {
                  const key = `${section.title}-${i}`;
                  return (
                    <AccordionItem
                      key={key}
                      faq={faq}
                      isOpen={!!openItems[key]}
                      onToggle={() => toggle(key)}
                    />
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Contact CTA */}
      <div className="mt-10 bg-primary-600 rounded-2xl p-8 text-center text-white">
        <h2 className="text-xl font-bold mb-2">Still need help?</h2>
        <p className="text-primary-100 text-sm mb-5">
          Our support team is available Mon–Sat, 9AM–6PM PHT.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <a
            href="mailto:support@yourstore.ph"
            className="inline-flex items-center justify-center gap-2 bg-white text-primary-600 font-semibold px-5 py-2.5 rounded-lg hover:bg-primary-50 transition-colors text-sm"
          >
            <MessageCircle size={15} />
            Email Support
          </a>
          <Link
            href="/account/orders"
            className="inline-flex items-center justify-center gap-2 bg-primary-700 hover:bg-primary-800 text-white font-semibold px-5 py-2.5 rounded-lg transition-colors text-sm"
          >
            <Package size={15} />
            View My Orders
          </Link>
        </div>
      </div>
    </div>
  );
}
