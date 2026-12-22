import { AnimatePresence, motion } from "framer-motion";
import { Ruler, ShoppingBag, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useStore } from "../context/StoreContext";
import { formatVND } from "../lib/api";

export function QuickViewModal() {
  const {
    quickViewProduct,
    setQuickViewProduct,
    addToCart,
    setSizeChartOpen,
  } = useStore();
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");

  useEffect(() => {
    if (quickViewProduct) {
      setSelectedColor(quickViewProduct.colors[0]?.name || "");
      setSelectedSize(quickViewProduct.sizes[0] || "");
    }
  }, [quickViewProduct]);

  const variant = quickViewProduct?.variants.find(
    (v) => v.color_name === selectedColor && v.size === selectedSize
  );

  return (
    <AnimatePresence>
      {quickViewProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setQuickViewProduct(null)}
            className="absolute inset-0 bg-black/50 backdrop-blur-xs"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            className="relative z-10 grid w-full max-w-3xl overflow-hidden rounded-2xl bg-[#FAFAF8] shadow-2xl md:grid-cols-2"
          >
            <button
              onClick={() => setQuickViewProduct(null)}
              className="absolute top-3 right-3 z-20 rounded-full bg-white/90 p-2 text-[#111110] shadow hover:bg-[#D92B2B] hover:text-white"
              aria-label="Đóng xem nhanh"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="aspect-[3/4] bg-[#F2F1EC] md:aspect-auto">
              <img
                src={quickViewProduct.image_url}
                alt={quickViewProduct.name}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="flex flex-col justify-between p-6">
              <div>
                <p className="text-[11px] font-semibold tracking-widest text-[#D92B2B] uppercase">
                  UVIAS VietNam · {quickViewProduct.fit}
                </p>
                <h3 className="mt-1 font-display text-2xl font-bold leading-tight">
                  {quickViewProduct.name}
                </h3>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-xl font-bold tabular-nums">
                    {formatVND(quickViewProduct.price_vnd)}
                  </span>
                  {quickViewProduct.compare_at_price_vnd && (
                    <span className="text-sm text-[#8C8A82] line-through tabular-nums">
                      {formatVND(quickViewProduct.compare_at_price_vnd)}
                    </span>
                  )}
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#5E5C57]">
                  {quickViewProduct.description}
                </p>

                {/* Color */}
                <div className="mt-5">
                  <span className="text-xs font-semibold uppercase text-[#5E5C57]">
                    Màu sắc:{" "}
                    <strong className="text-[#111110]">{selectedColor}</strong>
                  </span>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {quickViewProduct.colors.map((c) => (
                      <button
                        key={c.name}
                        onClick={() => setSelectedColor(c.name)}
                        className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                          selectedColor === c.name
                            ? "border-[#111110] bg-[#111110] text-white"
                            : "border-[#E5E3DC] bg-white text-[#111110] hover:border-[#111110]"
                        }`}
                      >
                        <span
                          className="h-3 w-3 rounded-full border border-black/15"
                          style={{ backgroundColor: c.hex }}
                        />
                        {c.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Size */}
                <div className="mt-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase text-[#5E5C57]">
                      Kích cỡ: <strong className="text-[#111110]">{selectedSize}</strong>
                    </span>
                    <button
                      onClick={() => setSizeChartOpen(true)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#D92B2B] hover:underline"
                    >
                      <Ruler className="h-3.5 w-3.5" /> Bảng size
                    </button>
                  </div>
                  <div className="mt-2 flex gap-2">
                    {quickViewProduct.sizes.map((s) => {
                      const v = quickViewProduct.variants.find(
                        (item) =>
                          item.color_name === selectedColor && item.size === s
                      );
                      const out = !v || v.stock === 0;
                      return (
                        <button
                          key={s}
                          onClick={() => setSelectedSize(s)}
                          disabled={out}
                          className={`min-w-[48px] rounded-lg border px-3 py-2 text-xs font-bold transition ${
                            selectedSize === s
                              ? "border-[#111110] bg-[#111110] text-white"
                              : "border-[#E5E3DC] bg-white hover:border-[#111110]"
                          } ${out ? "cursor-not-allowed opacity-35 line-through" : ""}`}
                        >
                          {s}
                        </button>
                      );
                    })}
                  </div>
                  {variant && (
                    <p className="mt-2 text-xs text-[#5E5C57]">
                      Còn <strong className="tabular-nums">{variant.stock}</strong>{" "}
                      sản phẩm trong kho
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-2.5">
                <button
                  onClick={() => {
                    if (variant) {
                      addToCart(quickViewProduct, variant, 1);
                      setQuickViewProduct(null);
                    }
                  }}
                  disabled={!variant || variant.stock === 0}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#111110] py-3 text-sm font-semibold text-white transition hover:bg-[#D92B2B] disabled:opacity-50"
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span>Thêm vào giỏ hàng</span>
                </button>
                <Link
                  to={`/product/${quickViewProduct.slug}`}
                  onClick={() => setQuickViewProduct(null)}
                  className="text-center text-xs font-semibold text-[#5E5C57] underline-offset-4 hover:text-[#111110] hover:underline"
                >
                  Xem chi tiết sản phẩm →
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
