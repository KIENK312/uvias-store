import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, Truck, X } from "lucide-react";
import { Link } from "react-router-dom";
import { useStore } from "../context/StoreContext";
import { formatVND } from "../lib/api";

const FREE_SHIP_TARGET = 500_000;

export function CartDrawer() {
  const {
    cart,
    isCartOpen,
    setCartOpen,
    subtotal,
    shippingFee,
    total,
    updateQty,
    removeFromCart,
  } = useStore();

  const remainingForFreeShip = Math.max(0, FREE_SHIP_TARGET - subtotal);
  const progress = Math.min(100, Math.round((subtotal / FREE_SHIP_TARGET) * 100));

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCartOpen(false)}
            className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs"
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col bg-[#FAFAF8] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#E5E3DC] px-6 py-4">
              <div className="flex items-center gap-2">
                <ShoppingBag className="h-5 w-5 text-[#D92B2B]" />
                <h2 className="font-display text-lg font-bold">
                  Giỏ hàng ({cart.reduce((s, i) => s + i.quantity, 0)})
                </h2>
              </div>
              <button
                onClick={() => setCartOpen(false)}
                className="rounded-full p-2 hover:bg-[#F2F1EC]"
                aria-label="Đóng giỏ hàng"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Free shipping bar */}
            {cart.length > 0 && (
              <div className="border-b border-[#E5E3DC] bg-[#F2F1EC]/70 px-6 py-3">
                <div className="mb-1.5 flex items-center gap-2 text-xs font-medium text-[#111110]">
                  <Truck className="h-3.5 w-3.5 text-[#D92B2B]" />
                  {remainingForFreeShip > 0 ? (
                    <span>
                      Mua thêm{" "}
                      <strong className="tabular-nums text-[#D92B2B]">
                        {formatVND(remainingForFreeShip)}
                      </strong>{" "}
                      để được <strong>Freeship</strong>
                    </span>
                  ) : (
                    <span className="text-[#15803D]">
                      Bạn đã được <strong>miễn phí vận chuyển!</strong>
                    </span>
                  )}
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E5E3DC]">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.4 }}
                    className={`h-full rounded-full ${
                      remainingForFreeShip === 0 ? "bg-[#15803D]" : "bg-[#D92B2B]"
                    }`}
                  />
                </div>
              </div>
            )}

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-4">
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#F2F1EC] text-[#5E5C57]">
                    <ShoppingBag className="h-7 w-7" />
                  </div>
                  <p className="font-display text-base font-semibold">
                    Giỏ hàng đang trống
                  </p>
                  <p className="mt-1 text-sm text-[#5E5C57]">
                    Khám phá ngay các mẫu áo Boxy 250GSM mới nhất từ UVIAS.
                  </p>
                  <Link
                    to="/shop"
                    onClick={() => setCartOpen(false)}
                    className="mt-5 rounded-full bg-[#111110] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#D92B2B]"
                  >
                    Mua sắm ngay
                  </Link>
                </div>
              ) : (
                <ul className="space-y-4">
                  <AnimatePresence initial={false}>
                    {cart.map((item) => (
                      <motion.li
                        key={item.variant_id}
                        layout
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: 40 }}
                        className="flex gap-4 rounded-xl border border-[#E5E3DC] bg-white p-3"
                      >
                        <Link
                          to={`/product/${item.slug}`}
                          onClick={() => setCartOpen(false)}
                          className="h-24 w-20 shrink-0 overflow-hidden rounded-lg bg-[#F2F1EC]"
                        >
                          <img
                            src={item.image_url}
                            alt={item.name}
                            className="h-full w-full object-cover"
                          />
                        </Link>
                        <div className="flex flex-1 flex-col justify-between">
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <Link
                                to={`/product/${item.slug}`}
                                onClick={() => setCartOpen(false)}
                                className="line-clamp-1 text-sm font-semibold text-[#111110] hover:text-[#D92B2B]"
                              >
                                {item.name}
                              </Link>
                              <button
                                onClick={() => removeFromCart(item.variant_id)}
                                className="text-[#8C8A82] transition hover:text-[#D92B2B]"
                                aria-label="Xóa sản phẩm"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                            <p className="mt-0.5 text-xs text-[#5E5C57]">
                              {item.color_name} · Size <strong>{item.size}</strong>
                            </p>
                          </div>

                          <div className="flex items-center justify-between">
                            <div className="inline-flex items-center rounded-full border border-[#E5E3DC] bg-[#FAFAF8]">
                              <button
                                onClick={() =>
                                  updateQty(item.variant_id, item.quantity - 1)
                                }
                                className="p-1.5 hover:text-[#D92B2B]"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="w-7 text-center text-xs font-semibold tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                onClick={() =>
                                  updateQty(item.variant_id, item.quantity + 1)
                                }
                                disabled={item.quantity >= item.max_stock}
                                className="p-1.5 hover:text-[#D92B2B] disabled:opacity-40"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                            <span className="text-sm font-bold tabular-nums">
                              {formatVND(item.unit_price_vnd * item.quantity)}
                            </span>
                          </div>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}
            </div>

            {/* Footer */}
            {cart.length > 0 && (
              <div className="border-t border-[#E5E3DC] bg-white px-6 py-5">
                <div className="space-y-2 text-sm">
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
                  <div className="flex justify-between border-t border-[#E5E3DC] pt-2 text-base font-bold">
                    <span>Tổng cộng</span>
                    <span className="tabular-nums text-[#D92B2B]">
                      {formatVND(total)}
                    </span>
                  </div>
                </div>
                <Link
                  to="/checkout"
                  onClick={() => setCartOpen(false)}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#111110] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#D92B2B]"
                >
                  <span>Tiến hành thanh toán</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
