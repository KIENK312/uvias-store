import { Link, NavLink } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
  Ruler,
  PackageSearch,
} from "lucide-react";
import { useState } from "react";
import { useStore } from "../context/StoreContext";

export function Navbar() {
  const { cartCount, setCartOpen, user, setSizeChartOpen } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { to: "/", label: "Trang chủ" },
    { to: "/shop", label: "Cửa hàng" },
    { to: "/shop?collection=holiday-noel", label: "Holiday Noel" },
    { to: "/shop?collection=peaceful-paradise", label: "Peaceful Paradise" },
    { to: "/track-order", label: "Tra cứu đơn" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5E3DC] bg-[#FAFAF8]/85 backdrop-blur-md">
      {/* Top announcement strip */}
      <div className="bg-[#111110] px-4 py-1.5 text-center text-[11px] font-medium tracking-wider text-white uppercase">
        Freeship toàn quốc đơn từ{" "}
        <span className="font-semibold text-[#FCA5A5]">500.000đ</span> · Cotton
        250GSM & Nỉ 380GSM chính phẩm
      </div>

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left: mobile menu + logo */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileOpen(true)}
            className="rounded-full p-2 text-[#111110] hover:bg-[#F2F1EC] lg:hidden"
            aria-label="Mở menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          <Link to="/" className="group flex items-center gap-2.5">
            <motion.span
              whileHover={{ rotate: 12, scale: 1.05 }}
              transition={{ type: "spring", stiffness: 400, damping: 20 }}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#D92B2B] font-display text-[11px] font-bold tracking-tight text-white shadow-sm"
            >
              uvias
            </motion.span>
            <div className="leading-none">
              <span className="block font-display text-lg font-bold tracking-tight text-[#111110]">
                UVIAS
              </span>
              <span className="block text-[9px] font-medium tracking-[0.22em] text-[#5E5C57] uppercase">
                VietNam
              </span>
            </div>
          </Link>
        </div>

        {/* Center nav */}
        <nav className="hidden items-center gap-7 lg:flex">
          {navItems.map((item) => (
            <NavLink
              key={item.label}
              to={item.to}
              className={({ isActive }) =>
                `relative text-sm font-medium transition-colors ${
                  isActive && item.to === "/"
                    ? "text-[#D92B2B]"
                    : "text-[#111110] hover:text-[#D92B2B]"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-1 sm:gap-2">
          <button
            onClick={() => setSizeChartOpen(true)}
            className="hidden items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-[#5E5C57] transition hover:bg-[#F2F1EC] hover:text-[#111110] md:flex"
            title="Bảng size Form Boxy"
          >
            <Ruler className="h-3.5 w-3.5" />
            <span>Bảng size</span>
          </button>

          <Link
            to="/shop"
            className="rounded-full p-2 text-[#111110] transition hover:bg-[#F2F1EC]"
            aria-label="Tìm kiếm sản phẩm"
          >
            <Search className="h-[18px] w-[18px]" />
          </Link>

          <Link
            to={user?.role === "admin" ? "/admin" : "/account"}
            className="flex items-center gap-1.5 rounded-full p-2 text-[#111110] transition hover:bg-[#F2F1EC] sm:px-2.5"
            aria-label="Tài khoản"
          >
            <User className="h-[18px] w-[18px]" />
            {user && (
              <span className="hidden text-xs font-semibold sm:inline">
                {user.role === "admin" ? "Admin" : user.full_name.split(" ").pop()}
              </span>
            )}
          </Link>

          <button
            onClick={() => setCartOpen(true)}
            className="relative flex items-center gap-1.5 rounded-full bg-[#111110] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#D92B2B]"
            aria-label="Mở giỏ hàng"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="tabular-nums">{cartCount}</span>
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs lg:hidden"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              className="fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-[#FAFAF8] p-6 shadow-xl lg:hidden"
            >
              <div className="mb-8 flex items-center justify-between">
                <span className="font-display text-lg font-bold">
                  UVIAS <span className="text-[#D92B2B]">VietNam</span>
                </span>
                <button
                  onClick={() => setMobileOpen(false)}
                  className="rounded-full p-1.5 hover:bg-[#F2F1EC]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="flex flex-col gap-4">
                {navItems.map((item) => (
                  <Link
                    key={item.label}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className="border-b border-[#E5E3DC] pb-3 text-base font-medium text-[#111110]"
                  >
                    {item.label}
                  </Link>
                ))}
                <button
                  onClick={() => {
                    setMobileOpen(false);
                    setSizeChartOpen(true);
                  }}
                  className="flex items-center gap-2 py-2 text-left text-sm font-medium text-[#5E5C57]"
                >
                  <Ruler className="h-4 w-4" /> Bảng size Form Boxy
                </button>
                <Link
                  to="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 py-2 text-sm font-medium text-[#5E5C57]"
                >
                  <PackageSearch className="h-4 w-4" /> Quản trị Admin
                </Link>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
