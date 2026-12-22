export interface ColorOption {
  name: string;
  hex: string;
}

export interface ProductVariant {
  id: number;
  product_id: number;
  sku: string;
  color_name: string;
  color_hex: string;
  size: string;
  stock: number;
}

export interface Product {
  id: number;
  slug: string;
  name: string;
  category: string;
  collection: string;
  price_vnd: number;
  compare_at_price_vnd: number | null;
  material: string;
  fit: string;
  print_tech: string | null;
  description: string;
  image_url: string;
  gallery: string[];
  badge: string | null;
  is_featured: boolean;
  is_active: boolean;
  total_stock: number;
  colors: ColorOption[];
  sizes: string[];
  variants: ProductVariant[];
  created_at: string;
  updated_at: string;
}

export interface ProductListResponse {
  items: Product[];
  total: number;
  page: number;
  limit: number;
}

export interface FilterMeta {
  categories: { slug: string; label: string }[];
  collections: { slug: string; label: string }[];
  sizes: string[];
  colors: ColorOption[];
  free_shipping_threshold_vnd: number;
  flat_shipping_fee_vnd: number;
}

export interface User {
  id: number;
  email: string;
  full_name: string;
  phone: string | null;
  role: string;
  created_at: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface CartItem {
  variant_id: number;
  product_id: number;
  slug: string;
  name: string;
  image_url: string;
  color_name: string;
  color_hex: string;
  size: string;
  unit_price_vnd: number;
  quantity: number;
  max_stock: number;
}

export interface OrderItem {
  id: number;
  product_id: number | null;
  variant_id: number | null;
  product_name: string;
  product_image: string;
  color_name: string;
  size: string;
  unit_price_vnd: number;
  quantity: number;
  line_total_vnd: number;
}

export interface VietQRPayload {
  bank_id: string;
  account_no: string;
  account_name: string;
  amount: number;
  memo: string;
  qr_payload: string;
}

export interface Order {
  id: number;
  order_code: string;
  user_id: number | null;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  shipping_address: string;
  note: string | null;
  payment_method: "cod" | "vietqr";
  payment_status: "unpaid" | "paid";
  order_status: "pending" | "confirmed" | "shipping" | "delivered" | "cancelled";
  subtotal_vnd: number;
  shipping_fee_vnd: number;
  total_vnd: number;
  created_at: string;
  updated_at: string;
  items: OrderItem[];
  vietqr: VietQRPayload | null;
}

export interface AdminStats {
  total_revenue_vnd: number;
  total_orders: number;
  pending_orders: number;
  total_products: number;
  low_stock_variants: {
    variant_id: number;
    sku: string;
    product_name: string;
    color_name: string;
    size: string;
    stock: number;
  }[];
  recent_orders: Order[];
}
