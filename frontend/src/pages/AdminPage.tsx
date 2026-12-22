import { useEffect, useState } from "react";
import {
  AlertTriangle,
  Boxes,
  DollarSign,
  LayoutDashboard,
  LogOut,
  Package,
  ShoppingCart,
} from "lucide-react";
import { useStore } from "../context/StoreContext";
import { api, ApiError, formatVND } from "../lib/api";
import type { AdminStats, Order, Product } from "../types";

export function AdminPage() {
  const { user, token, setAuth, logout, pushToast } = useStore();
  const [tab, setTab] = useState<"overview" | "products" | "orders">("overview");

  // Admin login form
  const [email, setEmail] = useState("admin@uvias.vn");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  // Data
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);

  const loadAll = async (jwt: string) => {
    setLoading(true);
    try {
      const [s, p, o] = await Promise.all([
        api.adminStats(jwt),
        api.adminProducts(jwt),
        api.adminOrders(jwt),
      ]);
      setStats(s);
      setProducts(p);
      setOrders(o);
    } catch {
      pushToast("Không thể tải dữ liệu Admin", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token && user?.role === "admin") {
      loadAll(token);
    }
  }, [token, user]);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setLoggingIn(true);
    try {
      const res = await api.login({ email, password });
      if (res.user.role !== "admin") {
        setLoginError("Tài khoản này không có quyền quản trị Admin.");
        return;
      }
      setAuth(res.access_token, res.user);
      pushToast("Đăng nhập Admin thành công!");
    } catch (err) {
      setLoginError(err instanceof ApiError ? err.message : "Đăng nhập thất bại.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleStockUpdate = async (variantId: number, stock: number) => {
    if (!token) return;
    try {
      await api.adminUpdateVariant(token, variantId, { stock: Math.max(0, stock) });
      pushToast("Đã cập nhật tồn kho");
      loadAll(token);
    } catch {
      pushToast("Cập nhật tồn kho thất bại", "error");
    }
  };

  const handlePriceUpdate = async (productId: number, price: number) => {
    if (!token) return;
    try {
      await api.adminUpdateProduct(token, productId, { price_vnd: Math.max(0, price) });
      pushToast("Đã cập nhật giá bán");
      loadAll(token);
    } catch {
      pushToast("Cập nhật giá thất bại", "error");
    }
  };

  const handleOrderStatus = async (
    orderId: number,
    order_status: string,
    payment_status?: string
  ) => {
    if (!token) return;
    try {
      await api.adminUpdateOrderStatus(token, orderId, {
        order_status,
        payment_status,
      });
      pushToast("Đã cập nhật trạng thái đơn hàng");
      loadAll(token);
    } catch {
      pushToast("Không thể cập nhật đơn hàng", "error");
    }
  };

  if (!user || user.role !== "admin") {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <div className="rounded-2xl border border-[#E5E3DC] bg-white p-7 shadow-sm">
          <p className="text-xs font-bold tracking-[0.2em] text-[#D92B2B] uppercase">
            UVIAS Management
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold">
            Đăng nhập Admin
          </h1>
          <p className="mt-1 text-xs text-[#5E5C57]">
            Tài khoản demo local: <code>admin@uvias.vn</code> /{" "}
            <code>uvias-admin-demo-2026</code>
          </p>

          <form onSubmit={handleAdminLogin} className="mt-5 space-y-3.5">
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Admin Email"
              className="w-full rounded-xl border border-[#E5E3DC] px-4 py-2.5 text-sm outline-none focus:border-[#111110]"
            />
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mật khẩu Admin"
              className="w-full rounded-xl border border-[#E5E3DC] px-4 py-2.5 text-sm outline-none focus:border-[#111110]"
            />
            {loginError && (
              <p className="rounded-lg bg-[#FEE2E2] px-3 py-2 text-xs font-medium text-[#991B1B]">
                {loginError}
              </p>
            )}
            <button
              type="submit"
              disabled={loggingIn}
              className="w-full rounded-full bg-[#111110] py-3 text-sm font-bold text-white hover:bg-[#D92B2B] disabled:opacity-50"
            >
              {loggingIn ? "Đang xác thực..." : "Truy cập Dashboard"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E3DC] pb-6">
        <div>
          <p className="text-xs font-bold tracking-[0.2em] text-[#D92B2B] uppercase">
            UVIAS Admin Studio
          </p>
          <h1 className="font-display text-3xl font-bold">
            Bảng điều khiển quản trị
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[
            { key: "overview", label: "Tổng quan", icon: LayoutDashboard },
            { key: "products", label: `Sản phẩm (${products.length})`, icon: Boxes },
            { key: "orders", label: `Đơn hàng (${orders.length})`, icon: ShoppingCart },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.key}
                onClick={() => setTab(item.key as typeof tab)}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition ${
                  tab === item.key
                    ? "bg-[#111110] text-white"
                    : "bg-[#F2F1EC] text-[#5E5C57] hover:text-[#111110]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" /> {item.label}
              </button>
            );
          })}
          <button
            onClick={logout}
            className="inline-flex items-center gap-1 rounded-full border border-[#E5E3DC] px-3.5 py-2 text-xs font-semibold hover:border-[#111110]"
          >
            <LogOut className="h-3.5 w-3.5" /> Thoát
          </button>
        </div>
      </div>

      {loading && !stats ? (
        <div className="py-16 text-center text-sm text-[#5E5C57]">
          Đang tải dữ liệu quản trị...
        </div>
      ) : tab === "overview" && stats ? (
        <div className="mt-8 space-y-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-[#E5E3DC] bg-white p-5">
              <DollarSign className="h-5 w-5 text-[#D92B2B]" />
              <p className="mt-3 text-xs font-medium text-[#5E5C57]">
                Tổng doanh thu
              </p>
              <p className="mt-1 font-display text-2xl font-bold tabular-nums">
                {formatVND(stats.total_revenue_vnd)}
              </p>
            </div>
            <div className="rounded-2xl border border-[#E5E3DC] bg-white p-5">
              <ShoppingCart className="h-5 w-5 text-[#D92B2B]" />
              <p className="mt-3 text-xs font-medium text-[#5E5C57]">
                Tổng đơn hàng
              </p>
              <p className="mt-1 font-display text-2xl font-bold tabular-nums">
                {stats.total_orders}
              </p>
            </div>
            <div className="rounded-2xl border border-[#E5E3DC] bg-white p-5">
              <Package className="h-5 w-5 text-[#B45309]" />
              <p className="mt-3 text-xs font-medium text-[#5E5C57]">
                Đơn chờ xác nhận
              </p>
              <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[#B45309]">
                {stats.pending_orders}
              </p>
            </div>
            <div className="rounded-2xl border border-[#E5E3DC] bg-white p-5">
              <Boxes className="h-5 w-5 text-[#111110]" />
              <p className="mt-3 text-xs font-medium text-[#5E5C57]">
                Sản phẩm đang bán
              </p>
              <p className="mt-1 font-display text-2xl font-bold tabular-nums">
                {stats.total_products}
              </p>
            </div>
          </div>

          {stats.low_stock_variants.length > 0 && (
            <div className="rounded-2xl border border-[#FDE68A] bg-[#FFFBEB] p-5">
              <div className="mb-3 flex items-center gap-2 text-sm font-bold text-[#92400E]">
                <AlertTriangle className="h-4 w-4" />
                Cảnh báo biến thể sắp hết hàng (≤ 5)
              </div>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {stats.low_stock_variants.map((v) => (
                  <div
                    key={v.variant_id}
                    className="flex items-center justify-between rounded-xl bg-white px-3.5 py-2.5 text-xs shadow-2xs"
                  >
                    <div>
                      <p className="font-semibold text-[#111110]">
                        {v.product_name}
                      </p>
                      <p className="text-[#5E5C57]">
                        {v.color_name} · {v.size} ({v.sku})
                      </p>
                    </div>
                    <span className="rounded-full bg-[#FEE2E2] px-2.5 py-0.5 font-bold text-[#991B1B] tabular-nums">
                      Còn {v.stock}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : tab === "products" ? (
        <div className="mt-8 space-y-4">
          {products.map((p) => (
            <div
              key={p.id}
              className="rounded-2xl border border-[#E5E3DC] bg-white p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <img
                    src={p.image_url}
                    alt={p.name}
                    className="h-16 w-14 rounded-lg bg-[#F2F1EC] object-cover"
                  />
                  <div>
                    <h3 className="font-display text-base font-bold">{p.name}</h3>
                    <p className="text-xs text-[#5E5C57]">
                      {p.category} · {p.collection} · Tổng kho:{" "}
                      <strong className="tabular-nums">{p.total_stock}</strong>
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-[#5E5C57]">Giá (VNĐ):</span>
                  <input
                    type="number"
                    defaultValue={p.price_vnd}
                    onBlur={(e) => {
                      const next = Number(e.target.value);
                      if (next !== p.price_vnd) handlePriceUpdate(p.id, next);
                    }}
                    className="w-28 rounded-lg border border-[#E5E3DC] px-2.5 py-1.5 font-bold tabular-nums outline-none focus:border-[#111110]"
                  />
                </div>
              </div>

              <div className="mt-4 grid gap-2 sm:grid-cols-3 lg:grid-cols-6">
                {p.variants.map((v) => (
                  <div
                    key={v.id}
                    className="flex items-center justify-between rounded-lg bg-[#FAFAF8] px-2.5 py-2 text-xs"
                  >
                    <div>
                      <span className="font-bold">{v.size}</span>
                      <span className="ml-1 text-[11px] text-[#5E5C57]">
                        {v.color_name}
                      </span>
                    </div>
                    <input
                      type="number"
                      min={0}
                      defaultValue={v.stock}
                      onBlur={(e) => {
                        const next = Number(e.target.value);
                        if (next !== v.stock) handleStockUpdate(v.id, next);
                      }}
                      className="w-12 rounded border border-[#E5E3DC] bg-white px-1.5 py-0.5 text-center font-bold tabular-nums"
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-8 overflow-x-auto rounded-2xl border border-[#E5E3DC] bg-white">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#E5E3DC] bg-[#FAFAF8] text-xs uppercase text-[#5E5C57]">
                <th className="px-4 py-3 font-semibold">Mã đơn</th>
                <th className="px-4 py-3 font-semibold">Khách hàng</th>
                <th className="px-4 py-3 font-semibold">Tổng tiền</th>
                <th className="px-4 py-3 font-semibold">Thanh toán</th>
                <th className="px-4 py-3 font-semibold">Trạng thái đơn</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E3DC]">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-[#FAFAF8]">
                  <td className="px-4 py-3 font-display font-bold text-[#D92B2B]">
                    {order.order_code}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <p className="font-semibold text-[#111110]">
                      {order.customer_name}
                    </p>
                    <p className="text-[#5E5C57]">{order.customer_phone}</p>
                  </td>
                  <td className="px-4 py-3 font-bold tabular-nums">
                    {formatVND(order.total_vnd)}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <select
                      value={order.payment_status}
                      onChange={(e) =>
                        handleOrderStatus(
                          order.id,
                          order.order_status,
                          e.target.value
                        )
                      }
                      className="rounded-lg border border-[#E5E3DC] bg-white px-2 py-1 font-medium"
                    >
                      <option value="unpaid">Chưa thanh toán</option>
                      <option value="paid">Đã thanh toán</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <select
                      value={order.order_status}
                      onChange={(e) =>
                        handleOrderStatus(
                          order.id,
                          e.target.value,
                          order.payment_status
                        )
                      }
                      className="rounded-lg border border-[#E5E3DC] bg-white px-2 py-1 font-medium"
                    >
                      <option value="pending">Chờ xác nhận</option>
                      <option value="confirmed">Đã xác nhận</option>
                      <option value="shipping">Đang giao</option>
                      <option value="delivered">Hoàn thành</option>
                      <option value="cancelled">Đã hủy</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
