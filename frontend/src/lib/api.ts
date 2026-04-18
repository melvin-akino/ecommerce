import axios, { AxiosError } from 'axios';
import Cookies from 'js-cookie';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = Cookies.get('token') || (typeof window !== 'undefined' ? localStorage.getItem('token') : null);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let isRefreshing = false;
let failedQueue: Array<{ resolve: (v: string) => void; reject: (e: unknown) => void }> = [];

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach((p) => (error ? p.reject(error) : p.resolve(token!)));
  failedQueue = [];
};

api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const original = error.config as typeof error.config & { _retry?: boolean };
    if (error.response?.status === 401 && !original._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          original.headers!.Authorization = `Bearer ${token}`;
          return api(original);
        });
      }

      original._retry = true;
      isRefreshing = true;

      try {
        const { data } = await api.post('/auth/refresh');
        const { token } = data;
        Cookies.set('token', token, { expires: 7, secure: true, sameSite: 'strict' });
        if (typeof window !== 'undefined') localStorage.setItem('token', token);
        api.defaults.headers.common.Authorization = `Bearer ${token}`;
        processQueue(null, token);
        original.headers!.Authorization = `Bearer ${token}`;
        return api(original);
      } catch (err) {
        processQueue(err, null);
        Cookies.remove('token');
        if (typeof window !== 'undefined') {
          localStorage.removeItem('token');
          window.location.href = '/auth/login';
        }
        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    }
    return Promise.reject(error);
  }
);

export default api;

// Auth
export const authApi = {
  register: (data: object) => api.post('/auth/register', data),
  login: (data: object) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me'),
  forgotPassword: (email: string) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token: string, password: string) => api.post(`/auth/reset-password/${token}`, { password }),
  verifyEmail: (token: string) => api.get(`/auth/verify/${token}`),
};

// Products
export const productApi = {
  getAll: (params?: object) => api.get('/products', { params }),
  getOne: (slug: string) => api.get(`/products/${slug}`),
  getFeatured: () => api.get('/products/featured'),
  create: (data: object) => api.post('/products', data),
  update: (id: string, data: object) => api.put(`/products/${id}`, data),
  delete: (id: string) => api.delete(`/products/${id}`),
  uploadImage: (id: string, form: FormData) => api.post(`/products/${id}/images`, form, { headers: { 'Content-Type': 'multipart/form-data' } }),
};

// Categories
export const categoryApi = {
  getAll: () => api.get('/categories'),
  getOne: (slug: string) => api.get(`/categories/${slug}`),
  create: (data: object) => api.post('/categories', data),
  update: (id: string, data: object) => api.put(`/categories/${id}`, data),
  delete: (id: string) => api.delete(`/categories/${id}`),
};

// Cart
export const cartApi = {
  get: () => api.get('/cart'),
  addItem: (data: object) => api.post('/cart/items', data),
  updateItem: (itemId: string, quantity: number) => api.patch(`/cart/items/${itemId}`, { quantity }),
  removeItem: (itemId: string) => api.delete(`/cart/items/${itemId}`),
  clear: () => api.delete('/cart'),
  applyCoupon: (code: string) => api.post('/cart/coupon', { code }),
};

// Orders
export const orderApi = {
  create: (data: object) => api.post('/orders', data),
  getAll: (params?: object) => api.get('/orders', { params }),
  getOne: (id: string) => api.get(`/orders/${id}`),
  cancel: (id: string) => api.patch(`/orders/${id}/cancel`),
};

// Users
export const userApi = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data: object) => api.put('/users/profile', data),
  changePassword: (data: object) => api.put('/users/password', data),
  getAddresses: () => api.get('/users/addresses'),
  addAddress: (data: object) => api.post('/users/addresses', data),
  updateAddress: (id: string, data: object) => api.put(`/users/addresses/${id}`, data),
  deleteAddress: (id: string) => api.delete(`/users/addresses/${id}`),
};

// Wishlist
export const wishlistApi = {
  get: () => api.get('/wishlist'),
  add: (productId: string) => api.post(`/wishlist/${productId}`),
  remove: (productId: string) => api.delete(`/wishlist/${productId}`),
};

// Payments
export const paymentApi = {
  initiateGCash: (orderId: string) => api.post(`/payments/gcash/${orderId}`),
  initiateMaya: (orderId: string) => api.post(`/payments/maya/${orderId}`),
  initiateDragonPay: (orderId: string) => api.post(`/payments/dragonpay/${orderId}`),
  initiatePayPal: (orderId: string) => api.post(`/payments/paypal/${orderId}`),
  capturePayPal: (data: object) => api.post('/payments/paypal/capture', data),
};

// Shipping
export const shippingApi = {
  getRates: (province: string) => api.get('/shipping/rates', { params: { province } }),
  track: (orderId: string) => api.get(`/shipping/track/${orderId}`),
};

// Admin
export const adminApi = {
  getStats: () => api.get('/admin/stats'),
  getCustomers: (params?: object) => api.get('/admin/customers', { params }),
  banCustomer: (id: string) => api.patch(`/admin/customers/${id}/ban`),
  unbanCustomer: (id: string) => api.patch(`/admin/customers/${id}/unban`),
  getOrders: (params?: object) => api.get('/orders/admin/all', { params }),
  updateOrder: (id: string, data: object) => api.patch(`/orders/admin/${id}`, data),
  getCoupons: () => api.get('/admin/coupons'),
  createCoupon: (data: object) => api.post('/admin/coupons', data),
  updateCoupon: (id: string, data: object) => api.patch(`/admin/coupons/${id}`, data),
  deleteCoupon: (id: string) => api.delete(`/admin/coupons/${id}`),
  getPendingReviews: () => api.get('/admin/reviews/pending'),
  approveReview: (id: string) => api.patch(`/reviews/${id}/approve`),
  deleteReview: (id: string) => api.delete(`/reviews/${id}`),
};
