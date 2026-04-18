'use client';
import Link from 'next/link';
import Image from 'next/image';
import { ShoppingBag, Truck, Shield, Headphones, ArrowRight, Star } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { productApi, categoryApi } from '@/lib/api';
import ProductCard from '@/components/products/ProductCard';
import { useLanguageStore } from '@/store/languageStore';
import type { Product, Category } from '@/types';

export default function HomePage() {
  const { t, language } = useLanguageStore();

  const { data: featuredData } = useQuery({
    queryKey: ['featured-products'],
    queryFn: () => productApi.getFeatured().then((r) => r.data),
  });

  const { data: newArrivals } = useQuery({
    queryKey: ['new-arrivals'],
    queryFn: () => productApi.getAll({ limit: 8, sort: 'created_at', order: 'DESC' }).then((r) => r.data),
  });

  const { data: catData } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoryApi.getAll().then((r) => r.data),
  });

  const featured: Product[] = featuredData?.products ?? [];
  const arrivals: Product[] = newArrivals?.products ?? [];
  const categories: Category[] = catData?.categories ?? [];

  const features = [
    { icon: Truck, title: t.home.free_shipping, desc: t.home.free_shipping_desc },
    { icon: Shield, title: t.home.secure_payment, desc: t.home.secure_payment_desc },
    { icon: ShoppingBag, title: t.home.fast_delivery, desc: t.home.fast_delivery_desc },
    { icon: Headphones, title: t.home.support, desc: t.home.support_desc },
  ];

  return (
    <div className="space-y-16 pb-16">
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-primary-700 to-primary-900 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-96 h-96 bg-white rounded-full -translate-x-1/2 -translate-y-1/2" />
          <div className="absolute bottom-0 right-0 w-64 h-64 bg-white rounded-full translate-x-1/2 translate-y-1/2" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28 flex flex-col md:flex-row items-center">
          <div className="flex-1 text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start space-x-2 mb-4">
              <span className="text-ph-yellow text-sm font-semibold uppercase tracking-widest">🇵🇭 Philippines</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-extrabold leading-tight mb-6">
              {t.home.hero_title}
            </h1>
            <p className="text-lg md:text-xl text-primary-100 mb-8 max-w-xl">
              {t.home.hero_subtitle}
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center md:justify-start space-y-3 sm:space-y-0 sm:space-x-4">
              <Link href="/products" className="bg-white text-primary-700 hover:bg-primary-50 font-bold py-3 px-8 rounded-xl transition-colors text-lg shadow-lg">
                {t.home.shop_now}
              </Link>
              <Link href="/products?featured=true" className="border-2 border-white text-white hover:bg-white hover:text-primary-700 font-bold py-3 px-8 rounded-xl transition-colors text-lg">
                {t.home.featured}
              </Link>
            </div>
          </div>
          <div className="mt-10 md:mt-0 md:flex-1 flex justify-center">
            <div className="bg-white/10 backdrop-blur rounded-2xl p-6 space-y-3 max-w-xs w-full">
              {[
                { label: 'Payment Methods', items: ['GCash', 'Maya', 'DragonPay', 'PayPal', 'COD'] },
                { label: 'Shipping Partners', items: ['LBC', 'J&T Express', 'Ninja Van'] },
              ].map(({ label, items }) => (
                <div key={label}>
                  <p className="text-xs text-primary-200 uppercase tracking-wide mb-2">{label}</p>
                  <div className="flex flex-wrap gap-2">
                    {items.map((item) => (
                      <span key={item} className="bg-white/20 text-white text-xs px-2.5 py-1 rounded-full font-medium">{item}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {features.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex flex-col items-center text-center p-5 card">
              <div className="w-12 h-12 bg-primary-50 rounded-full flex items-center justify-center mb-3">
                <Icon className="text-primary-600" size={22} />
              </div>
              <h3 className="font-semibold text-sm text-gray-900">{title}</h3>
              <p className="text-xs text-gray-500 mt-1">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="section-title">{t.home.categories}</h2>
            <Link href="/products" className="text-primary-600 hover:underline text-sm flex items-center space-x-1">
              <span>{t.common.view_all}</span><ArrowRight size={16} />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {categories.slice(0, 6).map((cat) => (
              <Link
                key={cat.id}
                href={`/products?category=${cat.slug}`}
                className="card p-4 flex flex-col items-center text-center hover:shadow-md hover:border-primary-200 border-2 border-transparent transition-all duration-200 group"
              >
                {cat.image ? (
                  <div className="relative w-14 h-14 mb-3">
                    <Image src={cat.image} alt={cat.name} fill className="object-contain" />
                  </div>
                ) : (
                  <div className="w-14 h-14 bg-primary-50 rounded-full flex items-center justify-center mb-3 group-hover:bg-primary-100 transition-colors">
                    <ShoppingBag className="text-primary-600" size={24} />
                  </div>
                )}
                <span className="text-sm font-medium text-gray-700 group-hover:text-primary-600 transition-colors">
                  {language === 'fil' && cat.name_fil ? cat.name_fil : cat.name}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured Products */}
      {featured.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="section-title">{t.home.featured}</h2>
            <Link href="/products?featured=true" className="text-primary-600 hover:underline text-sm flex items-center space-x-1">
              <span>{t.common.view_all}</span><ArrowRight size={16} />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {featured.slice(0, 10).map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}

      {/* New Arrivals */}
      {arrivals.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="section-title">{t.home.new_arrivals}</h2>
            <Link href="/products?sort=created_at&order=DESC" className="text-primary-600 hover:underline text-sm flex items-center space-x-1">
              <span>{t.common.view_all}</span><ArrowRight size={16} />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {arrivals.slice(0, 8).map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}

      {/* Promo Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-ph-blue to-primary-800 rounded-2xl p-8 md:p-12 flex flex-col md:flex-row items-center justify-between text-white">
          <div>
            <h2 className="text-2xl md:text-3xl font-extrabold mb-2">COD Available Nationwide!</h2>
            <p className="text-primary-200">Cash on Delivery across all 7,641 islands of the Philippines</p>
          </div>
          <Link href="/products" className="mt-4 md:mt-0 bg-white text-primary-700 hover:bg-primary-50 font-bold py-3 px-8 rounded-xl transition-colors whitespace-nowrap">
            {t.home.shop_now}
          </Link>
        </div>
      </section>
    </div>
  );
}
