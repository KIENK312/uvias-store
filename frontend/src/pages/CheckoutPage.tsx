import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  Copy,
  CreditCard,
  QrCode,
  Truck,
  ArrowLeft,
} from "lucide-react";
import { useStore } from "../context/StoreContext";
import { api, ApiError, formatVND } from "../lib/api";
import type { Order } from "../types";

export function CheckoutPage() {
  const { cart, subtotal, shippingFee, total, clearCart, token, user, pushToast } =
    useStore();

  const [customerName, setCustomerName] = useState(user?.full_name || "");
  const [customerPhone, setCustomerPhone] = useState(user?.phone || "");
  const [customerEmail, setCustomerEmail] = useState(user?.email || "");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "vietqr">("cod");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);

  const copyText = (text: string, label: string) => {
    navigator.clipboard.writeText(text).catch(() => {});
    pushToast(`Đã sao chép ${label}`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (cart.length === 0) return;

    setSubmitting(true);
    try {
      const order = await api.createOrder(
        {
          customer_name: customerName.trim(),
          customer_phone: customerPhone.trim(),
          customer_email: customerEmail.trim() || undefined,
          shipping_address: address.trim(),
          note: note.trim() || undefined,
          payment_method: paymentMethod,
          items: cart.map((item) => ({
            variant_id: item.variant_id,
            quantity: item.quantity,
          })),
        },
        token
      );
      setCreatedOrder(order);
      clearCart();
      pushToast("Đặt hàng thành công!");
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Không thể đặt hàng lúc này, vui lòng thử lại."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (createdOrder) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="mx-auto max-w-2xl px-4 py-14 sm:px-6"
      >
        <div className="rounded-2xl border border-[#E5E3DC] bg-white p-6 text-center shadow-sm sm:p-10">
          <CheckCircle2 className="mx-auto h-14 w-14 text-[#15803D]" />
          <h1 className="mt-4 font-display text-3xl font-bold">
            Đặt hàng thành công!
          </h1>
          <p className="mt-2 text-sm text-[#5E5C57]">
            Cảm ơn bạn đã ủng hộ <strong>UVIAS VietNam</strong>. Mã đơn của bạn:
          </p>
          <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#F2F1EC] px-5 py-2 font-display text-lg font-bold tracking-wider text-[#D92B2B]">
            <span>{createdOrder.order_code}</span>
            <button
              onClick={() => copyText(createdOrder.order_code, "mã đơn hàng")}
              className="text-[#5E5C57] hover:text-[#111110]"
            >
              <Copy className="h-4 w-4" />
            </button>
          </div>

          {createdOrder.vietqr && (
            <div className="mt-8 rounded-xl border border-[#E5E3DC] bg-[#FAFAF8] p-5 text-left">
              <div className="mb-4 flex items-center gap-2 font-display text-sm font-bold text-[#111110]">
                <QrCode className="h-4 w-4 text-[#D92B2B]" />
                <span>Chuyển khoản VietQR (giả lập thanh toán)</span>
              </div>
              <div className="grid items-center gap-5 sm:grid-cols-2">
                <div className="flex justify-center rounded-xl bg-white p-3 shadow-xs">
                  <img
                    src={createdOrder.vietqr.qr_payload}
                    alt="Mã VietQR thanh toán UVIAS"
                    className="h-48 w-48 object-contain"
                  />
                </div>
                <div className="space-y-2.5 text-xs">
                  <div>
                    <span className="text-[#5E5C57]">Ngân hàng</span>
                    <p className="font-bold">{createdOrder.vietqr.bank_id}</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[#5E5C57]">Số tài khoản</span>
                      <p className="font-bold tabular-nums">
                        {createdOrder.vietqr.account_no}
                      </p>
                    </div>
                    <button
                      onClick={() =>
                        copyText(createdOrder.vietqr!.account_no, "STK")
                      }
                      className="text-[#D92B2B] hover:underline"
                    >
                      Copy
                    </button>
                  </div>
                  <div>
                    <span className="text-[#5E5C57]">Chủ tài khoản</span>
                    <p className="font-bold">{createdOrder.vietqr.account_name}</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[#5E5C57]">Nội dung CK</span>
                      <p className="font-bold text-[#D92B2B]">
                        {createdOrder.vietqr.memo}
                      </p>
                    </div>
                    <button
                      onClick={() =>
                        copyText(createdOrder.vietqr!.memo, "nội dung CK")
                      }
                      className="text-[#D92B2B] hover:underline"
                    >
                      Copy
                    </button>
                  </div>
                  <div>
                    <span className="text-[#5E5C57]">Số tiền</span>
                    <p className="text-base font-bold tabular-nums text-[#111110]">
                      {formatVND(createdOrder.vietqr.amount)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to={`/track-order?code=${createdOrder.order_code}&phone=${createdOrder.customer_phone}`}
              className="rounded-full bg-[#111110] px-6 py-3 text-sm font-semibold text-white hover:bg-[#D92B2B]"
            >
              Tra cứu trạng thái đơn
            </Link>
            <Link
              to="/shop"
              className="rounded-full border border-[#E5E3DC] px-6 py-3 text-sm font-semibold hover:border-[#111110]"
            >
              Tiếp tục mua sắm
            </Link>
          </div>
        </div>
      </motion.div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="font-display text-3xl font-bold">
          Giỏ hàng của bạn đang trống
        </h1>
        <p className="mt-2 text-sm text-[#5E5C57]">
          Chọn thêm vài mẫu áo Boxy UVIAS trước khi thanh toán nhé.
        </p>
        <Link
          to="/shop"
          className="mt-6 inline-block rounded-full bg-[#111110] px-7 py-3 text-sm font-semibold text-white hover:bg-[#D92B2B]"
        >
          Đến cửa hàng
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/shop"
        className="mb-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[#5E5C57] hover:text-[#111110]"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Tiếp tục mua sắm
      </Link>
      <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
        Thanh toán
      </h1>

      <form
        onSubmit={handleSubmit}
        className="mt-8 grid gap-10 lg:grid-cols-12"
      >
        {/* Left Form */}
        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-2xl border border-[#E5E3DC] bg-white p-6">
            <h2 className="font-display text-lg font-bold">
              Thông tin giao hàng
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-1">
                <label className="mb-1.5 block text-xs font-semibold text-[#5E5C57]">
                  Họ và tên *
                </label>
                <input
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Nguyễn Minh Anh"
                  className="w-full rounded-xl border border-[#E5E3DC] px-3.5 py-2.5 text-sm outline-none focus:border-[#111110]"
                />
              </div>
              <div className="sm:col-span-1">
                <label className="mb-1.5 block text-xs font-semibold text-[#5E5C57]">
                  Số điện thoại *
                </label>
                <input
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="0912345678"
                  className="w-full rounded-xl border border-[#E5E3DC] px-3.5 py-2.5 text-sm outline-none focus:border-[#111110]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-[#5E5C57]">
                  Email (tùy chọn)
                </label>
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="ban@example.com"
                  className="w-full rounded-xl border border-[#E5E3DC] px-3.5 py-2.5 text-sm outline-none focus:border-[#111110]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-[#5E5C57]">
                  Địa chỉ nhận hàng *
                </label>
                <input
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/TP"
                  className="w-full rounded-xl border border-[#E5E3DC] px-3.5 py-2.5 text-sm outline-none focus:border-[#111110]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-[#5E5C57]">
                  Ghi chú đơn hàng
                </label>
                <textarea
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Ví dụ: giao giờ hành chính, gói quà Noel..."
                  className="w-full rounded-xl border border-[#E5E3DC] px-3.5 py-2.5 text-sm outline-none focus:border-[#111110]"
                />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#E5E3DC] bg-white p-6">
            <h2 className="font-display text-lg font-bold">
              Phương thức thanh toán
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setPaymentMethod("cod")}
                className={`flex items-start gap-3 rounded-xl border p-4 text-left transition ${
                  paymentMethod === "cod"
                    ? "border-[#111110] bg-[#111110]/5"
                    : "border-[#E5E3DC] hover:border-[#111110]"
                }`}
              >
                <Truck className="mt-0.5 h-5 w-5 text-[#D92B2B]" />
                <div>
                  <p className="text-sm font-bold">Thanh toán khi nhận (COD)</p>
                  <p className="mt-0.5 text-xs text-[#5E5C57]">
                    Kiểm tra hàng rồi thanh toán tiền mặt
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod("vietqr")}
                className={`flex items-start gap-3 rounded-xl border p-4 text-left transition ${
                  paymentMethod === "vietqr"
                    ? "border-[#111110] bg-[#111110]/5"
                    : "border-[#E5E3DC] hover:border-[#111110]"
                }`}
              >
                <CreditCard className="mt-0.5 h-5 w-5 text-[#D92B2B]" />
                <div>
                  <p className="text-sm font-bold">Chuyển khoản VietQR</p>
                  <p className="mt-0.5 text-xs text-[#5E5C57]">
                    Hiện mã QR tự điền số tiền & nội dung CK
                  </p>
                </div>
              </button>
            </div>
          </div>

          {error && (
            <div className="rounded-xl bg-[#FEE2E2] px-4 py-3 text-sm font-medium text-[#991B1B]">
              {error}
            </div>
          )}
        </div>

        {/* Right Summary */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-2xl border border-[#E5E3DC] bg-white p-6">
            <h2 className="font-display text-lg font-bold">
              Tóm tắt đơn hàng ({cart.reduce((s, i) => s + i.quantity, 0)})
            </h2>
            <ul className="mt-4 max-h-80 space-y-3 overflow-y-auto pr-1">
              {cart.map((item) => (
                <li key={item.variant_id} className="flex gap-3">
                  <img
                    src={item.image_url}
                    alt={item.name}
                    className="h-16 w-14 rounded-lg bg-[#F2F1EC] object-cover"
                  />
                  <div className="flex-1 text-xs">
                    <p className="line-clamp-1 font-semibold">{item.name}</p>
                    <p className="mt-0.5 text-[#5E5C57]">
                      {item.color_name} · {item.size} × {item.quantity}
                    </p>
                    <p className="mt-1 font-bold tabular-nums">
                      {formatVND(item.unit_price_vnd * item.quantity)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-5 space-y-2 border-t border-[#E5E3DC] pt-4 text-sm">
              <div className="flex justify-between text-[#5E5C57]">
                <span>Tạm tính</span>
                <span className="tabular-nums font-medium text-[#111110]">
                  {formatVND(subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-[#5E5C57]">
                <span>Phí vận chuyển</span>
                <span className="tabular-nums font-medium text-[#111110]">
                  {shippingFee === 0 ? "Miễn phí" : formatVND(shippingFee)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#E5E3DC] pt-3 text-base font-bold">
                <span>Tổng thanh toán</span>
                <span className="tabular-nums text-[#D92B2B]">
                  {formatVND(total)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-5 w-full rounded-full bg-[#111110] py-3.5 text-sm font-bold text-white transition hover:bg-[#D92B2B] disabled:opacity-50"
            >
              {submitting ? "Đang xử lý đơn hàng..." : "Xác nhận đặt hàng"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
