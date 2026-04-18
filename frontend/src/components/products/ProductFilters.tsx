'use client';
import { useState } from 'react';
import { ChevronDown, ChevronUp, X } from 'lucide-react';
import type { Category } from '@/types';
import { useLanguageStore } from '@/store/languageStore';
import { useQuery } from '@tanstack/react-query';
import { categoryApi } from '@/lib/api';

interface Filters {
  category?: string;
  min_price?: string;
  max_price?: string;
  sort?: string;
  order?: string;
  brand?: string;
  featured?: string;
}

interface Props {
  filters: Filters;
  onChange: (filters: Filters) => void;
}

const SORT_OPTIONS = [
  { value: 'created_at-DESC', label: 'Newest First' },
  { value: 'created_at-ASC', label: 'Oldest First' },
  { value: 'price-ASC', label: 'Price: Low to High' },
  { value: 'price-DESC', label: 'Price: High to Low' },
  { value: 'sold_count-DESC', label: 'Best Selling' },
  { value: 'rating_average-DESC', label: 'Top Rated' },
];

export default function ProductFilters({ filters, onChange }: Props) {
  const { t, language } = useLanguageStore();
  const [priceMin, setPriceMin] = useState(filters.min_price ?? '');
  const [priceMax, setPriceMax] = useState(filters.max_price ?? '');
  const [expanded, setExpanded] = useState({ categories: true, price: true, sort: true });

  const { data: catData } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoryApi.getAll().then((r) => r.data),
  });

  const categories: Category[] = catData?.categories ?? [];

  const toggle = (key: keyof typeof expanded) => setExpanded((p) => ({ ...p, [key]: !p[key] }));

  const applyPrice = () => onChange({ ...filters, min_price: priceMin || undefined, max_price: priceMax || undefined });
  const clearAll = () => { onChange({}); setPriceMin(''); setPriceMax(''); };

  const activeFilters = Object.entries(filters).filter(([k, v]) => v && k !== 'sort' && k !== 'order');

  return (
    <div className="space-y-6">
      {activeFilters.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">Active Filters</span>
            <button onClick={clearAll} className="text-xs text-primary-600 hover:underline">Clear all</button>
          </div>
          <div className="flex flex-wrap gap-2">
            {activeFilters.map(([key, val]) => (
              <span key={key} className="badge bg-primary-50 text-primary-700 flex items-center space-x-1">
                <span className="capitalize">{key.replace('_', ' ')}: {val}</span>
                <button onClick={() => onChange({ ...filters, [key]: undefined })}><X size={12} /></button>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Sort */}
      <div>
        <button onClick={() => toggle('sort')} className="flex items-center justify-between w-full text-sm font-semibold text-gray-900 mb-3">
          <span>Sort By</span>
          {expanded.sort ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
        {expanded.sort && (
          <select
            value={`${filters.sort ?? 'created_at'}-${filters.order ?? 'DESC'}`}
            onChange={(e) => {
              const [sort, order] = e.target.value.split('-');
              onChange({ ...filters, sort, order });
            }}
            className="input-field text-sm py-2"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        )}
      </div>

      {/* Categories */}
      <div>
        <button onClick={() => toggle('categories')} className="flex items-center justify-between w-full text-sm font-semibold text-gray-900 mb-3">
          <span>Category</span>
          {expanded.categories ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
        {expanded.categories && (
          <div className="space-y-1.5">
            <button
              onClick={() => onChange({ ...filters, category: undefined })}
              className={`block w-full text-left text-sm px-2 py-1 rounded transition-colors ${!filters.category ? 'text-primary-600 font-medium bg-primary-50' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'}`}
            >
              All Categories
            </button>
            {categories.map((cat) => (
              <div key={cat.id}>
                <button
                  onClick={() => onChange({ ...filters, category: cat.slug })}
                  className={`block w-full text-left text-sm px-2 py-1 rounded transition-colors ${filters.category === cat.slug ? 'text-primary-600 font-medium bg-primary-50' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'}`}
                >
                  {language === 'fil' && cat.name_fil ? cat.name_fil : cat.name}
                </button>
                {cat.subcategories?.map((sub) => (
                  <button
                    key={sub.id}
                    onClick={() => onChange({ ...filters, category: sub.slug })}
                    className={`block w-full text-left text-sm pl-5 py-1 rounded transition-colors ${filters.category === sub.slug ? 'text-primary-600 font-medium bg-primary-50' : 'text-gray-500 hover:text-gray-800 hover:bg-gray-50'}`}
                  >
                    {language === 'fil' && sub.name_fil ? sub.name_fil : sub.name}
                  </button>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Price range */}
      <div>
        <button onClick={() => toggle('price')} className="flex items-center justify-between w-full text-sm font-semibold text-gray-900 mb-3">
          <span>Price Range (₱)</span>
          {expanded.price ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
        {expanded.price && (
          <div className="space-y-3">
            <div className="flex space-x-2">
              <input type="number" placeholder="Min" value={priceMin} onChange={(e) => setPriceMin(e.target.value)} className="input-field text-sm py-2 w-1/2" min="0" />
              <input type="number" placeholder="Max" value={priceMax} onChange={(e) => setPriceMax(e.target.value)} className="input-field text-sm py-2 w-1/2" min="0" />
            </div>
            <button onClick={applyPrice} className="btn-outline w-full text-sm py-2">Apply</button>
          </div>
        )}
      </div>
    </div>
  );
}
