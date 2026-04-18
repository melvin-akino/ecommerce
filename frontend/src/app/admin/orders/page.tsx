'use client';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Search, Filter, Truck, CheckCircle, X } from 'lucide-react';
import { adminApi } from '@/lib/api';
import { formatCurrency } from '@/lib/currency';
import toast from 'react-hot-toast';
import dayjs from 'dayjs';

const STATUS_OPTIONS = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];
const COURIER_OPTIONS = [
  { value: 'lbc', label: 'LBC Express' },
  { value: 'jnt', label: 'J&T Express' },
  { value: 'ninjavan', label: 'Ninja Van' },
];

export default function AdminOrdersPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [editStatus, setEditStatus] = useState('');
  const [editCourier, setEditCourier] = useState('');
  const [editTracking, setEditTracking] = useState('');
  const [editNotes, setEditNotes] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-orders', search, statusFilter],
    queryFn: () => adminApi.getOrders({ search: search || undefined, status: statusFilter || undefined, limit: 20 }).then((r) => r.data),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: object }) => adminApi.updateOrder(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-orders'] });
      toast.success('Order updated!');
      setSelectedOrder(null);
    },
    onError: (e: any) => toast.error(e.response?.data?.error || 'Update failed'),
  });

  const orders = data?.orders ?? [];

  const openEdit = (order: any) => {
    setSelectedOrder(order);
    setEditStatus(order.status);
    setEditCourier(order.shipping_courier ?? '');
    setEditTracking(order.tracking_number ?? '');
    setEditNotes(order.admin_notes ?? '');
  };

  const saveOrder = () => {
    updateMutation.mutate({
      id: selectedOrder.id,
      data: {
        status: editStatus,
        shipping_courier: editCourier || undefined,
        tracking_number: editTracking || undefined,
        admin_notes: editNotes || undefined,
        shipped_at: editStatus === 'shipped' ? new Date().toISOString() : undefined,
        delivered_at: editStatus === 'delivered' ? new Date().toISOString() : undefined,
      },
    });
  };

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-48">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search order number..." className="input-field pl-9 py-2 text-sm" />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-field py-2 text-sm w-40">
          <option value="">All Status</option>
          {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                {['Order #', 'Customer', 'Items', 'Total', 'Payment', 'Status', 'Date', 'Actions'].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {isLoading ? (
                <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-400">Loading...</td></tr>
              ) : orders.map((order: any) => (
                <tr key={order.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-primary-600 whitespace-nowrap">#{order.order_number}</td>
                  <td className="px-4 py-3">
                    <div className="font-medium">{order.user?.first_name} {order.user?.last_name}</div>
                    <div className="text-xs text-gray-400">{order.user?.email}</div>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{order.items?.length ?? '-'}</td>
                  <td className="px-4 py-3 font-semibold">{formatCurrency(order.total_amount)}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-col space-y-1">
                      <span className={`badge text-xs ${order.payment_status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>{order.payment_status}</span>
                      <span className="text-xs text-gray-400">{order.payment_method}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`badge text-xs ${
                      order.status === 'delivered' ? 'bg-green-100 text-green-700' :
                      order.status === 'shipped' ? 'bg-blue-100 text-blue-700' :
                      order.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                      order.status === 'processing' ? 'bg-purple-100 text-purple-700' :
                      'bg-yellow-100 text-yellow-700'
                    }`}>{order.status}</span>
                  </td>
                  <td className="px-4 py-3 text-gray-500 whitespace-nowrap">{dayjs(order.created_at).format('MM/DD/YY')}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => openEdit(order)} className="btn-secondary py-1 px-3 text-xs">Manage</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h2 className="text-lg font-bold">Manage Order #{selectedOrder.order_number}</h2>
              <button onClick={() => setSelectedOrder(null)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
            </div>
            <div className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Order Status</label>
                <select value={editStatus} onChange={(e) => setEditStatus(e.target.value)} className="input-field">
                  {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              {(editStatus === 'shipped' || editStatus === 'delivered') && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Courier</label>
                    <select value={editCourier} onChange={(e) => setEditCourier(e.target.value)} className="input-field">
                      <option value="">Select courier</option>
                      {COURIER_OPTIONS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Tracking Number</label>
                    <input value={editTracking} onChange={(e) => setEditTracking(e.target.value)} placeholder="Enter tracking number" className="input-field" />
                  </div>
                </>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Admin Notes</label>
                <textarea value={editNotes} onChange={(e) => setEditNotes(e.target.value)} rows={3} className="input-field resize-none" placeholder="Internal notes..." />
              </div>

              {/* Shipping address */}
              <div className="bg-gray-50 rounded-lg p-4 text-sm">
                <p className="font-medium text-gray-700 mb-2">Shipping Address</p>
                <p>{selectedOrder.shipping_address?.first_name} {selectedOrder.shipping_address?.last_name}</p>
                <p className="text-gray-600">{selectedOrder.shipping_address?.address_line1}</p>
                <p className="text-gray-600">{selectedOrder.shipping_address?.barangay}, {selectedOrder.shipping_address?.city}</p>
                <p className="text-gray-600">{selectedOrder.shipping_address?.province} {selectedOrder.shipping_address?.postal_code}</p>
                <p className="text-gray-600">{selectedOrder.shipping_address?.phone}</p>
              </div>

              <div className="flex space-x-3">
                <button onClick={() => setSelectedOrder(null)} className="btn-secondary flex-1">Cancel</button>
                <button onClick={saveOrder} disabled={updateMutation.isPending} className="btn-primary flex-1 flex items-center justify-center space-x-2">
                  <CheckCircle size={16} />
                  <span>{updateMutation.isPending ? 'Saving...' : 'Save Changes'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
