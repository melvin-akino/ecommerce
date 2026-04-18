'use client';
import Link from 'next/link';
import Image from 'next/image';
import { Heart, ShoppingCart, Star } from 'lucide-react';
import { useState } from 'react';
import type { Product } from '@/types';
import { formatCurrency, calculateDiscount } from '@/lib/currency';
import { useCartStore } from '@/store/cartStore';
import { useAuthStore } from '@/store/authStore';
import { wishlistApi } from '@/lib/api';
import toast from 'react-hot-toast';
import { useLanguageStore } from '@/store/languageStore';
import clsx from 'clsx';

interface Props {
  product: Product;
  wishlisted?: boolean;
  onWishlistChange?: () => void;
}

export default function ProductCard({ product, wishlisted = false, onWishlistChange }: Props) {
  const { addItem, isLoading } = useCartStore();
  const { isAuthenticated } = useAuthStore();
  const { t, language } = useLanguageStore();
  const [inWishlist, setInWishlist] = useState(wishlisted);
  const [imgError, setImgError] = useState(false);

  const primaryImage = product.images?.find((i) => i.is_primary) ?? product.images?.[0];
  const imageUrl = (!imgError && primaryImage?.url) ? primaryImage.url : '/placeholder-product.jpg';
  const name = language === 'fil' && product.name_fil ? product.name_fil : product.name;
  const discount = product.original_price ? calculateDiscount(product.price, product.original_price) : 0;
  const isOutOfStock = product.stock_quantity === 0;

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (isOutOfStock) return;
    await addItem(product.id);
  };

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!isAuthenticated) { toast.error('Please login to add to wishlist'); return; }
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
      onWishlistChange?.();
    } catch (_) {
      toast.error('Failed to update wishlist');
    }
  };

  return (
    <Link href={`/products/${product.slug}`} className="group card hover:shadow-md transition-shadow duration-200 flex flex-col">
      <div className="relative overflow-hidden aspect-square bg-gray-50">
        <Image
          src={imageUrl}
          alt={primaryImage?.alt_text ?? name}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-300"
          onError={() => setImgError(true)}
          sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
        />
        {discount > 0 && (
          <span className="absolute top-2 left-2 badge bg-primary-600 text-white">
            -{discount}%
          </span>
        )}
        {isOutOfStock && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <span className="badge bg-white text-gray-700 text-sm">{t.product.out_of_stock}</span>
          </div>
        )}
        {/* Actions overlay */}
        <div className="absolute top-2 right-2 flex flex-col space-y-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <button
            onClick={handleWishlist}
            className={clsx(
              'p-1.5 rounded-full shadow-sm transition-colors',
              inWishlist ? 'bg-primary-600 text-white' : 'bg-white text-gray-600 hover:bg-primary-50'
            )}
          >
            <Heart size={16} fill={inWishlist ? 'currentColor' : 'none'} />
          </button>
        </div>
      </div>

      <div className="p-3 flex flex-col flex-1">
        {product.brand && (
          <span className="text-xs text-gray-400 uppercase tracking-wide">{product.brand}</span>
        )}
        <h3 className="text-sm font-medium text-gray-800 mt-1 line-clamp-2 flex-1">{name}</h3>

        {product.rating_count > 0 && (
          <div className="flex items-center space-x-1 mt-1">
            <Star size={12} className="text-yellow-400 fill-yellow-400" />
            <span className="text-xs text-gray-500">{Number(product.rating_average).toFixed(1)} ({product.rating_count})</span>
          </div>
        )}

        <div className="mt-2 flex items-center justify-between">
          <div>
            <span className="text-base font-bold text-gray-900">{formatCurrency(product.price)}</span>
            {product.original_price && (
              <span className="text-xs text-gray-400 line-through ml-1">{formatCurrency(product.original_price)}</span>
            )}
          </div>
          <button
            onClick={handleAddToCart}
            disabled={isOutOfStock || isLoading}
            className={clsx(
              'p-2 rounded-lg transition-colors',
              isOutOfStock ? 'text-gray-300 cursor-not-allowed' : 'text-primary-600 hover:bg-primary-50 active:bg-primary-100'
            )}
          >
            <ShoppingCart size={18} />
          </button>
        </div>

        {product.stock_quantity > 0 && product.stock_quantity <= product.low_stock_threshold && (
          <span className="text-xs text-orange-500 mt-1">
            {t.product.low_stock.replace('{{count}}', String(product.stock_quantity))}
          </span>
        )}
      </div>
    </Link>
  );
}
