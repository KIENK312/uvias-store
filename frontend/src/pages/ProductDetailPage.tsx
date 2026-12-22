import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Check,
  Minus,
  Plus,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from "lucide-react";
import type { Product } from "../types";
import { api, formatVND } from "../lib/api";
import { useStore } from "../context/StoreContext";
import { ProductCard } from "../components/ProductCard";

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { addToCart, setSizeChartOpen } = useStore();

  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    api
      .getProduct(slug)
      .then((p) => {
        setProduct(p);
        setSelectedColor(p.colors[0]?.name || "");
        const firstAvailable = p.variants.find((v) => v.stock > 0);
        setSelectedSize(firstAvailable?.size || p.sizes[0] || "");
        setQty(1);
        return api.getProducts({ category: p.category, limit: 5 });
      })
      .then((res) => {
        setRelated(res.items.filter((item) => item.slug !== slug).slice(0, 4));
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid animate-pulse gap-10 md:grid-cols-2">
          <div className="aspect-[3/4] rounded-2xl bg-[#EAE8E1]" />
          <div className="space-y-4">
            <div className="h-4 w-32 rounded bg-[#EAE8E1]" />
            <div className="h-10 w-3/4 rounded bg-[#EAE8E1]" />
            <div className="h-8 w-40 rounded bg-[#EAE8E1]" />
            <div className="h-24 w-full rounded bg-[#EAE8E1]" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h1 className="font-display text-3xl font-bold">
          Không tìm thấy sản phẩm
        </h1>
        <Link
          to="/shop"
          className="mt-6 inline-block rounded-full bg-[#111110] px-6 py-3 text-sm font-semibold text-white hover:bg-[#D92B2B]"
        >
          Quay lại cửa hàng
        </Link>
      </div>
    );
  }

  const activeVariant = product.variants.find(
    (v) => v.color_name === selectedColor && v.size === selectedSize
  );

  const handleBuyNow = () => {
    if (!activeVariant || activeVariant.stock < 1) return;
    addToCart(product, activeVariant, qty);
    navigate("/checkout");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <Link
        to="/shop"
        className="mb-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[#5E5C57] transition hover:text-[#111110]"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Quay lại cửa hàng
      </Link>

      <div className="grid gap-10 lg:grid-cols-12">
        {/* Image Column */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="lg:col-span-7"
        >
          <div className="group relative aspect-[3/4] overflow-hidden rounded-2xl bg-[#F2F1EC]">
            <img
              src={product.image_url}
              alt={product.name}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            {product.badge && (
              <span className="absolute top-4 left-4 rounded-full bg-[#D92B2B] px-3 py-1 text-xs font-bold tracking-wider text-white uppercase">
                {product.badge}
              </span>
            )}
          </div>
        </motion.div>

        {/* Details Column */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.08 }}
          className="flex flex-col justify-start lg:col-span-5"
        >
          <p className="text-xs font-bold tracking-[0.2em] text-[#D92B2B] uppercase">
            UVIAS VietNam · {product.fit}
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold leading-tight sm:text-4xl">
            {product.name}
          </h1>

          <div className="mt-4 flex items-baseline gap-3">
            <span className="text-2xl font-bold tabular-nums text-[#111110]">
              {formatVND(product.price_vnd)}
            </span>
            {product.compare_at_price_vnd && (
              <span className="text-base text-[#8C8A82] line-through tabular-nums">
                {formatVND(product.compare_at_price_vnd)}
              </span>
            )}
          </div>

          <p className="mt-5 text-sm leading-relaxed text-[#5E5C57]">
            {product.description}
          </p>

          {/* Specs Box */}
          <div className="mt-6 space-y-2 rounded-xl border border-[#E5E3DC] bg-white p-4 text-xs">
            <div className="flex justify-between gap-4">
              <span className="text-[#5E5C57]">Chất liệu</span>
              <span className="text-right font-semibold text-[#111110]">
                {product.material}
              </span>
            </div>
            <div className="flex justify-between gap-4 border-t border-[#F2F1EC] pt-2">
              <span className="text-[#5E5C57]">Form dáng</span>
              <span className="font-semibold text-[#111110]">{product.fit}</span>
            </div>
            {product.print_tech && (
              <div className="flex justify-between gap-4 border-t border-[#F2F1EC] pt-2">
                <span className="text-[#5E5C57]">Công nghệ / Chi tiết</span>
                <span className="text-right font-semibold text-[#111110]">
                  {product.print_tech}
                </span>
              </div>
            )}
          </div>

          {/* Color picker */}
          <div className="mt-6">
            <span className="text-xs font-semibold tracking-wider text-[#5E5C57] uppercase">
              Màu sắc: <strong className="text-[#111110]">{selectedColor}</strong>
            </span>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {product.colors.map((c) => (
                <button
                  key={c.name}
                  onClick={() => setSelectedColor(c.name)}
                  className={`flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition ${
                    selectedColor === c.name
                      ? "border-[#111110] bg-[#111110] text-white"
                      : "border-[#E5E3DC] bg-white hover:border-[#111110]"
                  }`}
                >
                  <span
                    className="h-3.5 w-3.5 rounded-full border border-black/15"
                    style={{ backgroundColor: c.hex }}
                  />
                  {c.name}
                </button>
              ))}
            </div>
          </div>

          {/* Size picker */}
          <div className="mt-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold tracking-wider text-[#5E5C57] uppercase">
                Kích cỡ: <strong className="text-[#111110]">{selectedSize}</strong>
              </span>
              <button
                onClick={() => setSizeChartOpen(true)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D92B2B] hover:underline"
              >
                <Ruler className="h-3.5 w-3.5" /> Hướng dẫn chọn size Boxy
              </button>
            </div>
            <div className="mt-2.5 flex gap-2.5">
              {product.sizes.map((s) => {
                const v = product.variants.find(
                  (item) => item.color_name === selectedColor && item.size === s
                );
                const out = !v || v.stock === 0;
                return (
                  <button
                    key={s}
                    disabled={out}
                    onClick={() => {
                      setSelectedSize(s);
                      setQty(1);
                    }}
                    className={`min-w-[60px] rounded-xl border py-3 text-sm font-bold transition ${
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
            {activeVariant && (
              <p className="mt-2 flex items-center gap-1.5 text-xs text-[#5E5C57]">
                <Check className="h-3.5 w-3.5 text-[#15803D]" />
                <span>
                  SKU: <strong>{activeVariant.sku}</strong> · Còn{" "}
                  <strong className="tabular-nums">{activeVariant.stock}</strong>{" "}
                  sản phẩm
                </span>
              </p>
            )}
          </div>

          {/* Quantity + CTA */}
          <div className="mt-7 flex items-center gap-3">
            <div className="inline-flex items-center rounded-full border border-[#E5E3DC] bg-white">
              <button
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="p-3 hover:text-[#D92B2B]"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-8 text-center text-sm font-bold tabular-nums">
                {qty}
              </span>
              <button
                onClick={() =>
                  setQty((q) =>
                    Math.min(activeVariant?.stock || 1, q + 1)
                  )
                }
                className="p-3 hover:text-[#D92B2B]"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              onClick={() => activeVariant && addToCart(product, activeVariant, qty)}
              disabled={!activeVariant || activeVariant.stock === 0}
              className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#111110] py-3.5 text-sm font-bold text-white transition hover:bg-[#D92B2B] disabled:opacity-50"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>Thêm vào giỏ</span>
            </button>
          </div>

          <button
            onClick={handleBuyNow}
            disabled={!activeVariant || activeVariant.stock === 0}
            className="mt-3 w-full rounded-full border border-[#D92B2B] py-3.5 text-sm font-bold text-[#D92B2B] transition hover:bg-[#D92B2B] hover:text-white disabled:opacity-50"
          >
            Mua ngay
          </button>

          <div className="mt-6 grid grid-cols-2 gap-3 border-t border-[#E5E3DC] pt-5 text-xs text-[#5E5C57]">
            <div className="flex items-center gap-2">
              <Truck className="h-4 w-4 text-[#D92B2B]" />
              <span>Freeship đơn từ 500k</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#D92B2B]" />
              <span>Đổi size trong 7 ngày</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-20 border-t border-[#E5E3DC] pt-14">
          <h2 className="font-display text-2xl font-bold">
            Có thể bạn sẽ thích
          </h2>
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4">
            {related.map((item, idx) => (
              <ProductCard key={item.id} product={item} index={idx} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
