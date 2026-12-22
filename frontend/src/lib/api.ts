import type {
  AdminStats,
  AuthResponse,
  FilterMeta,
  Order,
  Product,
  ProductListResponse,
  User,
} from "../types";

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) || "/api/v1";

export function formatVND(amount: number): string {
  return new Intl.NumberFormat("vi-VN").format(amount) + "đ";
}

export class ApiError extends Error {
  status: number;
  code: string;
  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(
      res.status,
      data.code || "ERROR",
      data.message || "Có lỗi xảy ra, vui lòng thử lại."
    );
  }
  return data as T;
}

export const api = {
  getFilters: () => request<FilterMeta>("/meta/filters"),

  getProducts: (params: Record<string, string | number | boolean | undefined>) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== "" && v !== "all") {
        qs.set(k, String(v));
      }
    });
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return request<ProductListResponse>(`/products${suffix}`);
  },

  getProduct: (slug: string) => request<Product>(`/products/${slug}`),

  createOrder: (
    payload: {
      customer_name: string;
      customer_phone: string;
      customer_email?: string;
      shipping_address: string;
      note?: string;
      payment_method: "cod" | "vietqr";
      items: { variant_id: number; quantity: number }[];
    },
    token?: string | null
  ) =>
    request<Order>(
      "/orders",
      { method: "POST", body: JSON.stringify(payload) },
      token
    ),

  trackOrder: (orderCode: string, phone: string) =>
    request<Order>(
      `/orders/track?order_code=${encodeURIComponent(orderCode)}&phone=${encodeURIComponent(phone)}`
    ),

  myOrders: (token: string) => request<Order[]>("/orders/my", {}, token),

  register: (payload: {
    email: string;
    password: string;
    full_name: string;
    phone?: string;
  }) =>
    request<AuthResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  login: (payload: { email: string; password: string }) =>
    request<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  me: (token: string) => request<User>("/auth/me", {}, token),

  adminStats: (token: string) => request<AdminStats>("/admin/stats", {}, token),

  adminProducts: (token: string) =>
    request<Product[]>("/admin/products", {}, token),

  adminUpdateProduct: (
    token: string,
    id: number,
    payload: Partial<Product>
  ) =>
    request<Product>(
      `/admin/products/${id}`,
      { method: "PUT", body: JSON.stringify(payload) },
      token
    ),

  adminUpdateVariant: (
    token: string,
    variantId: number,
    payload: { stock: number }
  ) =>
    request(
      `/admin/variants/${variantId}`,
      { method: "PATCH", body: JSON.stringify(payload) },
      token
    ),

  adminOrders: (token: string, status?: string, q?: string) => {
    const qs = new URLSearchParams();
    if (status && status !== "all") qs.set("status", status);
    if (q) qs.set("q", q);
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return request<Order[]>(`/admin/orders${suffix}`, {}, token);
  },

  adminUpdateOrderStatus: (
    token: string,
    orderId: number,
    payload: { order_status?: string; payment_status?: string }
  ) =>
    request<Order>(
      `/admin/orders/${orderId}/status`,
      { method: "PATCH", body: JSON.stringify(payload) },
      token
    ),
};
