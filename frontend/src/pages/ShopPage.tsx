import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Search, SlidersHorizontal, X } from "lucide-react";
import type { FilterMeta, Product } from "../types";
import { api } from "../lib/api";
import { ProductCard } from "../components/ProductCard";

export function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [meta, setMeta] = useState<FilterMeta | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [qInput, setQInput] = useState(searchParams.get("q") || "");

  const category = searchParams.get("category") || "all";
  const collection = searchParams.get("collection") || "all";
  const size = searchParams.get("size") || "all";
  const sort = searchParams.get("sort") || "newest";
  const q = searchParams.get("q") || "";

  useEffect(() => {
    api.getFilters().then(setMeta).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    api
      .getProducts({
        category,
        collection,
        size,
        sort,
        q,
        limit: 48,
      })
      .then((res) => {
        setProducts(res.items);
        setTotal(res.total);
      })
      .finally(() => setLoading(false));
  }, [category, collection, size, sort, q]);

  const updateParam = (key: string, val: string) => {
    const next = new URLSearchParams(searchParams);
    if (!val || val === "all") {
      next.delete(key);
    } else {
      next.set(key, val);
    }
    setSearchParams(next);
  };

  const clearAll = () => {
    setQInput("");
    setSearchParams({});
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    updateParam("q", qInput.trim());
  };

  const hasFilters =
    category !== "all" || collection !== "all" || size !== "all" || Boolean(q);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="flex flex-col justify-between gap-4 border-b border-[#E5E3DC] pb-8 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-bold tracking-[0.2em] text-[#D92B2B] uppercase">
            UVIAS VietNam Store
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight sm:text-5xl">
            Tất cả sản phẩm
          </h1>
          <p className="mt-2 text-sm text-[#5E5C57]">
            Hiển thị <strong className="tabular-nums">{total}</strong> thiết kế
            Unisex / Form Boxy
          </p>
        </div>

        {/* Search */}
        <form onSubmit={handleSearch} className="relative w-full md:w-80">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#5E5C57]" />
          <input
            type="text"
            value={qInput}
            onChange={(e) => setQInput(e.target.value)}
            placeholder="Tìm áo boxy, hoodie, 250GSM..."
            className="w-full rounded-full border border-[#E5E3DC] bg-white py-2.5 pr-9 pl-10 text-sm outline-none transition focus:border-[#111110]"
          />
          {qInput && (
            <button
              type="button"
              onClick={() => {
                setQInput("");
                updateParam("q", "");
              }}
              className="absolute top-1/2 right-3 -translate-y-1/2 text-[#8C8A82] hover:text-[#111110]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </form>
      </div>

      {/* Category animated pills */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-1.5 rounded-full bg-[#F2F1EC] p-1">
          {[
            { slug: "all", label: "Tất cả" },
            ...(meta?.categories || []),
          ].map((c) => {
            const active = category === c.slug;
            return (
              <button
                key={c.slug}
                onClick={() => updateParam("category", c.slug)}
                className={`relative rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                  active ? "text-white" : "text-[#5E5C57] hover:text-[#111110]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="shop-cat-pill"
                    transition={{ type: "spring", stiffness: 360, damping: 30 }}
                    className="absolute inset-0 rounded-full bg-[#111110]"
                  />
                )}
                <span className="relative z-10">{c.label}</span>
              </button>
            );
          })}
        </div>

        {/* Secondary selects */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5E5C57]">
            <SlidersHorizontal className="h-3.5 w-3.5" />
          </div>
          <select
            value={collection}
            onChange={(e) => updateParam("collection", e.target.value)}
            className="rounded-full border border-[#E5E3DC] bg-white px-3.5 py-2 text-xs font-medium outline-none focus:border-[#111110]"
          >
            <option value="all">Tất cả BST</option>
            {meta?.collections.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.label}
              </option>
            ))}
          </select>

          <select
            value={size}
            onChange={(e) => updateParam("size", e.target.value)}
            className="rounded-full border border-[#E5E3DC] bg-white px-3.5 py-2 text-xs font-medium outline-none focus:border-[#111110]"
          >
            <option value="all">Mọi size</option>
            <option value="M">Size M</option>
            <option value="L">Size L</option>
            <option value="XL">Size XL</option>
          </select>

          <select
            value={sort}
            onChange={(e) => updateParam("sort", e.target.value)}
            className="rounded-full border border-[#E5E3DC] bg-white px-3.5 py-2 text-xs font-medium outline-none focus:border-[#111110]"
          >
            <option value="newest">Mới & Nổi bật</option>
            <option value="price_asc">Giá: Thấp → Cao</option>
            <option value="price_desc">Giá: Cao → Thấp</option>
          </select>

          {hasFilters && (
            <button
              onClick={clearAll}
              className="rounded-full px-3 py-2 text-xs font-semibold text-[#D92B2B] hover:bg-[#FEE2E2]/50"
            >
              Xóa lọc
            </button>
          )}
        </div>
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="aspect-[3/4] rounded-xl bg-[#EAE8E1]" />
              <div className="mt-3 h-3 w-1/3 rounded bg-[#EAE8E1]" />
              <div className="mt-2 h-4 w-3/4 rounded bg-[#EAE8E1]" />
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="my-20 rounded-2xl border border-dashed border-[#D6D3CB] bg-white p-12 text-center">
          <p className="font-display text-lg font-bold">
            Không tìm thấy sản phẩm phù hợp
          </p>
          <p className="mt-1 text-sm text-[#5E5C57]">
            Thử đổi bộ lọc hoặc từ khóa khác nhé.
          </p>
          <button
            onClick={clearAll}
            className="mt-5 rounded-full bg-[#111110] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#D92B2B]"
          >
            Xem tất cả sản phẩm
          </button>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4">
          {products.map((product, idx) => (
            <ProductCard key={product.id} product={product} index={idx} />
          ))}
        </div>
      )}
    </div>
  );
}
