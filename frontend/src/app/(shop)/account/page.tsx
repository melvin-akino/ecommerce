'use client';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { User, Package, Heart, MapPin, Lock, Upload, Loader2, CheckCircle } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useLanguageStore } from '@/store/languageStore';
import { userApi } from '@/lib/api';
import Link from 'next/link';
import Image from 'next/image';
import toast from 'react-hot-toast';

export default function AccountPage() {
  const router = useRouter();
  const { user, isAuthenticated, fetchMe } = useAuthStore();
  const { t, language, toggle } = useLanguageStore();
  const [activeTab, setActiveTab] = useState<'profile' | 'password' | 'addresses'>('profile');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => { if (!isAuthenticated) router.push('/auth/login'); }, [isAuthenticated, router]);

  const { register, handleSubmit, reset, formState: { isDirty } } = useForm({
    defaultValues: {
      first_name: user?.first_name ?? '',
      last_name: user?.last_name ?? '',
      phone: user?.phone ?? '',
      preferred_language: user?.preferred_language ?? 'en',
    },
  });

  useEffect(() => {
    if (user) reset({ first_name: user.first_name, last_name: user.last_name, phone: user.phone ?? '', preferred_language: user.preferred_language });
  }, [user, reset]);

  const { register: regPwd, handleSubmit: handlePwd, reset: resetPwd, formState: { errors: pwdErrors } } = useForm();

  const onSaveProfile = async (data: any) => {
    setIsSaving(true);
    try {
      await userApi.updateProfile(data);
      await fetchMe();
      toast.success('Profile updated!');
    } catch (e: any) {
      toast.error(e.response?.data?.error || 'Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  const onChangePassword = async (data: any) => {
    if (data.new_password !== data.confirm_password) { toast.error('Passwords do not match'); return; }
    setIsSaving(true);
    try {
      await userApi.changePassword({ current_password: data.current_password, new_password: data.new_password });
      resetPwd();
      toast.success('Password changed!');
    } catch (e: any) {
      toast.error(e.response?.data?.error || 'Failed to change password');
    } finally {
      setIsSaving(false);
    }
  };

  const TABS = [
    { id: 'profile' as const, label: t.account.profile, icon: User },
    { id: 'password' as const, label: t.account.change_password, icon: Lock },
  ];

  const QUICK_LINKS = [
    { href: '/account/orders', icon: Package, label: t.account.orders, count: null },
    { href: '/account/wishlist', icon: Heart, label: t.account.wishlist, count: null },
    { href: '/account/addresses', icon: MapPin, label: t.account.addresses, count: null },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="section-title mb-8">{t.account.title}</h1>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="lg:col-span-1 space-y-4">
          <div className="card p-5 text-center">
            <div className="w-20 h-20 mx-auto rounded-full overflow-hidden bg-primary-100 flex items-center justify-center mb-3">
              {user?.avatar ? (
                <Image src={user.avatar} alt="avatar" width={80} height={80} className="object-cover" />
              ) : (
                <span className="text-3xl font-bold text-primary-600">{user?.first_name?.[0]}</span>
              )}
            </div>
            <h2 className="font-bold text-gray-900">{user?.first_name} {user?.last_name}</h2>
            <p className="text-xs text-gray-500 mt-0.5">{user?.email}</p>
            {user?.is_verified ? (
              <span className="inline-flex items-center space-x-1 mt-2 text-xs text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
                <CheckCircle size={12} /><span>Verified</span>
              </span>
            ) : (
              <span className="inline-block mt-2 text-xs text-yellow-600 bg-yellow-50 px-2 py-0.5 rounded-full">Not Verified</span>
            )}
          </div>

          <div className="card overflow-hidden">
            {QUICK_LINKS.map(({ href, icon: Icon, label }) => (
              <Link key={href} href={href} className="flex items-center space-x-3 px-4 py-3 hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-0">
                <Icon size={18} className="text-gray-400" />
                <span className="text-sm font-medium text-gray-700">{label}</span>
              </Link>
            ))}
          </div>
        </div>

        {/* Main content */}
        <div className="lg:col-span-3">
          <div className="card overflow-hidden">
            {/* Tabs */}
            <div className="flex border-b border-gray-100">
              {TABS.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setActiveTab(id)}
                  className={`flex items-center space-x-2 px-5 py-4 text-sm font-medium border-b-2 transition-colors ${activeTab === id ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                >
                  <Icon size={16} /><span>{label}</span>
                </button>
              ))}
            </div>

            <div className="p-6">
              {activeTab === 'profile' && (
                <form onSubmit={handleSubmit(onSaveProfile)} className="space-y-5">
                  <h3 className="font-semibold text-gray-900">{t.account.personal_info}</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">{t.auth.first_name}</label>
                      <input {...register('first_name')} className="input-field" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">{t.auth.last_name}</label>
                      <input {...register('last_name')} className="input-field" />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">{t.auth.phone}</label>
                      <input {...register('phone')} type="tel" className="input-field" placeholder="09XX XXX XXXX" />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">Preferred Language</label>
                      <select {...register('preferred_language')} className="input-field">
                        <option value="en">English</option>
                        <option value="fil">Filipino (Tagalog)</option>
                      </select>
                    </div>
                  </div>
                  <button type="submit" disabled={isSaving || !isDirty} className="btn-primary flex items-center space-x-2">
                    {isSaving && <Loader2 size={16} className="animate-spin" />}
                    <span>{t.account.save_changes}</span>
                  </button>
                </form>
              )}

              {activeTab === 'password' && (
                <form onSubmit={handlePwd(onChangePassword)} className="space-y-5">
                  <h3 className="font-semibold text-gray-900">{t.account.change_password}</h3>
                  {[
                    { name: 'current_password', label: t.account.current_password },
                    { name: 'new_password', label: t.account.new_password },
                    { name: 'confirm_password', label: t.account.confirm_password },
                  ].map(({ name, label }) => (
                    <div key={name}>
                      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                      <input {...regPwd(name, { required: true })} type="password" className="input-field" placeholder="••••••••" />
                    </div>
                  ))}
                  <button type="submit" disabled={isSaving} className="btn-primary flex items-center space-x-2">
                    {isSaving && <Loader2 size={16} className="animate-spin" />}
                    <span>Update Password</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
