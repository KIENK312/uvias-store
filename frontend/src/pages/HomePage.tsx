import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Ruler, Sparkles, ShieldCheck, Truck } from "lucide-react";
import { Link } from "react-router-dom";
import type { Product } from "../types";
import { api } from "../lib/api";
import { ProductCard } from "../components/ProductCard";
import { useStore } from "../context/StoreContext";

const MARQUEE_ITEMS = [
  "CLEAN LINES • SIMPLE VIBES",
  "COTTON 100% 250GSM",
  "UVIAS FACTORY • MADE IN VIETNAM",
  "NỈ CHÂN CUA 380GSM",
  "BUILT BY THE SEA",
  "FREESHIP TỪ 500.000Đ",
];

const QUICK_TABS = [
  { key: "all", label: "Nổi bật" },
  { key: "holiday-noel", label: "Holiday / Noel" },
  { key: "core", label: "UVIAS Core" },
  { key: "peaceful-paradise", label: "Peaceful Paradise" },
  { key: "eatdy-fitdy", label: "Eatdy Fitdy" },
];

export function HomePage() {
  const { setSizeChartOpen } = useStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [activeTab, setActiveTab] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .getProducts({
        limit: 12,
        collection: activeTab === "all" ? undefined : activeTab,
        featured: activeTab === "all" ? true : undefined,
      })
      .then((res) => setProducts(res.items.slice(0, 8)))
      .finally(() => setLoading(false));
  }, [activeTab]);

  return (
    <div className="overflow-x-clip">
      {/* HERO EDITORIAL */}
      <section className="relative min-h-[78vh] w-full overflow-hidden bg-[#E9E7E1]">
        <motion.img
          src="/images/hero-lookbook.jpg"
          alt="UVIAS VietNam Lookbook"
          initial={{ scale: 1.07 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
          className="h-[78vh] w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#111110]/75 via-[#111110]/20 to-transparent" />

        <div className="absolute inset-0 mx-auto flex max-w-7xl flex-col justify-end px-4 pb-14 sm:px-6 md:pb-20 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-2xl text-white"
          >
            <span className="inline-flex items-center gap-2 rounded-full bg-[#D92B2B] px-3.5 py-1 text-[11px] font-bold tracking-[0.18em] uppercase shadow-lg">
              <Sparkles className="h-3 w-3" /> Holiday / New Drop 2026
            </span>
            <h1 className="mt-4 font-display text-4xl font-bold leading-[1.03] tracking-tight sm:text-6xl lg:text-7xl">
              Clean lines.
              <br />
              Simple vibes.
            </h1>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-white/90 sm:text-base">
              Form Boxy chuẩn Unisex từ <strong>UVIAS VietNam</strong> — chất
              liệu Cotton 250GSM dày dặn, in kỹ thuật số DGT thấm vải & tag dệt
              đỏ đặc trưng.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                to="/shop"
                className="group inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-bold text-[#111110] shadow-xl transition hover:bg-[#D92B2B] hover:text-white"
              >
                <span>Khám phá bộ sưu tập</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <button
                onClick={() => setSizeChartOpen(true)}
                className="inline-flex items-center gap-2 rounded-full border border-white/50 bg-black/25 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
              >
                <Ruler className="h-4 w-4" />
                <span>Bảng size Form Boxy</span>
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* MARQUEE */}
      <div className="overflow-hidden border-y border-[#E5E3DC] bg-[#111110] py-3 text-white">
        <div className="animate-marquee gap-10">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span
              key={idx}
              className="font-display text-xs font-semibold tracking-[0.22em] text-white/90 uppercase"
            >
              {item}
              <span className="ml-10 text-[#D92B2B]">✦</span>
            </span>
          ))}
        </div>
      </div>

      {/* FEATURED PRODUCTS WITH ANIMATED FILTER PILLS */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-22">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-bold tracking-[0.2em] text-[#D92B2B] uppercase">
              Latest & Featured Drops
            </p>
            <h2 className="mt-1 font-display text-3xl font-bold tracking-tight sm:text-4xl">
              Sản phẩm nổi bật
            </h2>
          </div>

          <div className="flex max-w-full items-center gap-1.5 overflow-x-auto rounded-full bg-[#F2F1EC] p-1">
            {QUICK_TABS.map((tab) => {
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`relative shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                    active ? "text-white" : "text-[#5E5C57] hover:text-[#111110]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="home-tab-pill"
                      transition={{ type: "spring", stiffness: 360, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-[#111110]"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4">
          {loading
            ? Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="aspect-[3/4] rounded-xl bg-[#EAE8E1]" />
                  <div className="mt-3 h-3 w-1/3 rounded bg-[#EAE8E1]" />
                  <div className="mt-2 h-4 w-3/4 rounded bg-[#EAE8E1]" />
                </div>
              ))
            : products.map((product, idx) => (
                <ProductCard key={product.id} product={product} index={idx} />
              ))}
        </div>

        <div className="mt-12 text-center">
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 rounded-full border border-[#111110] px-8 py-3 text-sm font-semibold text-[#111110] transition hover:bg-[#111110] hover:text-white"
          >
            Xem toàn bộ 15 sản phẩm
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* EDITORIAL COLLECTION SPLIT */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8 lg:pb-24">
        <div className="grid gap-6 md:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6 }}
            className="group relative overflow-hidden rounded-2xl bg-[#F2F1EC]"
          >
            <img
              src="/images/hoodie-zip-grey.jpg"
              alt="UVIAS Hoodie Zip 380GSM"
              className="aspect-[4/4.2] w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 text-white">
              <p className="text-[11px] font-bold tracking-[0.2em] text-[#FCA5A5] uppercase">
                Nỉ Chân Cua 380GSM
              </p>
              <h3 className="mt-1 font-display text-2xl font-bold sm:text-3xl">
                Hoodie Zip & Sweatpants
              </h3>
              <Link
                to="/shop?category=hoodie-zip"
                className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold underline-offset-4 hover:underline"
              >
                Mua ngay <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="group relative overflow-hidden rounded-2xl bg-[#F2F1EC]"
          >
            <img
              src="/images/manifest-money-ls.jpg"
              alt="Manifest Money Long Sleeve"
              className="aspect-[4/4.2] w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 text-white">
              <p className="text-[11px] font-bold tracking-[0.2em] text-[#FCA5A5] uppercase">
                New Winter Drop
              </p>
              <h3 className="mt-1 font-display text-2xl font-bold sm:text-3xl">
                Long Sleeve & Holiday Tees
              </h3>
              <Link
                to="/shop?category=long-sleeve"
                className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold underline-offset-4 hover:underline"
              >
                Khám phá ngay <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* BRAND PROMISES */}
      <section className="border-t border-[#E5E3DC] bg-white py-14">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:grid-cols-3 sm:px-6 lg:px-8">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F2F1EC] text-[#D92B2B]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h4 className="font-display text-base font-bold">
                Cotton 100% — 250GSM
              </h4>
              <p className="mt-1 text-sm text-[#5E5C57]">
                Chính phẩm không pha, dày dặn đứng form Boxy, công nghệ in DGT
                thấm sâu bền màu.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F2F1EC] text-[#D92B2B]">
              <Truck className="h-5 w-5" />
            </div>
            <div>
              <h4 className="font-display text-base font-bold">
                Freeship từ 500.000đ
              </h4>
              <p className="mt-1 text-sm text-[#5E5C57]">
                Ship đồng giá 30.000đ toàn quốc. Hỗ trợ thanh toán COD và chuyển
                khoản VietQR nhanh chóng.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F2F1EC] text-[#D92B2B]">
              <Ruler className="h-5 w-5" />
            </div>
            <div>
              <h4 className="font-display text-base font-bold">
                Bảng size Boxy chuẩn
              </h4>
              <p className="mt-1 text-sm text-[#5E5C57]">
                Đủ size M / L / XL unisex. Đổi size dễ dàng trong 7 ngày nếu
                chưa vừa ý.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
