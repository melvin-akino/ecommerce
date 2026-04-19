'use client';
import { useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { Upload, Save, Palette, Building2, Phone, FileText, Check, X } from 'lucide-react';
import { useSiteStore, type Theme } from '@/store/siteStore';
import { useAuthStore } from '@/store/authStore';

const schema = z.object({
  company_name: z.string().min(1, 'Required').max(80),
  company_tagline: z.string().max(160).optional(),
  contact_email: z.string().email('Invalid email').optional().or(z.literal('')),
  contact_phone: z.string().max(30).optional(),
  contact_address: z.string().max(200).optional(),
  about_us: z.string().max(2000).optional(),
  social_facebook: z.string().url('Must be a URL').optional().or(z.literal('')),
  social_instagram: z.string().url('Must be a URL').optional().or(z.literal('')),
  social_twitter: z.string().url('Must be a URL').optional().or(z.literal('')),
});

type FormValues = z.infer<typeof schema>;

const THEMES: { id: Theme; label: string; description: string; primary: string; swatch: string[] }[] = [
  {
    id: 'ocean',
    label: 'Ocean Blue',
    description: 'Professional and trustworthy — ideal for tech and electronics',
    primary: '#2563eb',
    swatch: ['#eff6ff', '#bfdbfe', '#3b82f6', '#2563eb', '#1e40af'],
  },
  {
    id: 'forest',
    label: 'Forest Green',
    description: 'Fresh and eco-friendly — great for sustainable brands',
    primary: '#16a34a',
    swatch: ['#f0fdf4', '#bbf7d0', '#22c55e', '#16a34a', '#166534'],
  },
  {
    id: 'crimson',
    label: 'Crimson Rose',
    description: 'Bold and energetic — perfect for sales and promotions',
    primary: '#e11d48',
    swatch: ['#fff1f2', '#fecdd3', '#f43f5e', '#e11d48', '#9f1239'],
  },
  {
    id: 'violet',
    label: 'Royal Violet',
    description: 'Premium and luxurious — suits high-end product lines',
    primary: '#7c3aed',
    swatch: ['#f5f3ff', '#ddd6fe', '#8b5cf6', '#7c3aed', '#5b21b6'],
  },
];

const TABS = [
  { id: 'branding', label: 'Branding', icon: Building2 },
  { id: 'contact', label: 'Contact & Social', icon: Phone },
  { id: 'about', label: 'About Us', icon: FileText },
  { id: 'theme', label: 'Theme', icon: Palette },
] as const;

type Tab = typeof TABS[number]['id'];

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export default function AdminSettingsPage() {
  const { settings, updateSettings, fetchSettings } = useSiteStore();
  const { token } = useAuthStore();
  const [activeTab, setActiveTab] = useState<Tab>('branding');
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [logoPreview, setLogoPreview] = useState<string>(settings.logo_url || '');
  const [selectedTheme, setSelectedTheme] = useState<Theme>(settings.theme || 'ocean');
  const fileRef = useRef<HTMLInputElement>(null);

  const { register, handleSubmit, formState: { errors, isDirty } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      company_name: settings.company_name,
      company_tagline: settings.company_tagline,
      contact_email: settings.contact_email,
      contact_phone: settings.contact_phone,
      contact_address: settings.contact_address,
      about_us: settings.about_us,
      social_facebook: settings.social_facebook,
      social_instagram: settings.social_instagram,
      social_twitter: settings.social_twitter,
    },
  });

  const onSave = async (data: FormValues) => {
    setSaving(true);
    try {
      const payload = { ...data, theme: selectedTheme };
      const res = await fetch(`${API}/settings`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Save failed');
      const { settings: updated } = await res.json();
      updateSettings(updated);
      // Apply theme immediately
      document.documentElement.setAttribute('data-theme', selectedTheme);
      toast.success('Settings saved successfully');
    } catch {
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handleLogoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error('File too large (max 5MB)'); return; }
    if (!file.type.startsWith('image/')) { toast.error('Please select an image file'); return; }

    setLogoPreview(URL.createObjectURL(file));
    setUploadingLogo(true);

    const formData = new FormData();
    formData.append('logo', file);
    try {
      const res = await fetch(`${API}/settings/logo`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      if (!res.ok) throw new Error();
      const { logo_url } = await res.json();
      updateSettings({ logo_url });
      setLogoPreview(logo_url);
      toast.success('Logo uploaded');
    } catch {
      toast.error('Logo upload failed');
      setLogoPreview(settings.logo_url || '');
    } finally {
      setUploadingLogo(false);
    }
  };

  const removeLogo = async () => {
    const res = await fetch(`${API}/settings`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ logo_url: '' }),
    });
    if (res.ok) { updateSettings({ logo_url: '' }); setLogoPreview(''); toast.success('Logo removed'); }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Site Settings</h1>
        <p className="text-gray-500 text-sm mt-1">Customize your store's branding, contact info, and appearance.</p>
      </div>

      <form onSubmit={handleSubmit(onSave)}>
        {/* Tab bar */}
        <div className="flex gap-1 bg-gray-100 p-1 rounded-xl mb-6">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-2 flex-1 justify-center py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                activeTab === id ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Icon size={15} />
              <span className="hidden sm:inline">{label}</span>
            </button>
          ))}
        </div>

        {/* ── Branding tab ── */}
        {activeTab === 'branding' && (
          <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-6">
            <h2 className="font-semibold text-gray-900 text-lg">Brand Identity</h2>

            {/* Logo upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">Company Logo</label>
              <div className="flex items-start gap-5">
                <div className="w-40 h-20 bg-gray-50 border-2 border-dashed border-gray-200 rounded-xl flex items-center justify-center overflow-hidden relative">
                  {logoPreview ? (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={logoPreview} alt="Logo preview" className="max-h-16 max-w-full object-contain p-2" />
                      <button
                        type="button"
                        onClick={removeLogo}
                        className="absolute top-1 right-1 bg-red-100 hover:bg-red-200 text-red-600 rounded-full p-0.5 transition-colors"
                      >
                        <X size={12} />
                      </button>
                    </>
                  ) : (
                    <div className="text-center text-gray-400">
                      <Upload size={20} className="mx-auto mb-1" />
                      <span className="text-xs">No logo</span>
                    </div>
                  )}
                </div>
                <div className="space-y-2">
                  <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleLogoChange} />
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    disabled={uploadingLogo}
                    className="btn-outline text-sm py-2 px-4 flex items-center gap-2"
                  >
                    <Upload size={15} />
                    {uploadingLogo ? 'Uploading…' : 'Upload Logo'}
                  </button>
                  <p className="text-xs text-gray-400">PNG, JPG, or SVG. Max 5MB.<br />Recommended: 400×120px or wider.</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Company Name <span className="text-red-500">*</span></label>
                <input {...register('company_name')} className="input-field" placeholder="Your Store PH" />
                {errors.company_name && <p className="text-xs text-red-500 mt-1">{errors.company_name.message}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tagline</label>
                <input {...register('company_tagline')} className="input-field" placeholder="Your trusted electronics store" />
              </div>
            </div>
          </div>
        )}

        {/* ── Contact & Social tab ── */}
        {activeTab === 'contact' && (
          <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-6">
            <h2 className="font-semibold text-gray-900 text-lg">Contact Information</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input {...register('contact_email')} type="email" className="input-field" placeholder="support@yourstore.ph" />
                {errors.contact_email && <p className="text-xs text-red-500 mt-1">{errors.contact_email.message}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                <input {...register('contact_phone')} className="input-field" placeholder="+63 917 000 0000" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                <input {...register('contact_address')} className="input-field" placeholder="Manila, Philippines" />
              </div>
            </div>

            <hr className="border-gray-100" />
            <h2 className="font-semibold text-gray-900 text-lg">Social Media</h2>
            <div className="space-y-4">
              {([
                ['social_facebook', 'Facebook', 'https://facebook.com/yourstore'],
                ['social_instagram', 'Instagram', 'https://instagram.com/yourstore'],
                ['social_twitter', 'Twitter / X', 'https://twitter.com/yourstore'],
              ] as const).map(([field, label, placeholder]) => (
                <div key={field}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{label} URL</label>
                  <input {...register(field)} className="input-field" placeholder={placeholder} />
                  {errors[field] && <p className="text-xs text-red-500 mt-1">{errors[field]?.message}</p>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── About Us tab ── */}
        {activeTab === 'about' && (
          <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
            <div>
              <h2 className="font-semibold text-gray-900 text-lg">About Us</h2>
              <p className="text-sm text-gray-500 mt-1">This text appears on your About page and in marketing materials.</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">About Us Text</label>
              <textarea
                {...register('about_us')}
                rows={10}
                className="input-field resize-none"
                placeholder="Tell your customers about your company, mission, and values…"
              />
              {errors.about_us && <p className="text-xs text-red-500 mt-1">{errors.about_us.message}</p>}
            </div>
          </div>
        )}

        {/* ── Theme tab ── */}
        {activeTab === 'theme' && (
          <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
            <div>
              <h2 className="font-semibold text-gray-900 text-lg">Color Theme</h2>
              <p className="text-sm text-gray-500 mt-1">Choose a color palette for your entire storefront. Changes apply instantly.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {THEMES.map((theme) => {
                const active = selectedTheme === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => {
                      setSelectedTheme(theme.id);
                      document.documentElement.setAttribute('data-theme', theme.id);
                    }}
                    className={`relative text-left rounded-xl border-2 p-4 transition-all ${
                      active ? 'border-gray-900 shadow-md' : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    {active && (
                      <span className="absolute top-3 right-3 bg-gray-900 text-white rounded-full p-0.5">
                        <Check size={12} />
                      </span>
                    )}
                    {/* Swatch row */}
                    <div className="flex gap-1.5 mb-3">
                      {theme.swatch.map((color) => (
                        <div
                          key={color}
                          className="h-7 flex-1 rounded-md"
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </div>
                    <p className="font-semibold text-gray-900 text-sm">{theme.label}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{theme.description}</p>
                    {/* Mini preview of primary button */}
                    <div
                      className="mt-3 text-center text-white text-xs py-1.5 rounded-lg font-medium"
                      style={{ backgroundColor: theme.primary }}
                    >
                      Add to Cart
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Save button */}
        <div className="flex justify-end mt-6">
          <button
            type="submit"
            disabled={saving}
            className="btn-primary flex items-center gap-2"
          >
            <Save size={16} />
            {saving ? 'Saving…' : 'Save All Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}
