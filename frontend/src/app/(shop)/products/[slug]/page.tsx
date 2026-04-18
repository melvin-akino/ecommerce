'use client';
import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ShoppingCart, Heart, Star, Minus, Plus, Truck, Shield, RotateCcw, Share2 } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { productApi } from '@/lib/api';
import { useCartStore } from '@/store/cartStore';
import { useAuthStore } from '@/store/authStore';
import { wishlistApi } from '@/lib/api';
import { formatCurrency, calculateDiscount } from '@/lib/currency';
import { useLanguageStore } from '@/store/languageStore';
import type { ProductVariant } from '@/types';
import toast from 'react-hot-toast';
import ProductCard from '@/components/products/ProductCard';

export default function ProductDetailPage({ params }: { params: { slug: string } }) {
  const { t, language } = useLanguageStore();
  const { addItem, isLoading: cartLoading } = useCartStore();
  const { isAuthenticated } = useAuthStore();
  const [quantity, setQuantity] = useState(1);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [inWishlist, setInWishlist] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['product', params.slug],
    queryFn: () => productApi.getOne(params.slug).then((r) => r.data),
  });

  const { data: relatedData } = useQuery({
    queryKey: ['related', data?.product?.category_id],
    queryFn: () => productApi.getAll({ category: data?.product?.category?.slug, limit: 5 }).then((r) => r.data),
    enabled: !!data?.product?.category_id,
  });

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="skeleton aspect-square rounded-xl" />
          <div className="space-y-4">
            {[1, 2, 3, 4].map((i) => <div key={i} className={`skeleton h-${i * 2 + 4} w-${i % 2 === 0 ? '3/4' : '1/2'}`} />)}
          </div>
        </div>
      </div>
    );
  }

  const product = data?.product;
  if (!product) return <div className="text-center py-20">Product not found</div>;

  const name = language === 'fil' && product.name_fil ? product.name_fil : product.name;
  const description = language === 'fil' && product.description_fil ? product.description_fil : product.description;
  const discount = product.original_price ? calculateDiscount(product.price, product.original_price) : 0;
  const effectivePrice = product.price + (selectedVariant?.price_modifier ?? 0);
  const isOutOfStock = selectedVariant ? selectedVariant.stock_quantity === 0 : product.stock_quantity === 0;
  const maxQty = selectedVariant ? selectedVariant.stock_quantity : product.stock_quantity;

  const handleAddToCart = async () => {
    await addItem(product.id, selectedVariant?.id, quantity);
  };

  const handleBuyNow = async () => {
    await addItem(product.id, selectedVariant?.id, quantity);
    window.location.href = '/cart';
  };

  const handleWishlist = async () => {
    if (!isAuthenticated) { toast.error('Please login first'); return; }
    try {
      if (inWishlist) {
        await wishlistApi.remove(product.id);
        setInWishlist(false);
        toast.success('Removed from wishlist');
      } else {
        await wishlistApi.add(product.id);
        setInWishlist(true);
        toast.success('Added to wishlist!');
      }
    } catch (_) { toast.error('Failed to update wishlist'); }
  };

  // Group variant attributes
  const variantAttributes: Record<string, string[]> = {};
  product.variants?.forEach((v) => {
    if (v.attributes) {
      Object.entries(v.attributes).forEach(([key, val]) => {
        if (!variantAttributes[key]) variantAttributes[key] = [];
        if (!variantAttributes[key].includes(String(val))) variantAttributes[key].push(String(val));
      });
    }
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <nav className="text-sm text-gray-500 mb-6 flex items-center space-x-2">
        <Link href="/" className="hover:text-primary-600">Home</Link>
        <span>/</span>
        <Link href="/products" className="hover:text-primary-600">Products</Link>
        {product.category && (
          <>
            <span>/</span>
            <Link href={`/products?category=${product.category.slug}`} className="hover:text-primary-600">
              {language === 'fil' && product.category.name_fil ? product.category.name_fil : product.category.name}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="text-gray-900 truncate max-w-xs">{name}</span>
      </nav>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
        {/* Images */}
        <div className="space-y-3">
          <div className="relative aspect-square bg-gray-50 rounded-xl overflow-hidden">
            {product.images && product.images.length > 0 ? (
              <Image
                src={product.images[selectedImage]?.url ?? '/placeholder-product.jpg'}
                alt={name}
                fill
                className="object-contain"
                priority
              />
            ) : (
              <div className="flex items-center justify-center h-full text-gray-300 text-6xl">📦</div>
            )}
            {discount > 0 && (
              <span className="absolute top-3 left-3 badge bg-primary-600 text-white text-sm px-3 py-1">
                -{discount}% OFF
              </span>
            )}
          </div>
          {product.images && product.images.length > 1 && (
            <div className="flex space-x-2 overflow-x-auto pb-1">
              {product.images.map((img, idx) => (
                <button
                  key={img.id}
                  onClick={() => setSelectedImage(idx)}
                  className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-colors ${selectedImage === idx ? 'border-primary-500' : 'border-gray-200 hover:border-gray-300'}`}
                >
                  <Image src={img.url} alt="" width={64} height={64} className="object-cover w-full h-full" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="space-y-5">
          {product.brand && <p className="text-sm text-gray-500 uppercase tracking-wide font-medium">{product.brand}</p>}
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">{name}</h1>

          {/* Rating */}
          {product.rating_count > 0 && (
            <div className="flex items-center space-x-2">
              <div className="flex">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star key={s} size={16} className={s <= Math.round(product.rating_average) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'} />
                ))}
              </div>
              <span className="text-sm text-gray-600">{Number(product.rating_average).toFixed(1)} ({product.rating_count} reviews)</span>
              <span className="text-sm text-gray-400">| {product.sold_count} sold</span>
            </div>
          )}

          {/* Price */}
          <div className="flex items-baseline space-x-3">
            <span className="text-3xl font-extrabold text-primary-600">{formatCurrency(effectivePrice)}</span>
            {product.original_price && (
              <span className="text-lg text-gray-400 line-through">{formatCurrency(product.original_price)}</span>
            )}
          </div>

          {/* Stock */}
          <div>
            {isOutOfStock ? (
              <span className="badge bg-red-100 text-red-700">{t.product.out_of_stock}</span>
            ) : maxQty <= product.low_stock_threshold ? (
              <span className="badge bg-orange-100 text-orange-700">
                {t.product.low_stock.replace('{{count}}', String(maxQty))}
              </span>
            ) : (
              <span className="badge bg-green-100 text-green-700">{t.product.in_stock}</span>
            )}
          </div>

          {/* Variants */}
          {Object.entries(variantAttributes).map(([attrKey, values]) => (
            <div key={attrKey}>
              <p className="text-sm font-medium text-gray-700 mb-2">
                {t.product.select_variant.replace('{{name}}', attrKey)}: {selectedVariant?.attributes?.[attrKey] ?? ''}
              </p>
              <div className="flex flex-wrap gap-2">
                {values.map((val) => {
                  const variant = product.variants?.find((v) => v.attributes?.[attrKey] === val);
                  const isSelected = selectedVariant?.attributes?.[attrKey] === val;
                  const outOfStock = (variant?.stock_quantity ?? 0) === 0;
                  return (
                    <button
                      key={val}
                      onClick={() => variant && setSelectedVariant(isSelected ? null : variant)}
                      disabled={outOfStock}
                      className={`px-3 py-1.5 rounded-lg border text-sm font-medium transition-all ${
                        isSelected ? 'border-primary-600 bg-primary-50 text-primary-700' :
                        outOfStock ? 'border-gray-200 text-gray-300 cursor-not-allowed line-through' :
                        'border-gray-300 hover:border-gray-400 text-gray-700'
                      }`}
                    >
                      {val}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {/* Quantity */}
          {!isOutOfStock && (
            <div>
              <p className="text-sm font-medium text-gray-700 mb-2">{t.product.quantity}</p>
              <div className="flex items-center space-x-3">
                <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">
                  <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="px-3 py-2 hover:bg-gray-50 text-gray-600 transition-colors">
                    <Minus size={16} />
                  </button>
                  <span className="px-4 py-2 text-gray-900 font-medium min-w-[3rem] text-center">{quantity}</span>
                  <button onClick={() => setQuantity(Math.min(maxQty, quantity + 1))} className="px-3 py-2 hover:bg-gray-50 text-gray-600 transition-colors">
                    <Plus size={16} />
                  </button>
                </div>
                <span className="text-sm text-gray-500">{maxQty} available</span>
              </div>
            </div>
          )}

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-3">
            <button onClick={handleAddToCart} disabled={isOutOfStock || cartLoading} className="btn-primary flex-1 flex items-center justify-center space-x-2 py-3">
              <ShoppingCart size={18} />
              <span>{t.product.add_to_cart}</span>
            </button>
            <button onClick={handleBuyNow} disabled={isOutOfStock || cartLoading} className="btn-outline flex-1 py-3">
              {t.product.buy_now}
            </button>
            <button onClick={handleWishlist} className={`p-3 rounded-lg border transition-colors ${inWishlist ? 'border-primary-600 bg-primary-50 text-primary-600' : 'border-gray-300 text-gray-600 hover:border-primary-600'}`}>
              <Heart size={18} fill={inWishlist ? 'currentColor' : 'none'} />
            </button>
          </div>

          {/* Trust badges */}
          <div className="grid grid-cols-3 gap-3 pt-4 border-t border-gray-100">
            {[
              { icon: Truck, text: 'LBC, J&T, Ninja Van' },
              { icon: Shield, text: 'Secure Payment' },
              { icon: RotateCcw, text: '7-Day Returns' },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex flex-col items-center text-center text-xs text-gray-500">
                <Icon size={18} className="text-primary-600 mb-1" />
                <span>{text}</span>
              </div>
            ))}
          </div>

          {/* Meta info */}
          <div className="text-xs text-gray-400 space-y-1 pt-2">
            {product.sku && <p>SKU: {product.sku}</p>}
            {product.category && (
              <p>Category: <Link href={`/products?category=${product.category.slug}`} className="hover:text-primary-600">
                {language === 'fil' && product.category.name_fil ? product.category.name_fil : product.category.name}
              </Link></p>
            )}
          </div>
        </div>
      </div>

      {/* Description */}
      {description && (
        <div className="mt-12 card p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">{t.product.description}</h2>
          <div className="prose max-w-none text-gray-700 text-sm leading-relaxed" dangerouslySetInnerHTML={{ __html: description }} />
        </div>
      )}

      {/* Reviews */}
      {product.reviews && product.reviews.length > 0 && (
        <div className="mt-8 card p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">{t.product.reviews} ({product.rating_count})</h2>
          <div className="space-y-6">
            {product.reviews.map((review) => (
              <div key={review.id} className="flex space-x-4 pb-6 border-b border-gray-100 last:border-0">
                <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center text-primary-600 font-semibold flex-shrink-0">
                  {review.user?.first_name?.[0] ?? 'U'}
                </div>
                <div>
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="font-medium text-sm">{review.user?.first_name} {review.user?.last_name}</span>
                    {review.is_verified_purchase && (
                      <span className="badge bg-green-100 text-green-700 text-xs">Verified Purchase</span>
                    )}
                  </div>
                  <div className="flex mb-2">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} size={14} className={s <= review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'} />
                    ))}
                  </div>
                  {review.title && <p className="font-medium text-sm mb-1">{review.title}</p>}
                  {review.body && <p className="text-sm text-gray-600">{review.body}</p>}
                  <p className="text-xs text-gray-400 mt-2">{new Date(review.created_at).toLocaleDateString('fil-PH')}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Related Products */}
      {relatedData?.products && relatedData.products.length > 0 && (
        <div className="mt-12">
          <h2 className="section-title mb-6">{t.product.similar_products}</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {relatedData.products.filter((p: any) => p.id !== product.id).slice(0, 5).map((p: any) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
