'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Package, ChevronRight, RefreshCw } from 'lucide-react';
import { orderApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { useRouter } from 'next/navigation';
import { formatCurrency } from '@/lib/currency';
import { useLanguageStore } from '@/store/languageStore';
import type { Order } from '@/types';
import dayjs from 'dayjs';

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-700',
  confirmed: 'bg-blue-100 text-blue-700',
  processing: 'bg-purple-100 text-purple-700',
  shipped: 'bg-indigo-100 text-indigo-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
  refunded: 'bg-gray-100 text-gray-700',
};

export default function OrdersPage() {
  const { isAuthenticated } = useAuthStore();
  const router = useRouter();
  const { t } = useLanguageStore();
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => { if (!isAuthenticated) router.push('/auth/login'); }, [isAuthenticated, router]);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['orders', statusFilter],
    queryFn: () => orderApi.getAll({ status: statusFilter || undefined, limit: 20 }).then((r) => r.data),
    enabled: isAuthenticated,
  });

  const orders: Order[] = data?.orders ?? [];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="section-title">{t.account.orders}</h1>
        <button onClick={() => refetch()} className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100">
          <RefreshCw size={18} />
        </button>
      </div>

      {/* Status filter */}
      <div className="flex items-center space-x-2 mb-6 overflow-x-auto pb-2">
        {['', 'pending', 'confirmed', 'shipped', 'delivered', 'cancelled'].map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${statusFilter === s ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
          >
            {s === '' ? 'All Orders' : t.order[s as keyof typeof t.order] || s}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => <div key={i} className="card p-4 h-24 skeleton" />)}
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-16">
          <Package size={48} className="text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-700 mb-2">{t.order.no_orders}</h3>
          <p className="text-gray-500 mb-6">Start shopping and your orders will appear here.</p>
          <Link href="/products" className="btn-primary">Start Shopping</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Link key={order.id} href={`/account/orders/${order.id}`} className="card p-4 flex items-center space-x-4 hover:shadow-md transition-shadow cursor-pointer group">
              <div className="w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center flex-shrink-0">
                <Package size={20} className="text-primary-600" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-gray-900 text-sm">#{order.order_number}</p>
                  <span className={`badge ${STATUS_COLORS[order.status] || 'bg-gray-100 text-gray-600'} text-xs`}>
                    {t.order[order.status as keyof typeof t.order] || order.status}
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-0.5">
                  {t.order.placed_on} {dayjs(order.created_at).format('MMM D, YYYY')} · {order.items?.length ?? 0} items
                </p>
                <div className="flex items-center justify-between mt-1">
                  <p className="text-sm font-bold text-primary-600">{formatCurrency(order.total_amount)}</p>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${order.payment_status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                    {order.payment_status === 'paid' ? t.order.paid : t.order.unpaid}
                  </span>
                </div>
              </div>
              <ChevronRight size={18} className="text-gray-400 group-hover:text-primary-600 flex-shrink-0 transition-colors" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
