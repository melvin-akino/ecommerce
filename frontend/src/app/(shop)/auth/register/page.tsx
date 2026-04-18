'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Loader2, CheckCircle } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useLanguageStore } from '@/store/languageStore';

const schema = z.object({
  first_name: z.string().min(1, 'Required').max(100),
  last_name: z.string().min(1, 'Required').max(100),
  email: z.string().email('Invalid email'),
  phone: z.string().optional(),
  password: z.string().min(8, 'At least 8 characters').regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Must contain uppercase, lowercase, and number'),
  confirm_password: z.string(),
}).refine((d) => d.password === d.confirm_password, { message: 'Passwords do not match', path: ['confirm_password'] });

export default function RegisterPage() {
  const router = useRouter();
  const { t } = useLanguageStore();
  const { register: registerUser, isLoading } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const { register, handleSubmit, formState: { errors }, watch } = useForm({ resolver: zodResolver(schema) });
  const password = watch('password', '');

  const passwordStrength = [
    { label: '8+ characters', met: password.length >= 8 },
    { label: 'Uppercase', met: /[A-Z]/.test(password) },
    { label: 'Lowercase', met: /[a-z]/.test(password) },
    { label: 'Number', met: /\d/.test(password) },
  ];

  const onSubmit = async (data: any) => {
    setError('');
    try {
      const { confirm_password, ...formData } = data;
      await registerUser(formData);
      setSuccess(true);
      setTimeout(() => router.push('/'), 2000);
    } catch (e: any) {
      setError(e.response?.data?.error || 'Registration failed. Please try again.');
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="text-center">
          <CheckCircle size={48} className="text-green-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Welcome aboard!</h2>
          <p className="text-gray-500">Redirecting you to the homepage...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center space-x-2 mb-6">
            <span className="text-2xl font-extrabold text-primary-600">Your Store</span>
            <span className="text-xs font-bold text-ph-yellow bg-ph-blue px-1.5 py-0.5 rounded">PH</span>
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">{t.auth.register}</h1>
          <p className="text-gray-500 mt-2">Create your account to start shopping</p>
        </div>

        <div className="card p-8">
          {error && <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm mb-5">{error}</div>}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t.auth.first_name}</label>
                <input {...register('first_name')} className="input-field" placeholder="Juan" />
                {errors.first_name && <p className="text-xs text-red-500 mt-1">{errors.first_name.message as string}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t.auth.last_name}</label>
                <input {...register('last_name')} className="input-field" placeholder="dela Cruz" />
                {errors.last_name && <p className="text-xs text-red-500 mt-1">{errors.last_name.message as string}</p>}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t.auth.email}</label>
              <input {...register('email')} type="email" className="input-field" placeholder="juan@example.com" />
              {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email.message as string}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t.auth.phone} <span className="text-gray-400">(optional)</span></label>
              <input {...register('phone')} type="tel" className="input-field" placeholder="09XX XXX XXXX" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t.auth.password}</label>
              <div className="relative">
                <input {...register('password')} type={showPassword ? 'text' : 'password'} className="input-field pr-10" placeholder="••••••••" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {password && (
                <div className="mt-2 grid grid-cols-2 gap-1">
                  {passwordStrength.map(({ label, met }) => (
                    <div key={label} className={`text-xs flex items-center space-x-1 ${met ? 'text-green-600' : 'text-gray-400'}`}>
                      <span>{met ? '✓' : '○'}</span><span>{label}</span>
                    </div>
                  ))}
                </div>
              )}
              {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password.message as string}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t.account.confirm_password}</label>
              <input {...register('confirm_password')} type="password" className="input-field" placeholder="••••••••" />
              {errors.confirm_password && <p className="text-xs text-red-500 mt-1">{errors.confirm_password.message as string}</p>}
            </div>

            <button type="submit" disabled={isLoading} className="btn-primary w-full py-3 flex items-center justify-center space-x-2">
              {isLoading && <Loader2 size={18} className="animate-spin" />}
              <span>{isLoading ? 'Creating account...' : t.auth.register}</span>
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            {t.auth.have_account}{' '}
            <Link href="/auth/login" className="text-primary-600 font-medium hover:underline">{t.auth.login}</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
