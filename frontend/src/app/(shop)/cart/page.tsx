'use client';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Minus, Plus, Trash2, Tag, ArrowRight, ShoppingBag } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import { useLanguageStore } from '@/store/languageStore';
import { formatCurrency } from '@/lib/currency';
import { shippingApi } from '@/lib/api';

export default function CartPage() {
  const { cart, isLoading, fetchCart, updateItem, removeItem, applyCoupon } = useCartStore();
  const { t } = useLanguageStore();
  const [couponCode, setCouponCode] = useState('');
  const [province, setProvince] = useState('Metro Manila');
  const [shippingRate, setShippingRate] = useState(80);

  useEffect(() => { fetchCart(); }, [fetchCart]);

  useEffect(() => {
    shippingApi.getRates(province).then((r) => setShippingRate(r.data.rate)).catch(() => {});
  }, [province]);

  const items = cart?.items ?? [];
  const subtotal = cart?.subtotal ?? 0;
  const discount = cart?.discount ?? 0;
  const tax = (subtotal - discount) * 0.12;
  const total = subtotal - discount + shippingRate + tax;
  const freeShippingThreshold = 1500;
  const remaining = freeShippingThreshold - subtotal;

  if (items.length === 0 && !isLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <div className="text-7xl mb-6">🛒</div>
        <h1 className="text-2xl font-bold text-gray-900 mb-3">{t.cart.empty}</h1>
        <p className="text-gray-500 mb-8">Your cart is waiting to be filled with amazing products!</p>
        <Link href="/products" className="btn-primary inline-flex items-center space-x-2">
          <ShoppingBag size={18} />
          <span>{t.cart.start_shopping}</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="section-title mb-8">{t.cart.title} ({items.length})</h1>

      {/* Free shipping progress */}
      {subtotal < freeShippingThreshold && (
        <div className="bg-primary-50 border border-primary-100 rounded-xl p-4 mb-6">
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="text-primary-700 font-medium">
              {t.cart.free_shipping_progress.replace('{{amount}}', formatCurrency(remaining))}
            </span>
            <span className="text-primary-600 font-bold">{Math.round((subtotal / freeShippingThreshold) * 100)}%</span>
          </div>
          <div className="h-2 bg-primary-100 rounded-full overflow-hidden">
            <div className="h-full bg-primary-600 rounded-full transition-all duration-500" style={{ width: `${Math.min(100, (subtotal / freeShippingThreshold) * 100)}%` }} />
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart items */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => {
            const price = item.product.price + (item.variant?.price_modifier ?? 0);
            const imageUrl = item.product.images?.[0]?.url ?? '/placeholder-product.jpg';
            return (
              <div key={item.id} className="card p-4 flex space-x-4">
                <Link href={`/products/${item.product.slug}`} className="flex-shrink-0">
                  <div className="relative w-20 h-20 rounded-lg overflow-hidden bg-gray-50">
                    <Image src={imageUrl} alt={item.product.name} fill className="object-cover" />
                  </div>
                </Link>
                <div className="flex-1 min-w-0">
                  <Link href={`/products/${item.product.slug}`} className="font-medium text-gray-900 hover:text-primary-600 line-clamp-2 text-sm">
                    {item.product.name}
                  </Link>
                  {item.variant && (
                    <p className="text-xs text-gray-500 mt-0.5">{item.variant.name}</p>
                  )}
                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                      <button onClick={() => updateItem(item.id, item.quantity - 1)} className="px-2 py-1 hover:bg-gray-50 text-gray-600">
                        <Minus size={14} />
                      </button>
                      <span className="px-3 text-sm font-medium">{item.quantity}</span>
                      <button onClick={() => updateItem(item.id, item.quantity + 1)} className="px-2 py-1 hover:bg-gray-50 text-gray-600">
                        <Plus size={14} />
                      </button>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className="font-bold text-gray-900">{formatCurrency(price * item.quantity)}</span>
                      <button onClick={() => removeItem(item.id)} className="text-red-400 hover:text-red-600 transition-colors">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary */}
        <div className="lg:col-span-1 space-y-4">
          {/* Coupon */}
          <div className="card p-4">
            <h3 className="font-semibold text-gray-900 mb-3 flex items-center space-x-2">
              <Tag size={16} className="text-primary-600" />
              <span>{t.cart.coupon_code}</span>
            </h3>
            <div className="flex space-x-2">
              <input
                type="text"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                placeholder="Enter coupon code"
                className="input-field text-sm py-2 flex-1"
              />
              <button onClick={() => applyCoupon(couponCode)} className="btn-primary py-2 px-4 text-sm whitespace-nowrap">
                {t.cart.apply_coupon}
              </button>
            </div>
            {cart?.coupon_code && (
              <p className="text-xs text-green-600 mt-2">✓ Coupon "{cart.coupon_code}" applied</p>
            )}
          </div>

          {/* Shipping calculator */}
          <div className="card p-4">
            <h3 className="font-semibold text-gray-900 mb-3">Shipping Calculator</h3>
            <select value={province} onChange={(e) => setProvince(e.target.value)} className="input-field text-sm py-2">
              {['Metro Manila', 'Cebu', 'Davao', 'Iloilo', 'Other Luzon', 'Visayas', 'Mindanao'].map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
            <p className="text-sm text-gray-600 mt-2">Estimated shipping: <strong>{formatCurrency(shippingRate)}</strong></p>
          </div>

          {/* Order summary */}
          <div className="card p-5 space-y-3">
            <h3 className="font-bold text-gray-900 text-lg">Order Summary</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">{t.cart.subtotal}</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>{t.cart.discount}</span>
                  <span>-{formatCurrency(discount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-600">{t.cart.shipping}</span>
                <span>{province === 'Metro Manila' && subtotal >= freeShippingThreshold ? <span className="text-green-600 font-medium">FREE</span> : formatCurrency(shippingRate)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">{t.cart.tax}</span>
                <span>{formatCurrency(tax)}</span>
              </div>
              <div className="flex justify-between text-base font-bold border-t border-gray-100 pt-3">
                <span>{t.cart.total}</span>
                <span className="text-primary-600">{formatCurrency(total)}</span>
              </div>
            </div>

            <Link href="/checkout" className="btn-primary w-full flex items-center justify-center space-x-2 py-3 mt-4">
              <span>{t.cart.checkout}</span>
              <ArrowRight size={18} />
            </Link>
            <Link href="/products" className="btn-secondary w-full text-center py-2.5 text-sm block">
              {t.cart.continue_shopping}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
