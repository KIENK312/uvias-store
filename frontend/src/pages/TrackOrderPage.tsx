import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { CheckCircle2, Clock, PackageCheck, Search, Truck, XCircle } from "lucide-react";
import { api, ApiError, formatVND } from "../lib/api";
import type { Order } from "../types";

const STEPS = [
  { key: "pending", label: "Chờ xác nhận", icon: Clock },
  { key: "confirmed", label: "Đã xác nhận", icon: PackageCheck },
  { key: "shipping", label: "Đang giao", icon: Truck },
  { key: "delivered", label: "Hoàn thành", icon: CheckCircle2 },
];

export function TrackOrderPage() {
  const [searchParams] = useSearchParams();
  const [code, setCode] = useState(searchParams.get("code") || "");
  const [phone, setPhone] = useState(searchParams.get("phone") || "");
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const runLookup = async (orderCode: string, phoneVal: string) => {
    setError("");
    setOrder(null);
    setLoading(true);
    try {
      const res = await api.trackOrder(orderCode.trim(), phoneVal.trim());
      setOrder(res);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Không tìm thấy đơn hàng khớp thông tin."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const c = searchParams.get("code");
    const p = searchParams.get("phone");
    if (c && p) {
      runLookup(c, p);
    }
  }, [searchParams]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runLookup(code, phone);
  };

  const activeIdx = order
    ? STEPS.findIndex((s) => s.key === order.order_status)
    : -1;

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:py-16">
      <div className="text-center">
        <p className="text-xs font-bold tracking-[0.2em] text-[#D92B2B] uppercase">
          UVIAS Order Tracking
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold sm:text-4xl">
          Tra cứu đơn hàng
        </h1>
        <p className="mt-2 text-sm text-[#5E5C57]">
          Nhập mã đơn (VD: <strong>UVI-261222-DEMO2</strong>) và số điện thoại đặt hàng.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-8 grid gap-3 rounded-2xl border border-[#E5E3DC] bg-white p-5 sm:grid-cols-12"
      >
        <input
          required
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Mã đơn hàng (UVI-...)"
          className="rounded-xl border border-[#E5E3DC] px-4 py-2.5 text-sm outline-none focus:border-[#111110] sm:col-span-5"
        />
        <input
          required
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="Số điện thoại"
          className="rounded-xl border border-[#E5E3DC] px-4 py-2.5 text-sm outline-none focus:border-[#111110] sm:col-span-4"
        />
        <button
          type="submit"
          disabled={loading}
          className="flex items-center justify-center gap-1.5 rounded-xl bg-[#111110] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#D92B2B] disabled:opacity-50 sm:col-span-3"
        >
          <Search className="h-4 w-4" />
          <span>{loading ? "Đang tìm..." : "Tra cứu"}</span>
        </button>
      </form>

      {error && (
        <div className="mt-5 rounded-xl bg-[#FEE2E2] px-4 py-3 text-center text-sm font-medium text-[#991B1B]">
          {error}
        </div>
      )}

      {order && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8 rounded-2xl border border-[#E5E3DC] bg-white p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E3DC] pb-4">
            <div>
              <p className="text-xs text-[#5E5C57]">Mã đơn hàng</p>
              <p className="font-display text-xl font-bold text-[#D92B2B]">
                {order.order_code}
              </p>
            </div>
            <div className="text-right">
              <span className="inline-block rounded-full bg-[#F2F1EC] px-3 py-1 text-xs font-bold uppercase text-[#111110]">
                {order.payment_method.toUpperCase()} ·{" "}
                {order.payment_status === "paid" ? "Đã thanh toán" : "Chưa thanh toán"}
              </span>
            </div>
          </div>

          {order.order_status === "cancelled" ? (
            <div className="my-6 flex items-center justify-center gap-2 rounded-xl bg-[#FEE2E2] py-4 text-sm font-bold text-[#991B1B]">
              <XCircle className="h-5 w-5" /> Đơn hàng đã bị hủy
            </div>
          ) : (
            <div className="my-8 grid grid-cols-4 gap-2">
              {STEPS.map((step, i) => {
                const Icon = step.icon;
                const done = i <= activeIdx;
                return (
                  <div key={step.key} className="flex flex-col items-center text-center">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-full border-2 transition ${
                        done
                          ? "border-[#D92B2B] bg-[#D92B2B] text-white"
                          : "border-[#E5E3DC] bg-[#FAFAF8] text-[#8C8A82]"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <span
                      className={`mt-2 text-xs font-semibold ${
                        done ? "text-[#111110]" : "text-[#8C8A82]"
                      }`}
                    >
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          <div className="space-y-3 border-t border-[#E5E3DC] pt-4 text-sm">
            {order.items.map((item) => (
              <div key={item.id} className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src={item.product_image}
                    alt={item.product_name}
                    className="h-14 w-12 rounded-lg bg-[#F2F1EC] object-cover"
                  />
                  <div>
                    <p className="font-semibold">{item.product_name}</p>
                    <p className="text-xs text-[#5E5C57]">
                      {item.color_name} · {item.size} × {item.quantity}
                    </p>
                  </div>
                </div>
                <span className="font-bold tabular-nums">
                  {formatVND(item.line_total_vnd)}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-[#E5E3DC] pt-4 text-base font-bold">
            <span>Tổng thanh toán</span>
            <span className="tabular-nums text-[#D92B2B]">
              {formatVND(order.total_vnd)}
            </span>
          </div>
        </motion.div>
      )}
    </div>
  );
}
