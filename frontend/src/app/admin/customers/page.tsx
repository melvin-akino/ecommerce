'use client';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Search, UserX, UserCheck, Mail } from 'lucide-react';
import { adminApi } from '@/lib/api';
import toast from 'react-hot-toast';
import dayjs from 'dayjs';

export default function AdminCustomersPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-customers', search, statusFilter],
    queryFn: () => adminApi.getCustomers({ search: search || undefined, status: statusFilter || undefined, limit: 20 }).then((r) => r.data),
  });

  const banMutation = useMutation({
    mutationFn: (id: string) => adminApi.banCustomer(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-customers'] }); toast.success('Customer banned'); },
  });

  const unbanMutation = useMutation({
    mutationFn: (id: string) => adminApi.unbanCustomer(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-customers'] }); toast.success('Customer unbanned'); },
  });

  const customers = data?.customers ?? [];

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-48">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or email..." className="input-field pl-9 py-2 text-sm" />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-field py-2 text-sm w-36">
          <option value="">All</option>
          <option value="active">Active</option>
          <option value="banned">Banned</option>
        </select>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                {['Customer', 'Email', 'Phone', 'Joined', 'Last Login', 'Status', 'Actions'].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {isLoading ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-400">Loading...</td></tr>
              ) : customers.map((customer: any) => (
                <tr key={customer.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center text-primary-600 font-semibold text-sm flex-shrink-0">
                        {customer.first_name?.[0]}
                      </div>
                      <span className="font-medium">{customer.first_name} {customer.last_name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    <div className="flex items-center space-x-1">
                      <span>{customer.email}</span>
                      {customer.is_verified && <span className="text-green-500 text-xs">✓</span>}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{customer.phone ?? '-'}</td>
                  <td className="px-4 py-3 text-gray-500 whitespace-nowrap">{dayjs(customer.created_at).format('MM/DD/YY')}</td>
                  <td className="px-4 py-3 text-gray-500 whitespace-nowrap">{customer.last_login ? dayjs(customer.last_login).format('MM/DD/YY') : '-'}</td>
                  <td className="px-4 py-3">
                    <span className={`badge ${customer.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {customer.is_active ? 'Active' : 'Banned'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center space-x-2">
                      <a href={`mailto:${customer.email}`} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Send email">
                        <Mail size={15} />
                      </a>
                      {customer.is_active ? (
                        <button onClick={() => { if (confirm('Ban this customer?')) banMutation.mutate(customer.id); }} className="p-1.5 text-red-400 hover:bg-red-50 rounded-lg transition-colors" title="Ban customer">
                          <UserX size={15} />
                        </button>
                      ) : (
                        <button onClick={() => unbanMutation.mutate(customer.id)} className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg transition-colors" title="Unban customer">
                          <UserCheck size={15} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
