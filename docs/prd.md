# PRD — UVIAS VietNam Online Clothing Store (`uvias-store`)

> **Trạng thái:** Approved at Human Gate #1 (2026-12-22)  
> **Dự án:** `projects/uvias-store/`  
> **Thương hiệu:** UVIAS / Uvias VietNam / Uvias Factory (TP. Hồ Chí Minh)

## 1. Mục tiêu sản phẩm
Xây dựng website thương mại điện tử **product-first** cho thương hiệu thời trang local brand **UVIAS VietNam**, nổi bật với:
- Bố cục thoáng, tương phản cao để tôn vinh sản phẩm và chất liệu (Cotton 250GSM, Cotton xược, Nỉ chân cua 380GSM).
- Hệ thống **animation mượt mà** (Framer Motion): Hero kinetic typography, scroll reveals, hover zoom/badge, animated Quick View modal, trượt Cart Drawer, chuyển cảnh trang & filter layout transitions.
- Luồng mua hàng không ma sát (Guest Checkout + COD / VietQR tĩnh/giả lập + tra cứu đơn bằng mã đơn/SĐT) và **Admin Dashboard** đầy đủ quản lý sản phẩm, biến thể màu/size, tồn kho, giá bán và đơn hàng.

## 2. Nguồn dữ liệu thương hiệu thực tế
Thu thập từ trang Facebook chính thức `https://www.facebook.com/uvias.vietnam/`:
- **Tên:** UVIAS / Uvias VietNam (`info.uvias@gmail.com`, TP. Hồ Chí Minh, IG: `uvias.vietnam`, TikTok: `uvias.vn`, Shopee: `https://s.shopee.vn/2LYv4ClWMf`).
- **Taglines:** *"Clean lines. Simple vibes. Effortlessly stylish"*, *"Chill Vibes, Fresh Style"*, *"Built by the sea."*, *"You are the most beautiful flower"*.
- **Nhận diện:** Logo tròn đỏ `uvias vietnam`, tag dệt đỏ ở gấu áo, mascot bông hoa cười.
- **Bảng size Form Boxy (cm):**
  - `M`: Dài 61 | Ngang 60 | Tay 17 | `<170cm` | `<65kg`
  - `L`: Dài 67 | Ngang 65 | Tay 18 | `<180cm` | `<80kg`
  - `XL`: Dài 70 | Ngang 68 | Tay 19 | `>180cm` | `>80kg`
- **Giá bán:** Đặt giá demo local brand VNĐ thực tế (Admin có thể sửa trực tiếp).
- **Hình ảnh:** Ảnh studio chất lượng cao lưu cục bộ tại `frontend/public/images/` (không phụ thuộc link Facebook CDN có hạn hết hạn).

## 3. Personas & Phạm vi MVP
### Khách hàng (Storefront — Public & Optional Auth)
1. **Trang chủ Lookbook:** Hero banner toàn màn hình có chuyển động parallax/entrance, dải marquee BST mới, Featured Drops, lưới sản phẩm theo BST (*Holiday/Noel*, *Peaceful Paradise*, *Summer Picnic*), câu chuyện thương hiệu UVIAS Factory, bảng size Boxy tương tác.
2. **Danh mục & Tìm kiếm (`/shop`):** Lọc theo danh mục (`boxy-tee`, `long-sleeve`, `hoodie-zip`, `bottoms`, `ringer-tee`), bộ sưu tập (`noel`, `peaceful-paradise`, `picnic`, `core`), kích cỡ (`M`, `L`, `XL`), màu sắc, khoảng giá, sắp xếp mới nhất / giá tăng-giảm, tìm kiếm theo tên/mô tả.
3. **Chi tiết sản phẩm (`/product/:slug`):** Gallery ảnh, chọn màu & size theo tồn kho thực (hiển thị hết hàng rõ ràng), bảng hướng dẫn chọn size Form Boxy UVIAS, thông tin chất liệu & bảo quản, Quick Add vào giỏ.
4. **Giỏ hàng & Checkout (`/checkout`):** Slide-over Cart Drawer ở mọi trang, tự động tính phí ship (`30.000đ` đồng giá, **Freeship cho đơn từ `500.000đ`**), hỗ trợ **COD** và **Chuyển khoản VietQR giả lập** (hiển thị mã QR động SVG/IMG + thông tin CK + mã đơn).
5. **Tra cứu đơn hàng (`/track-order`):** Tra cứu bằng `order_code` + `customer_phone` không cần đăng nhập.
6. **Tài khoản khách hàng (tùy chọn):** Đăng ký / đăng nhập JWT để xem lịch sử đơn hàng của mình.

### Quản trị viên (Admin Dashboard — JWT `role=admin`)
1. **Tổng quan:** KPI doanh thu, số đơn chờ xác nhận, tổng sản phẩm, cảnh báo sắp hết hàng (`stock <= 5`).
2. **Quản lý sản phẩm & biến thể:** Thêm/sửa/xóa sản phẩm, bật/tắt `is_featured` / `is_active`, chỉnh giá, mô tả, ảnh, và cập nhật tồn kho từng biến thể `(color, size, stock)`.
3. **Quản lý đơn hàng:** Lọc theo trạng thái (`pending`, `confirmed`, `shipping`, `delivered`, `cancelled`), xem chi tiết đơn, chuyển trạng thái thanh toán/giao hàng.

## 4. Ngoài phạm vi MVP (Out of Scope)
- Tích hợp cổng thanh toán thật (VNPay/MoMo webhook).
- Hệ thống mã giảm giá phức tạp / tích điểm thành viên.
- Gửi email/SMS thật (chỉ log/hiển thị trên UI).

## 5. Tiêu chí nghiệm thu (Definition of Done)
- Backend FastAPI + SQLite chạy sạch, pass toàn bộ `pytest` (CRUD sản phẩm, checkout trừ tồn kho atomic, tính ship/freeship, auth JWT, admin RBAC, order tracking).
- Frontend React + Vite + Tailwind + Framer Motion build sạch (`npm run build`), 0 lỗi TypeScript/console.
- Kiểm thử **Browser-in-the-Loop E2E** trên `localhost` đạt đủ các luồng: Trang chủ -> Lọc -> Chi tiết & bảng size -> Giỏ hàng -> Checkout COD/VietQR -> Tra cứu đơn -> Đăng nhập Admin -> Cập nhật sản phẩm/đơn hàng.
