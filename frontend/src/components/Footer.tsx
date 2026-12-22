import { Link } from "react-router-dom";
import { Instagram, Mail, MapPin, ShoppingBag } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-[#E5E3DC] bg-[#111110] text-[#FAFAF8]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="mb-4 flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#D92B2B] font-display text-xs font-bold text-white">
                uvias
              </span>
              <div>
                <p className="font-display text-xl font-bold tracking-tight">
                  UVIAS VietNam
                </p>
                <p className="text-[11px] tracking-[0.2em] text-[#A8A69E] uppercase">
                  Clean lines. Simple vibes.
                </p>
              </div>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#A8A69E]">
              Local brand thời trang Unisex tại TP. Hồ Chí Minh. Tập trung vào
              form Boxy chuẩn dáng, chất liệu Cotton 250GSM chính phẩm, Cotton
              xược & Nỉ chân cua 380GSM — kèm tag dệt đỏ đặc trưng.
            </p>
            <div className="mt-5 flex items-center gap-3 text-xs text-[#D6D3CB]">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[#D92B2B]" />
                TP. Hồ Chí Minh, Việt Nam
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 text-[#D92B2B]" />
                info.uvias@gmail.com
              </span>
            </div>
          </div>

          <div>
            <h4 className="mb-4 font-display text-xs font-semibold tracking-[0.18em] text-[#A8A69E] uppercase">
              Mua sắm
            </h4>
            <ul className="space-y-2.5 text-sm text-[#E5E3DC]">
              <li>
                <Link to="/shop" className="hover:text-white">
                  Tất cả sản phẩm
                </Link>
              </li>
              <li>
                <Link
                  to="/shop?category=boxy-tee"
                  className="hover:text-white"
                >
                  Áo thun Boxy 250GSM
                </Link>
              </li>
              <li>
                <Link
                  to="/shop?category=long-sleeve"
                  className="hover:text-white"
                >
                  Áo tay dài / Long Sleeve
                </Link>
              </li>
              <li>
                <Link
                  to="/shop?category=hoodie-zip"
                  className="hover:text-white"
                >
                  Hoodie Zip 380GSM
                </Link>
              </li>
              <li>
                <Link to="/track-order" className="hover:text-white">
                  Tra cứu đơn hàng
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 font-display text-xs font-semibold tracking-[0.18em] text-[#A8A69E] uppercase">
              Kết nối
            </h4>
            <ul className="space-y-2.5 text-sm text-[#E5E3DC]">
              <li>
                <a
                  href="https://www.facebook.com/uvias.vietnam/"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 hover:text-white"
                >
                  Facebook · uvias.vietnam
                </a>
              </li>
              <li>
                <a
                  href="https://www.instagram.com/uvias.vietnam"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 hover:text-white"
                >
                  <Instagram className="h-3.5 w-3.5" /> @uvias.vietnam
                </a>
              </li>
              <li>
                <a
                  href="https://s.shopee.vn/2LYv4ClWMf"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 hover:text-white"
                >
                  <ShoppingBag className="h-3.5 w-3.5" /> Shopee Official
                </a>
              </li>
              <li className="pt-2">
                <Link
                  to="/admin"
                  className="text-xs text-[#8C8A82] underline-offset-4 hover:text-white hover:underline"
                >
                  Khu vực Quản trị (Admin)
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-[#8C8A82] sm:flex-row">
          <p>© {new Date().getFullYear()} UVIAS VietNam. All rights reserved.</p>
          <p>“You are the most beautiful flower.”</p>
        </div>
      </div>
    </footer>
  );
}
