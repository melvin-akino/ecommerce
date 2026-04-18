'use client';
import { useQuery } from '@tanstack/react-query';
import { ShoppingCart, Users, Package, DollarSign, TrendingUp, Clock, CheckCircle, XCircle } from 'lucide-react';
import { adminApi } from '@/lib/api';
import { formatCurrency } from '@/lib/currency';
import Link from 'next/link';

export default function AdminDashboard() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: () => adminApi.getStats().then((r) => r.data),
    refetchInterval: 60000,
  });

  const { data: ordersData } = useQuery({
    queryKey: ['admin-recent-orders'],
    queryFn: () => adminApi.getOrders({ limit: 5, sort: 'created_at', order: 'DESC' }).then((r) => r.data),
  });

  const recentOrders = ordersData?.orders ?? [];

  const STAT_CARDS = [
    { label: 'Total Revenue', value: formatCurrency(stats?.total_revenue ?? 0), icon: DollarSign, color: 'bg-green-50 text-green-600', change: '+12%' },
    { label: 'This Month', value: formatCurrency(stats?.month_revenue ?? 0), icon: TrendingUp, color: 'bg-blue-50 text-blue-600', change: '+8%' },
    { label: 'Total Orders', value: stats?.total_orders ?? 0, icon: ShoppingCart, color: 'bg-purple-50 text-purple-600', change: `+${stats?.today_orders ?? 0} today` },
    { label: 'Total Customers', value: stats?.total_users ?? 0, icon: Users, color: 'bg-orange-50 text-orange-600', change: 'registered' },
    { label: 'Active Products', value: stats?.total_products ?? 0, icon: Package, color: 'bg-pink-50 text-pink-600', change: 'in catalog' },
    { label: 'Pending Orders', value: stats?.pending_orders ?? 0, icon: Clock, color: 'bg-yellow-50 text-yellow-600', change: 'awaiting action' },
  ];

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <div key={i} className="bg-white rounded-xl h-24 skeleton" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {STAT_CARDS.map(({ label, value, icon: Icon, color, change }) => (
          <div key={label} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm text-gray-500 font-medium">{label}</p>
              <div className={`w-10 h-10 rounded-lg ${color} flex items-center justify-center`}>
                <Icon size={20} />
              </div>
            </div>
            <p className="text-2xl font-extrabold text-gray-900">{value}</p>
            <p className="text-xs text-gray-400 mt-1">{change}</p>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { href: '/admin/products', label: 'Add Product', color: 'bg-primary-600 hover:bg-primary-700' },
          { href: '/admin/orders', label: 'View Orders', color: 'bg-blue-600 hover:bg-blue-700' },
          { href: '/admin/customers', label: 'Customers', color: 'bg-green-600 hover:bg-green-700' },
          { href: '/admin/coupons', label: 'Create Coupon', color: 'bg-purple-600 hover:bg-purple-700' },
        ].map(({ href, label, color }) => (
          <Link key={href} href={href} className={`${color} text-white rounded-xl p-4 text-center font-semibold text-sm transition-colors`}>
            {label}
          </Link>
        ))}
      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-bold text-gray-900">Recent Orders</h2>
          <Link href="/admin/orders" className="text-sm text-primary-600 hover:underline">View all</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                {['Order #', 'Customer', 'Amount', 'Payment', 'Status', 'Date'].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {recentOrders.map((order: any) => (
                <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 font-medium text-primary-600">#{order.order_number}</td>
                  <td className="px-4 py-3 text-gray-700">{order.user?.first_name} {order.user?.last_name}</td>
                  <td className="px-4 py-3 font-semibold">{formatCurrency(order.total_amount)}</td>
                  <td className="px-4 py-3">
                    <span className={`badge ${order.payment_status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                      {order.payment_status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`badge ${
                      order.status === 'delivered' ? 'bg-green-100 text-green-700' :
                      order.status === 'shipped' ? 'bg-blue-100 text-blue-700' :
                      order.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                      'bg-yellow-100 text-yellow-700'
                    }`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{new Date(order.created_at).toLocaleDateString('fil-PH')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
