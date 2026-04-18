export interface User {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  role: 'customer' | 'admin' | 'super_admin';
  is_active: boolean;
  is_verified: boolean;
  avatar?: string;
  preferred_language: 'en' | 'fil';
  last_login?: string;
  created_at: string;
}

export interface Category {
  id: string;
  name: string;
  name_fil?: string;
  slug: string;
  description?: string;
  description_fil?: string;
  image?: string;
  parent_id?: string;
  subcategories?: Category[];
}

export interface ProductImage {
  id: string;
  url: string;
  alt_text?: string;
  is_primary: boolean;
  sort_order: number;
}

export interface ProductVariant {
  id: string;
  name: string;
  sku: string;
  price_modifier: number;
  stock_quantity: number;
  attributes?: Record<string, string>;
}

export interface Product {
  id: string;
  name: string;
  name_fil?: string;
  slug: string;
  description?: string;
  description_fil?: string;
  short_description?: string;
  sku: string;
  price: number;
  original_price?: number;
  category_id: string;
  category?: Category;
  images?: ProductImage[];
  variants?: ProductVariant[];
  stock_quantity: number;
  low_stock_threshold: number;
  weight?: number;
  brand?: string;
  tags?: string[];
  rating_average: number;
  rating_count: number;
  sold_count: number;
  is_active: boolean;
  is_featured: boolean;
  created_at: string;
}

export interface CartItem {
  id: string;
  product_id: string;
  variant_id?: string;
  quantity: number;
  product: Product;
  variant?: ProductVariant;
}

export interface Cart {
  id: string;
  items: CartItem[];
  subtotal: number;
  coupon_code?: string;
  discount?: number;
}

export interface Address {
  id?: string;
  label?: string;
  first_name: string;
  last_name: string;
  phone: string;
  address_line1: string;
  address_line2?: string;
  barangay: string;
  city: string;
  province: string;
  region?: string;
  postal_code: string;
  country: string;
  is_default?: boolean;
}

export interface OrderItem {
  id: string;
  product_id: string;
  variant_id?: string;
  product_name: string;
  product_sku: string;
  variant_name?: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  product?: Product;
}

export interface Order {
  id: string;
  order_number: string;
  user_id: string;
  user?: User;
  status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded';
  payment_status: 'pending' | 'paid' | 'failed' | 'refunded';
  payment_method: 'gcash' | 'maya' | 'dragonpay' | 'paypal' | 'cod';
  payment_reference?: string;
  subtotal: number;
  shipping_fee: number;
  tax_amount: number;
  discount_amount: number;
  total_amount: number;
  coupon_code?: string;
  shipping_address: Address;
  shipping_courier?: 'lbc' | 'jnt' | 'ninjavan' | 'other';
  tracking_number?: string;
  items: OrderItem[];
  notes?: string;
  created_at: string;
  shipped_at?: string;
  delivered_at?: string;
}

export interface Review {
  id: string;
  user_id: string;
  product_id: string;
  rating: number;
  title?: string;
  body?: string;
  is_verified_purchase: boolean;
  is_approved: boolean;
  user?: User;
  created_at: string;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  total_pages: number;
  has_next: boolean;
  has_prev: boolean;
}

export type Language = 'en' | 'fil';
export type PaymentMethod = 'gcash' | 'maya' | 'dragonpay' | 'paypal' | 'cod';
export type ShippingCourier = 'lbc' | 'jnt' | 'ninjavan';
