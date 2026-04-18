'use client';
import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle, Package, ArrowRight } from 'lucide-react';

function SuccessContent() {
  const searchParams = useSearchParams();
  const orderNumber = searchParams.get('order');

  return (
    <div className="max-w-lg mx-auto px-4 py-20 text-center">
      <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
        <CheckCircle size={40} className="text-green-600" />
      </div>
      <h1 className="text-3xl font-extrabold text-gray-900 mb-3">Order Confirmed!</h1>
      {orderNumber && (
        <p className="text-gray-500 mb-2">Order Number: <strong className="text-gray-900">#{orderNumber}</strong></p>
      )}
      <p className="text-gray-500 mb-8">Thank you for your order! You will receive an email confirmation shortly.</p>

      <div className="card p-5 text-left space-y-3 mb-8">
        {[
          { icon: '📧', title: 'Email Confirmation', desc: 'Check your inbox for order details' },
          { icon: '📦', title: 'Processing', desc: 'Your order will be processed within 1-2 business days' },
          { icon: '🚚', title: 'Delivery', desc: 'Shipping via LBC, J&T Express, or Ninja Van' },
        ].map(({ icon, title, desc }) => (
          <div key={title} className="flex space-x-3">
            <span className="text-2xl">{icon}</span>
            <div>
              <p className="font-semibold text-gray-800 text-sm">{title}</p>
              <p className="text-xs text-gray-500">{desc}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Link href="/account/orders" className="btn-primary flex items-center justify-center space-x-2">
          <Package size={18} />
          <span>Track My Orders</span>
        </Link>
        <Link href="/products" className="btn-secondary flex items-center justify-center space-x-2">
          <span>Continue Shopping</span>
          <ArrowRight size={18} />
        </Link>
      </div>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return <Suspense><SuccessContent /></Suspense>;
}
