import React, { createContext, useContext, useEffect, useState } from "react";
import type { CartItem, Product, ProductVariant, User } from "../types";
import { api } from "../lib/api";

interface ToastItem {
  id: number;
  message: string;
  type: "success" | "error" | "info";
}

interface StoreContextValue {
  cart: CartItem[];
  cartCount: number;
  subtotal: number;
  shippingFee: number;
  total: number;
  isCartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (product: Product, variant: ProductVariant, qty?: number) => void;
  updateQty: (variantId: number, qty: number) => void;
  removeFromCart: (variantId: number) => void;
  clearCart: () => void;

  token: string | null;
  user: User | null;
  authLoading: boolean;
  setAuth: (token: string, user: User) => void;
  logout: () => void;

  quickViewProduct: Product | null;
  setQuickViewProduct: (p: Product | null) => void;
  isSizeChartOpen: boolean;
  setSizeChartOpen: (open: boolean) => void;

  toasts: ToastItem[];
  pushToast: (message: string, type?: ToastItem["type"]) => void;
}

const FREE_SHIP_THRESHOLD = 500_000;
const FLAT_SHIP_FEE = 30_000;

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem("uvias_cart");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isCartOpen, setCartOpen] = useState(false);
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem("uvias_token")
  );
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(Boolean(token));
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [isSizeChartOpen, setSizeChartOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    localStorage.setItem("uvias_cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    if (!token) {
      setUser(null);
      setAuthLoading(false);
      return;
    }
    setAuthLoading(true);
    api
      .me(token)
      .then((u) => setUser(u))
      .catch(() => {
        localStorage.removeItem("uvias_token");
        setToken(null);
        setUser(null);
      })
      .finally(() => setAuthLoading(false));
  }, [token]);

  const pushToast = (message: string, type: ToastItem["type"] = "success") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev.slice(-2), { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  };

  const addToCart = (product: Product, variant: ProductVariant, qty = 1) => {
    if (variant.stock <= 0) {
      pushToast("Biến thể này tạm hết hàng.", "error");
      return;
    }
    setCart((prev) => {
      const existing = prev.find((i) => i.variant_id === variant.id);
      if (existing) {
        const nextQty = Math.min(variant.stock, existing.quantity + qty);
        return prev.map((i) =>
          i.variant_id === variant.id
            ? { ...i, quantity: nextQty, max_stock: variant.stock }
            : i
        );
      }
      return [
        ...prev,
        {
          variant_id: variant.id,
          product_id: product.id,
          slug: product.slug,
          name: product.name,
          image_url: product.image_url,
          color_name: variant.color_name,
          color_hex: variant.color_hex,
          size: variant.size,
          unit_price_vnd: product.price_vnd,
          quantity: Math.min(variant.stock, qty),
          max_stock: variant.stock,
        },
      ];
    });
    pushToast(`Đã thêm ${product.name} (${variant.size}) vào giỏ`);
    setCartOpen(true);
  };

  const updateQty = (variantId: number, qty: number) => {
    if (qty <= 0) {
      removeFromCart(variantId);
      return;
    }
    setCart((prev) =>
      prev.map((i) =>
        i.variant_id === variantId
          ? { ...i, quantity: Math.min(i.max_stock, qty) }
          : i
      )
    );
  };

  const removeFromCart = (variantId: number) => {
    setCart((prev) => prev.filter((i) => i.variant_id !== variantId));
  };

  const clearCart = () => setCart([]);

  const setAuth = (newToken: string, newUser: User) => {
    localStorage.setItem("uvias_token", newToken);
    setToken(newToken);
    setUser(newUser);
  };

  const logout = () => {
    localStorage.removeItem("uvias_token");
    setToken(null);
    setUser(null);
    pushToast("Đã đăng xuất.", "info");
  };

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = cart.reduce(
    (acc, item) => acc + item.unit_price_vnd * item.quantity,
    0
  );
  const shippingFee =
    subtotal === 0 ? 0 : subtotal >= FREE_SHIP_THRESHOLD ? 0 : FLAT_SHIP_FEE;
  const total = subtotal + shippingFee;

  return (
    <StoreContext.Provider
      value={{
        cart,
        cartCount,
        subtotal,
        shippingFee,
        total,
        isCartOpen,
        setCartOpen,
        addToCart,
        updateQty,
        removeFromCart,
        clearCart,
        token,
        user,
        authLoading,
        setAuth,
        logout,
        quickViewProduct,
        setQuickViewProduct,
        isSizeChartOpen,
        setSizeChartOpen,
        toasts,
        pushToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
