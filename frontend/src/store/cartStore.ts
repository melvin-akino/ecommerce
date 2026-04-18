import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Cart } from '@/types';
import { cartApi } from '@/lib/api';
import toast from 'react-hot-toast';

interface CartState {
  cart: Cart | null;
  isLoading: boolean;
  itemCount: number;
  fetchCart: () => Promise<void>;
  addItem: (productId: string, variantId?: string, quantity?: number) => Promise<void>;
  updateItem: (itemId: string, quantity: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  applyCoupon: (code: string) => Promise<void>;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      cart: null,
      isLoading: false,
      itemCount: 0,

      fetchCart: async () => {
        set({ isLoading: true });
        try {
          const { data } = await cartApi.get();
          set({ cart: data, itemCount: data.items?.length ?? 0 });
        } catch (_) {} finally {
          set({ isLoading: false });
        }
      },

      addItem: async (productId, variantId, quantity = 1) => {
        set({ isLoading: true });
        try {
          const { data } = await cartApi.addItem({ product_id: productId, variant_id: variantId, quantity });
          set({ cart: data, itemCount: data.items?.length ?? 0 });
          toast.success('Added to cart!');
        } catch (e: any) {
          toast.error(e.response?.data?.error || 'Failed to add item');
        } finally {
          set({ isLoading: false });
        }
      },

      updateItem: async (itemId, quantity) => {
        try {
          const { data } = await cartApi.updateItem(itemId, quantity);
          set({ cart: data, itemCount: data.items?.length ?? 0 });
        } catch (e: any) {
          toast.error(e.response?.data?.error || 'Failed to update item');
        }
      },

      removeItem: async (itemId) => {
        try {
          const { data } = await cartApi.removeItem(itemId);
          set({ cart: data, itemCount: data.items?.length ?? 0 });
          toast.success('Removed from cart');
        } catch (_) {}
      },

      clearCart: async () => {
        try {
          await cartApi.clear();
          set({ cart: null, itemCount: 0 });
        } catch (_) {}
      },

      applyCoupon: async (code) => {
        try {
          const { data } = await cartApi.applyCoupon(code);
          set({ cart: data });
          toast.success('Coupon applied!');
        } catch (e: any) {
          toast.error(e.response?.data?.error || 'Invalid coupon');
        }
      },
    }),
    {
      name: 'cart-store',
      partialize: (state) => ({ itemCount: state.itemCount }),
    }
  )
);
