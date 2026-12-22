# QA & Handover Report — UVIAS VietNam (`uvias-store`)

> **Ngày:** 2026-12-22  
> **Trạng thái:** `QC_PASS` — Chờ duyệt Human Gate #2

## 1. Bằng chứng kiểm thử (Verification Evidence)
- **Backend (`pytest`):** `6 passed in 1.63s` (exit code `0`) — health, catalog filtering, product detail & 404 envelope, guest VietQR checkout + atomic stock deduction + freeship >= 500k, flat shipping 30k < 500k, auth JWT & Admin RBAC.
- **Frontend (`tsc -b && vite build`):** Build production thành công (`dist/assets/index-Bw0nMkih.js 382.19 kB`, exit code `0`).
- **Browser-in-the-Loop E2E (`http://127.0.0.1:5173`):**
  - `0` console errors, `0` lỗi API 4xx/5xx bất thường, `0` ảnh lỗi.
  - **PASS** Trang chủ `/` (Hero lookbook, marquee, 8 sản phẩm nổi bật, filter pill 1 hàng gọn đẹp).
  - **PASS** Modal Bảng size Form Boxy (`M / L / XL`).
  - **PASS** Chuyển trang SPA `/` → `/shop` (15 sản phẩm tải tức thời sau khi bỏ `AnimatePresence mode="wait"`).
  - **PASS** Chi tiết sản phẩm & Cart Drawer (chọn màu/size, thanh tiến trình Freeship 500k, toast nằm góc dưới trái không che nút Thanh toán).
  - **PASS** Checkout VietQR (`POST /api/v1/orders` → `201 Created`, hiển thị mã đơn `UVI-261221-PWXH` và mã VietQR MB).
  - **PASS** Tra cứu đơn `/track-order` (`UVI-261222-DEMO2` / `0987654321`).
  - **PASS** Admin Dashboard `/admin` (KPI tổng quan, quản lý tồn kho/giá 15 sản phẩm, danh sách đơn hàng bao gồm đơn E2E mới).

## 2. Lỗi đã sửa trong vòng Self-Healing
1. Bỏ `AnimatePresence mode="wait"` bọc `<Routes>` để tránh `<main>` trắng khi chuyển trang SPA `/` → `/shop`.
2. Thêm `whitespace-nowrap overflow-x-auto max-w-full` cho thanh filter pill trên Trang chủ để không rớt dòng trên màn hình hẹp.
3. Chuyển `ToastContainer` sang góc dưới trái (`bottom-4 left-4`) để không đè lên nút thanh toán trong Cart Drawer.

## 3. Tài khoản demo local & URL
- **Frontend:** `http://127.0.0.1:5173/`
- **Backend API:** `http://127.0.0.1:8000/api/v1`
- **Admin Demo:** `admin@uvias.vn` / `uvias-admin-demo-2026` *(chỉ dùng cho môi trường dev SQLite local)*
- **Đơn tra cứu mẫu:** `UVI-261222-DEMO2` / `0987654321`
