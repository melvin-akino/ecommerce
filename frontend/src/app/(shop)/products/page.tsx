'use client';
import { useState, useCallback, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { SlidersHorizontal, X } from 'lucide-react';
import { productApi } from '@/lib/api';
import ProductCard from '@/components/products/ProductCard';
import ProductFilters from '@/components/products/ProductFilters';
import { useLanguageStore } from '@/store/languageStore';
import type { Product, PaginationMeta } from '@/types';

function ProductsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useLanguageStore();
  const [filtersOpen, setFiltersOpen] = useState(false);

  const filters = {
    category: searchParams.get('category') ?? undefined,
    search: searchParams.get('search') ?? undefined,
    min_price: searchParams.get('min_price') ?? undefined,
    max_price: searchParams.get('max_price') ?? undefined,
    sort: searchParams.get('sort') ?? undefined,
    order: searchParams.get('order') ?? undefined,
    featured: searchParams.get('featured') ?? undefined,
    page: searchParams.get('page') ?? '1',
  };

  const { data, isLoading } = useQuery({
    queryKey: ['products', filters],
    queryFn: () => productApi.getAll(filters).then((r) => r.data),
    keepPreviousData: true,
  });

  const products: Product[] = data?.products ?? [];
  const meta: PaginationMeta = data?.meta ?? { total: 0, page: 1, limit: 20, total_pages: 1, has_next: false, has_prev: false };

  const updateFilters = useCallback((newFilters: Record<string, string | undefined>) => {
    const params = new URLSearchParams();
    const merged = { ...filters, ...newFilters, page: '1' };
    Object.entries(merged).forEach(([k, v]) => { if (v) params.set(k, v); });
    router.push(`/products?${params.toString()}`);
  }, [filters, router]);

  const setPage = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', String(page));
    router.push(`/products?${params.toString()}`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Page header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="section-title">{t.nav.products}</h1>
          {!isLoading && <p className="text-sm text-gray-500 mt-1">{meta.total} products found</p>}
        </div>
        <button
          onClick={() => setFiltersOpen(!filtersOpen)}
          className="md:hidden flex items-center space-x-2 btn-secondary py-2 px-4 text-sm"
        >
          <SlidersHorizontal size={16} />
          <span>{t.common.filter}</span>
        </button>
      </div>

      {/* Search hint */}
      {filters.search && (
        <div className="mb-4 flex items-center space-x-2">
          <span className="text-sm text-gray-600">Search results for: <strong>"{filters.search}"</strong></span>
          <button onClick={() => updateFilters({ search: undefined })} className="text-gray-400 hover:text-gray-600">
            <X size={16} />
          </button>
        </div>
      )}

      <div className="flex gap-8">
        {/* Filters sidebar */}
        <aside className={`
          ${filtersOpen ? 'block' : 'hidden'} md:block
          fixed md:static inset-0 z-40 md:z-auto bg-white md:bg-transparent
          w-72 md:w-64 flex-shrink-0 overflow-y-auto md:overflow-visible
          p-6 md:p-0 shadow-xl md:shadow-none
        `}>
          <div className="md:sticky md:top-8">
            <div className="flex items-center justify-between mb-4 md:mb-0">
              <h2 className="font-semibold text-gray-900 md:sr-only">Filters</h2>
              <button onClick={() => setFiltersOpen(false)} className="md:hidden">
                <X size={20} />
              </button>
            </div>
            <ProductFilters filters={filters} onChange={updateFilters} />
          </div>
        </aside>

        {/* Backdrop */}
        {filtersOpen && (
          <div className="fixed inset-0 z-30 bg-black/50 md:hidden" onClick={() => setFiltersOpen(false)} />
        )}

        {/* Product grid */}
        <div className="flex-1 min-w-0">
          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {Array.from({ length: 12 }).map((_, i) => (
                <div key={i} className="card">
                  <div className="skeleton aspect-square" />
                  <div className="p-3 space-y-2">
                    <div className="skeleton h-4 w-3/4" />
                    <div className="skeleton h-4 w-1/2" />
                    <div className="skeleton h-5 w-1/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20">
              <div className="text-6xl mb-4">🔍</div>
              <h3 className="text-xl font-semibold text-gray-700 mb-2">No products found</h3>
              <p className="text-gray-500 mb-6">Try adjusting your filters or search terms</p>
              <button onClick={() => router.push('/products')} className="btn-primary">
                Clear Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {products.map((p) => <ProductCard key={p.id} product={p} />)}
              </div>

              {/* Pagination */}
              {meta.total_pages > 1 && (
                <div className="mt-8 flex items-center justify-center space-x-2">
                  <button onClick={() => setPage(meta.page - 1)} disabled={!meta.has_prev} className="btn-secondary py-2 px-4 text-sm disabled:opacity-40">
                    ← {t.common.previous}
                  </button>
                  <div className="flex items-center space-x-1">
                    {Array.from({ length: Math.min(5, meta.total_pages) }, (_, i) => {
                      const page = meta.total_pages <= 5 ? i + 1 : Math.max(1, Math.min(meta.total_pages - 4, meta.page - 2)) + i;
                      return (
                        <button
                          key={page}
                          onClick={() => setPage(page)}
                          className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors ${page === meta.page ? 'bg-primary-600 text-white' : 'hover:bg-gray-100 text-gray-600'}`}
                        >
                          {page}
                        </button>
                      );
                    })}
                  </div>
                  <button onClick={() => setPage(meta.page + 1)} disabled={!meta.has_next} className="btn-secondary py-2 px-4 text-sm disabled:opacity-40">
                    {t.common.next} →
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ProductsPage() {
  return <Suspense><ProductsContent /></Suspense>;
}
