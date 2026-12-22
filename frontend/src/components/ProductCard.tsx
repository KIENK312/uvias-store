import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Eye, Plus } from "lucide-react";
import { useState } from "react";
import type { Product } from "../types";
import { formatVND } from "../lib/api";
import { useStore } from "../context/StoreContext";

interface Props {
  product: Product;
  index?: number;
}

export function ProductCard({ product, index = 0 }: Props) {
  const { setQuickViewProduct, addToCart } = useStore();
  const [selectedColor, setSelectedColor] = useState(
    product.colors[0]?.name || ""
  );

  const firstAvailableVariant =
    product.variants.find(
      (v) => v.color_name === selectedColor && v.stock > 0
    ) || product.variants.find((v) => v.stock > 0);

  const badgeStyles: Record<string, string> = {
    NEW: "bg-[#111110] text-white",
    HOT: "bg-[#D92B2B] text-white",
    LIMITED: "bg-[#B45309] text-white",
    SALE: "bg-[#15803D] text-white",
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.5,
        delay: Math.min(index * 0.05, 0.25),
        ease: [0.22, 1, 0.36, 1],
      }}
      className="group relative flex flex-col"
    >
      {/* Image Canvas */}
      <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-[#F2F1EC]">
        <Link to={`/product/${product.slug}`} className="block h-full w-full">
          <img
            src={product.image_url}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.07]"
          />
        </Link>

        {/* Top Badges */}
        <div className="pointer-events-none absolute top-3 left-3 flex flex-col gap-1.5">
          {product.badge && (
            <span
              className={`rounded-full px-2.5 py-1 text-[10px] font-bold tracking-wider uppercase shadow-sm ${
                badgeStyles[product.badge] || "bg-[#111110] text-white"
              }`}
            >
              {product.badge}
            </span>
          )}
          {product.total_stock === 0 && (
            <span className="rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-bold tracking-wider text-[#111110] uppercase">
              Hết hàng
            </span>
          )}
        </div>

        {/* Tiny signature red woven tag motif */}
        <span className="pointer-events-none absolute top-3 right-3 rounded-sm bg-[#D92B2B] px-1.5 py-0.5 text-[9px] font-bold tracking-widest text-white opacity-0 shadow transition-opacity duration-300 group-hover:opacity-100">
          UVIAS
        </span>

        {/* Slide-up quick actions on hover */}
        <div className="absolute inset-x-3 bottom-3 flex translate-y-4 items-center gap-2 opacity-0 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 group-hover:opacity-100">
          <button
            onClick={() => {
              if (firstAvailableVariant) {
                addToCart(product, firstAvailableVariant, 1);
              }
            }}
            disabled={!firstAvailableVariant}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#111110] px-3 py-2.5 text-xs font-semibold text-white shadow-lg transition hover:bg-[#D92B2B] disabled:opacity-50"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Thêm nhanh ({firstAvailableVariant?.size || "-"})</span>
          </button>
          <button
            onClick={() => setQuickViewProduct(product)}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/95 text-[#111110] shadow-lg backdrop-blur transition hover:bg-[#D92B2B] hover:text-white"
            aria-label={`Xem nhanh ${product.name}`}
          >
            <Eye className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Info */}
      <div className="mt-3 flex flex-1 flex-col justify-between gap-1.5">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium tracking-wide text-[#5E5C57] uppercase">
              {product.fit}
            </span>
            {/* Color swatches */}
            <div className="flex items-center gap-1.5">
              {product.colors.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => setSelectedColor(c.name)}
                  title={c.name}
                  className={`h-3.5 w-3.5 rounded-full border transition ${
                    selectedColor === c.name
                      ? "scale-110 border-[#111110] ring-1 ring-[#111110] ring-offset-1"
                      : "border-[#D6D3CB]"
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          </div>

          <Link
            to={`/product/${product.slug}`}
            className="mt-1 block line-clamp-1 text-sm font-semibold text-[#111110] transition hover:text-[#D92B2B]"
          >
            {product.name}
          </Link>
        </div>

        <div className="flex items-baseline gap-2">
          <span className="text-sm font-bold text-[#111110] tabular-nums">
            {formatVND(product.price_vnd)}
          </span>
          {product.compare_at_price_vnd && (
            <span className="text-xs text-[#8C8A82] line-through tabular-nums">
              {formatVND(product.compare_at_price_vnd)}
            </span>
          )}
        </div>
      </div>
    </motion.article>
  );
}
