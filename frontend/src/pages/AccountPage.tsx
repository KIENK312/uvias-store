import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { LogOut, Package, ShieldCheck } from "lucide-react";
import { useStore } from "../context/StoreContext";
import { api, ApiError, formatVND } from "../lib/api";
import type { Order } from "../types";

export function AccountPage() {
  const { user, token, setAuth, logout, pushToast } = useStore();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    if (token && user) {
      api.myOrders(token).then(setOrders).catch(() => {});
    }
  }, [token, user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res =
        mode === "login"
          ? await api.login({ email, password })
          : await api.register({
              email,
              password,
              full_name: fullName,
              phone: phone || undefined,
            });
      setAuth(res.access_token, res.user);
      pushToast(
        mode === "login" ? "Đăng nhập thành công!" : "Tạo tài khoản thành công!"
      );
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Đăng nhập thất bại.");
    } finally {
      setSubmitting(false);
    }
  };

  if (user) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E5E3DC] bg-white p-6">
          <div>
            <p className="text-xs font-bold tracking-widest text-[#D92B2B] uppercase">
              Thành viên UVIAS
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold">
              Xin chào, {user.full_name}
            </h1>
            <p className="text-sm text-[#5E5C57]">{user.email}</p>
          </div>
          <div className="flex items-center gap-2">
            {user.role === "admin" && (
              <Link
                to="/admin"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#D92B2B] px-5 py-2.5 text-xs font-bold text-white"
              >
                <ShieldCheck className="h-4 w-4" /> Vào trang Admin
              </Link>
            )}
            <button
              onClick={logout}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E3DC] px-4 py-2.5 text-xs font-semibold hover:border-[#111110]"
            >
              <LogOut className="h-4 w-4" /> Đăng xuất
            </button>
          </div>
        </div>

        <h2 className="mt-10 font-display text-xl font-bold">
          Lịch sử đơn hàng ({orders.length})
        </h2>
        {orders.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-[#D6D3CB] bg-white p-10 text-center">
            <Package className="mx-auto h-8 w-8 text-[#8C8A82]" />
            <p className="mt-2 text-sm text-[#5E5C57]">
              Bạn chưa có đơn hàng nào được gắn với tài khoản này.
            </p>
            <Link
              to="/shop"
              className="mt-4 inline-block rounded-full bg-[#111110] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#D92B2B]"
            >
              Khám phá sản phẩm
            </Link>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            {orders.map((order) => (
              <div
                key={order.id}
                className="rounded-xl border border-[#E5E3DC] bg-white p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-display font-bold text-[#D92B2B]">
                    {order.order_code}
                  </span>
                  <span className="rounded-full bg-[#F2F1EC] px-3 py-1 text-xs font-semibold uppercase">
                    {order.order_status}
                  </span>
                </div>
                <p className="mt-2 text-sm font-bold tabular-nums">
                  {formatVND(order.total_vnd)} · {order.items.length} sản phẩm
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <div className="rounded-2xl border border-[#E5E3DC] bg-white p-7 shadow-sm">
        <div className="mb-6 flex rounded-full bg-[#F2F1EC] p-1">
          <button
            onClick={() => setMode("login")}
            className={`flex-1 rounded-full py-2 text-xs font-bold transition ${
              mode === "login"
                ? "bg-[#111110] text-white"
                : "text-[#5E5C57]"
            }`}
          >
            Đăng nhập
          </button>
          <button
            onClick={() => setMode("register")}
            className={`flex-1 rounded-full py-2 text-xs font-bold transition ${
              mode === "register"
                ? "bg-[#111110] text-white"
                : "text-[#5E5C57]"
            }`}
          >
            Đăng ký
          </button>
        </div>

        <h1 className="font-display text-2xl font-bold">
          {mode === "login" ? "Chào mừng trở lại" : "Tạo tài khoản UVIAS"}
        </h1>
        <p className="mt-1 text-xs text-[#5E5C57]">
          Khách mua không bắt buộc đăng nhập để đặt hàng.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
          {mode === "register" && (
            <>
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Họ và tên"
                className="w-full rounded-xl border border-[#E5E3DC] px-4 py-2.5 text-sm outline-none focus:border-[#111110]"
              />
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Số điện thoại (tùy chọn)"
                className="w-full rounded-xl border border-[#E5E3DC] px-4 py-2.5 text-sm outline-none focus:border-[#111110]"
              />
            </>
          )}
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            className="w-full rounded-xl border border-[#E5E3DC] px-4 py-2.5 text-sm outline-none focus:border-[#111110]"
          />
          <input
            required
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Mật khẩu"
            className="w-full rounded-xl border border-[#E5E3DC] px-4 py-2.5 text-sm outline-none focus:border-[#111110]"
          />
          {error && (
            <p className="rounded-lg bg-[#FEE2E2] px-3 py-2 text-xs font-medium text-[#991B1B]">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-[#111110] py-3 text-sm font-bold text-white transition hover:bg-[#D92B2B] disabled:opacity-50"
          >
            {submitting
              ? "Đang xử lý..."
              : mode === "login"
              ? "Đăng nhập"
              : "Đăng ký ngay"}
          </button>
        </form>
      </div>
    </div>
  );
}
