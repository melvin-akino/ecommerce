'use client';
import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { CreditCard, Banknote, Smartphone, Globe, Loader2, CheckCircle } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import { useAuthStore } from '@/store/authStore';
import { orderApi, paymentApi } from '@/lib/api';
import { formatCurrency } from '@/lib/currency';
import { useLanguageStore } from '@/store/languageStore';
import type { PaymentMethod } from '@/types';
import toast from 'react-hot-toast';
import Link from 'next/link';

const addressSchema = z.object({
  first_name: z.string().min(1, 'Required'),
  last_name: z.string().min(1, 'Required'),
  phone: z.string().min(10, 'Invalid phone number'),
  address_line1: z.string().min(5, 'Required'),
  address_line2: z.string().optional(),
  barangay: z.string().min(1, 'Required'),
  city: z.string().min(1, 'Required'),
  province: z.string().min(1, 'Required'),
  postal_code: z.string().min(4, 'Required'),
  notes: z.string().optional(),
});

type AddressForm = z.infer<typeof addressSchema>;

const PAYMENT_METHODS: { id: PaymentMethod; label: string; desc: string; icon: React.ReactNode }[] = [
  { id: 'gcash', label: 'GCash', desc: 'Pay via GCash e-wallet', icon: <span className="text-blue-600 font-bold text-lg">G</span> },
  { id: 'maya', label: 'Maya', desc: 'Pay via Maya (PayMaya)', icon: <span className="text-green-600 font-bold text-lg">M</span> },
  { id: 'dragonpay', label: 'DragonPay', desc: 'Bank, 7-Eleven, Cebuana, and more', icon: <span className="text-red-600 font-bold text-sm">DP</span> },
  { id: 'paypal', label: 'PayPal', desc: 'Pay via PayPal or credit card', icon: <Globe size={20} className="text-blue-700" /> },
  { id: 'cod', label: 'Cash on Delivery', desc: 'Pay when your order arrives', icon: <Banknote size={20} className="text-green-600" /> },
];

export default function CheckoutPage() {
  const router = useRouter();
  const { t } = useLanguageStore();
  const { cart, fetchCart, clearCart } = useCartStore();
  const { isAuthenticated, user } = useAuthStore();
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [step, setStep] = useState<'shipping' | 'payment' | 'review'>('shipping');

  useEffect(() => { fetchCart(); }, [fetchCart]);
  useEffect(() => { if (!isAuthenticated) router.push('/auth/login?redirect=/checkout'); }, [isAuthenticated, router]);

  const { register, handleSubmit, formState: { errors }, watch } = useForm<AddressForm>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      first_name: user?.first_name ?? '',
      last_name: user?.last_name ?? '',
      phone: user?.phone ?? '',
    },
  });

  const province = watch('province', 'Metro Manila');
  const shippingFee = ['Metro Manila', 'Bulacan', 'Cavite', 'Laguna', 'Rizal'].includes(province) ? 80 : 150;
  const subtotal = cart?.subtotal ?? 0;
  const tax = subtotal * 0.12;
  const total = subtotal + shippingFee + tax;

  const items = cart?.items ?? [];

  const onSubmit = async (formData: AddressForm) => {
    if (items.length === 0) { toast.error('Your cart is empty'); return; }
    setIsSubmitting(true);
    try {
      const { notes, ...shippingAddress } = formData;
      const { data } = await orderApi.create({
        payment_method: paymentMethod,
        shipping_address: { ...shippingAddress, country: 'Philippines' },
        notes,
        coupon_code: cart?.coupon_code,
      });

      const order = data.order;

      if (paymentMethod === 'cod') {
        toast.success('Order placed successfully!');
        router.push(`/checkout/success?order=${order.order_number}`);
        return;
      }

      // Redirect to payment gateway
      let paymentResult;
      if (paymentMethod === 'gcash') paymentResult = await paymentApi.initiateGCash(order.id);
      else if (paymentMethod === 'maya') paymentResult = await paymentApi.initiateMaya(order.id);
      else if (paymentMethod === 'dragonpay') paymentResult = await paymentApi.initiateDragonPay(order.id);
      else if (paymentMethod === 'paypal') paymentResult = await paymentApi.initiatePayPal(order.id);

      if (paymentResult?.data?.redirect_url) {
        window.location.href = paymentResult.data.redirect_url;
      }
    } catch (e: any) {
      toast.error(e.response?.data?.error || 'Failed to place order');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (items.length === 0 && !isSubmitting) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500 mb-4">Your cart is empty</p>
        <Link href="/products" className="btn-primary">Start Shopping</Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="section-title mb-8">{t.checkout.title}</h1>

      {/* Steps */}
      <div className="flex items-center space-x-4 mb-8">
        {(['shipping', 'payment', 'review'] as const).map((s, idx) => (
          <div key={s} className="flex items-center">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${step === s || (idx === 0 && step !== 'shipping') ? 'bg-primary-600 text-white' : 'bg-gray-200 text-gray-500'}`}>
              {idx + 1}
            </div>
            <span className={`ml-2 text-sm font-medium hidden sm:block capitalize ${step === s ? 'text-primary-600' : 'text-gray-400'}`}>{s}</span>
            {idx < 2 && <div className="w-8 sm:w-16 h-0.5 bg-gray-200 mx-2" />}
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {/* Shipping Info */}
            <div className="card p-6">
              <h2 className="font-bold text-gray-900 text-lg mb-5">{t.checkout.shipping_info}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { name: 'first_name', label: t.auth.first_name, placeholder: 'Juan' },
                  { name: 'last_name', label: t.auth.last_name, placeholder: 'dela Cruz' },
                  { name: 'phone', label: t.auth.phone, placeholder: '09XX XXX XXXX', col2: false },
                  { name: 'address_line1', label: 'Street Address', placeholder: '123 Main St, Unit 4' },
                  { name: 'address_line2', label: 'Apartment, Suite (optional)', placeholder: '' },
                  { name: 'barangay', label: 'Barangay', placeholder: 'Barangay San Antonio' },
                  { name: 'city', label: 'City / Municipality', placeholder: 'Makati City' },
                  { name: 'province', label: 'Province', placeholder: 'Metro Manila' },
                  { name: 'postal_code', label: 'Postal Code', placeholder: '1200' },
                ].map(({ name, label, placeholder }) => (
                  <div key={name} className={name === 'address_line1' || name === 'address_line2' || name === 'phone' ? 'sm:col-span-2' : ''}>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                    <input
                      {...register(name as keyof AddressForm)}
                      placeholder={placeholder}
                      className={`input-field ${errors[name as keyof AddressForm] ? 'border-red-400 focus:ring-red-400' : ''}`}
                    />
                    {errors[name as keyof AddressForm] && (
                      <p className="text-xs text-red-500 mt-1">{errors[name as keyof AddressForm]?.message}</p>
                    )}
                  </div>
                ))}
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t.checkout.notes}</label>
                  <textarea {...register('notes')} placeholder={t.checkout.notes_placeholder} rows={3} className="input-field resize-none" />
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div className="card p-6">
              <h2 className="font-bold text-gray-900 text-lg mb-5">{t.checkout.payment_method}</h2>
              <div className="space-y-3">
                {PAYMENT_METHODS.map(({ id, label, desc, icon }) => (
                  <label key={id} className={`flex items-center space-x-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${paymentMethod === id ? 'border-primary-500 bg-primary-50' : 'border-gray-200 hover:border-gray-300'}`}>
                    <input type="radio" name="payment" value={id} checked={paymentMethod === id} onChange={() => setPaymentMethod(id)} className="sr-only" />
                    <div className="w-10 h-10 rounded-lg bg-white border border-gray-200 flex items-center justify-center flex-shrink-0 shadow-sm">
                      {icon}
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900 text-sm">{label}</p>
                      <p className="text-xs text-gray-500">{desc}</p>
                    </div>
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${paymentMethod === id ? 'border-primary-600' : 'border-gray-300'}`}>
                      {paymentMethod === id && <div className="w-2.5 h-2.5 bg-primary-600 rounded-full" />}
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="card p-5 sticky top-24">
              <h2 className="font-bold text-gray-900 text-lg mb-4">{t.checkout.order_summary}</h2>
              <div className="space-y-3 max-h-64 overflow-y-auto mb-4">
                {items.map((item) => {
                  const price = item.product.price + (item.variant?.price_modifier ?? 0);
                  const imgUrl = item.product.images?.[0]?.url ?? '/placeholder-product.jpg';
                  return (
                    <div key={item.id} className="flex space-x-3 text-sm">
                      <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-gray-50 flex-shrink-0">
                        <Image src={imgUrl} alt={item.product.name} fill className="object-cover" />
                        <span className="absolute -top-1 -right-1 bg-primary-600 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">{item.quantity}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-gray-800 font-medium truncate">{item.product.name}</p>
                        {item.variant && <p className="text-xs text-gray-500">{item.variant.name}</p>}
                      </div>
                      <span className="font-medium">{formatCurrency(price * item.quantity)}</span>
                    </div>
                  );
                })}
              </div>
              <div className="space-y-2 text-sm border-t border-gray-100 pt-4">
                <div className="flex justify-between"><span className="text-gray-600">Subtotal</span><span>{formatCurrency(subtotal)}</span></div>
                <div className="flex justify-between"><span className="text-gray-600">Shipping</span><span>{formatCurrency(shippingFee)}</span></div>
                <div className="flex justify-between"><span className="text-gray-600">VAT (12%)</span><span>{formatCurrency(tax)}</span></div>
                <div className="flex justify-between font-bold text-base border-t border-gray-100 pt-2">
                  <span>Total</span><span className="text-primary-600">{formatCurrency(total)}</span>
                </div>
              </div>
              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-primary w-full py-3 mt-5 flex items-center justify-center space-x-2"
              >
                {isSubmitting ? <Loader2 size={18} className="animate-spin" /> : <CheckCircle size={18} />}
                <span>{isSubmitting ? 'Processing...' : t.checkout.place_order}</span>
              </button>
              <p className="text-xs text-gray-400 text-center mt-3">🔒 Your payment is secured with SSL encryption</p>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
