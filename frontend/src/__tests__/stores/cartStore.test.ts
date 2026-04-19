import { act } from 'react';

jest.mock('react-hot-toast', () => ({
  success: jest.fn(),
  error: jest.fn(),
}));

jest.mock('@/lib/api', () => ({
  cartApi: {
    get: jest.fn(),
    addItem: jest.fn(),
    updateItem: jest.fn(),
    removeItem: jest.fn(),
    clear: jest.fn(),
    applyCoupon: jest.fn(),
  },
}));

import toast from 'react-hot-toast';
import { cartApi } from '@/lib/api';
import { useCartStore } from '@/store/cartStore';

const mockCartItem = { id: 'item-1', product_id: 'prod-1', quantity: 2, price_at_time: 999 };
const mockCart = { id: 'cart-1', items: [mockCartItem, mockCartItem], coupon_code: null };

beforeEach(() => {
  useCartStore.setState({ cart: null, isLoading: false, itemCount: 0 });
  jest.clearAllMocks();
});

describe('cartStore — fetchCart', () => {
  test('loads cart and updates itemCount', async () => {
    (cartApi.get as jest.Mock).mockResolvedValue({ data: mockCart });

    await act(async () => {
      await useCartStore.getState().fetchCart();
    });

    const state = useCartStore.getState();
    expect(state.cart).toEqual(mockCart);
    expect(state.itemCount).toBe(2);
    expect(state.isLoading).toBe(false);
  });

  test('keeps cart null on API failure (silent)', async () => {
    (cartApi.get as jest.Mock).mockRejectedValue(new Error('network'));

    await act(async () => {
      await useCartStore.getState().fetchCart();
    });

    expect(useCartStore.getState().cart).toBeNull();
    expect(useCartStore.getState().isLoading).toBe(false);
  });
});

describe('cartStore — addItem', () => {
  test('adds item and shows success toast', async () => {
    const updatedCart = { ...mockCart, items: [...mockCart.items, mockCartItem] };
    (cartApi.addItem as jest.Mock).mockResolvedValue({ data: updatedCart });

    await act(async () => {
      await useCartStore.getState().addItem('prod-1', undefined, 1);
    });

    expect(toast.success).toHaveBeenCalledWith('Added to cart!');
    expect(useCartStore.getState().itemCount).toBe(3);
  });

  test('shows error toast on API failure', async () => {
    (cartApi.addItem as jest.Mock).mockRejectedValue({
      response: { data: { error: 'Out of stock' } },
    });

    await act(async () => {
      await useCartStore.getState().addItem('prod-1');
    });

    expect(toast.error).toHaveBeenCalledWith('Out of stock');
  });
});

describe('cartStore — removeItem', () => {
  test('removes item and shows success toast', async () => {
    const updatedCart = { ...mockCart, items: [] };
    (cartApi.removeItem as jest.Mock).mockResolvedValue({ data: updatedCart });

    await act(async () => {
      await useCartStore.getState().removeItem('item-1');
    });

    expect(toast.success).toHaveBeenCalledWith('Removed from cart');
    expect(useCartStore.getState().itemCount).toBe(0);
  });
});

describe('cartStore — clearCart', () => {
  test('resets cart and itemCount to zero', async () => {
    useCartStore.setState({ cart: mockCart, itemCount: 2 });
    (cartApi.clear as jest.Mock).mockResolvedValue({});

    await act(async () => {
      await useCartStore.getState().clearCart();
    });

    expect(useCartStore.getState().cart).toBeNull();
    expect(useCartStore.getState().itemCount).toBe(0);
  });
});

describe('cartStore — applyCoupon', () => {
  test('applies coupon and shows success toast', async () => {
    const cartWithCoupon = { ...mockCart, coupon_code: 'SAVE10' };
    (cartApi.applyCoupon as jest.Mock).mockResolvedValue({ data: cartWithCoupon });

    await act(async () => {
      await useCartStore.getState().applyCoupon('SAVE10');
    });

    expect(toast.success).toHaveBeenCalledWith('Coupon applied!');
    expect(useCartStore.getState().cart?.coupon_code).toBe('SAVE10');
  });

  test('shows error toast for invalid coupon', async () => {
    (cartApi.applyCoupon as jest.Mock).mockRejectedValue({
      response: { data: { error: 'Coupon expired' } },
    });

    await act(async () => {
      await useCartStore.getState().applyCoupon('BADCODE');
    });

    expect(toast.error).toHaveBeenCalledWith('Coupon expired');
  });
});
