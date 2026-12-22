# UI/UX Specifications — UVIAS VietNam (`uvias-store`)

> **Phong cách chủ đạo:** Product-First Editorial Minimalism + Kinetic Motion  
> **Mục tiêu thị giác:** Nền sạch, tương phản sắc nét để màu sắc và họa tiết áo **UVIAS** nổi bật tối đa, kết hợp **Framer Motion** cho mọi tương tác chính.

## 1. Hệ thống màu & Typography (`docs/design-tokens/tokens.json`)
- **Canvas sáng sạch:** `#FAFAF8` (nền chính), `#F2F1EC` (nền thẻ sản phẩm giúp ảnh áo nổi bật), `#FFFFFF` (surface modal/drawer).
- **Ink tương phản cao:** `#111110` (chữ chính & CTA primary), `#5E5C57` (chữ phụ), `#E5E3DC` (đường viền mảnh).
- **Brand Accent:** `#D92B2B` (đỏ nhãn dệt `UVIAS` — dùng tinh tế cho tag đỏ, badge `NEW`/`HOT`, điểm nhấn hover, số lượng giỏ hàng, highlight active).
- **Typography:** `Space Grotesk` (display/headings, đậm nét local brand) + `Inter` (body, bảng size, số liệu VNĐ dạng `tabular-nums`).

## 2. Animation & Motion Language (Product-First)
- **Hero Entrance:** Ảnh lookbook scale-out mượt (`1.06 -> 1.0`), headline masked slide-up, nút CTA staggered reveal.
- **Infinite Brand Marquee:** Dải chữ chuyển động ngang mượt (`CLEAN LINES • SIMPLE VIBES • COTTON 250GSM • UVIAS FACTORY • BUILT BY THE SEA •`).
- **Product Cards:**
  - Staggered scroll reveal (`viewport={{ once: true, amount: 0.15 }}`).
  - Hover ảnh scale mượt (`1.06`), nổi bật tag đỏ `UVIAS` + nút **Quick View / Quick Add** trượt lên từ đáy ảnh.
  - Micro-interaction chọn màu bằng dot swatch ngay trên thẻ.
- **Transitions & Feedback:**
  - `AnimatePresence` cho **Cart Drawer** (spring slide-right), **Quick View Modal** (scale + fade), **Size Chart Drawer**, và toast thông báo khi thêm vào giỏ.
  - `layoutId` pill transition trên thanh lọc Danh mục & Bộ sưu tập ở `/shop`.
- Tôn trọng `prefers-reduced-motion` (`<MotionConfig reducedMotion="user">`).

## 3. Các trang & luồng UI chính
1. **`/` (Trang chủ):** Navbar dính có hiệu ứng kính mờ -> Hero editorial -> Marquee -> BST Mới (*Holiday/Noel & Long Sleeve*) -> Lưới sản phẩm nổi bật (tab lọc nhanh) -> Khối Lookbook *Peaceful Paradise* & *UVIAS Factory* (chất liệu 250GSM / 380GSM) -> Bảng size Form Boxy trực quan -> Footer thương hiệu.
2. **`/shop` (Cửa hàng):** Thanh lọc ngang animated (`layoutId`) theo danh mục + panel lọc BST / Size / Giá / Sắp xếp + ô tìm kiếm tức thời + lưới 2/3/4 cột responsive.
3. **`/product/:slug` (Chi tiết sản phẩm):** Split-screen 2 cột (ảnh sản phẩm lớn có zoom nhẹ + thông tin chọn màu/size, hiển thị tồn kho thực, nút Thêm giỏ / Mua ngay, modal Bảng size Form Boxy cm, accordion Chất liệu & Bảo quản, sản phẩm gợi ý).
4. **`/checkout` (Thanh toán):** Form giao hàng gọn + chọn `COD` hoặc `VietQR` (hiển thị QR + nút copy STK/nội dung CK) + tóm tắt đơn hàng có thanh tiến trình **Freeship 500.000đ**.
5. **`/track-order` (Tra cứu đơn hàng):** Form `Mã đơn` + `SĐT` -> timeline trạng thái đơn hàng có animation bước đang active.
6. **`/account` (Tài khoản khách):** Đăng nhập / Đăng ký + danh sách đơn hàng đã đặt.
7. **`/admin` (Admin Dashboard):** Đăng nhập JWT admin -> Sidebar gọn -> 3 tab: **Tổng quan**, **Sản phẩm & Tồn kho**, **Đơn hàng**.

## 4. Responsive & Accessibility
- Breakpoints: Mobile (`375px` — lưới 2 cột, drawer mượt), Tablet (`768px`), Desktop (`1280px+` — lưới 4 cột).
- Focus-visible rõ ràng, contrast >= 4.5:1, `alt` tiếng Việt trên mọi ảnh sản phẩm.
