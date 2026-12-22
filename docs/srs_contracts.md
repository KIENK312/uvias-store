# SRS & API/DB Contracts — UVIAS VietNam (`uvias-store`)

> **Trạng thái:** Contract Freeze (2026-12-22)  
> **Backend:** Python 3.11+ / FastAPI / SQLAlchemy 2.0 / SQLite / Pydantic v2 / JWT (`PyJWT` + `bcrypt`)  
> **Base URL (dev):** `http://localhost:8000/api/v1`

## 1. Standard Error Envelope
Mọi lỗi API (4xx/5xx) trả thống nhất:
```json
{
  "code": "STRING_ERROR_CODE",
  "message": "Mô tả lỗi tiếng Việt dễ hiểu",
  "details": {}
}
```
Mã lỗi chuẩn: `VALIDATION_ERROR` (422), `UNAUTHORIZED` (401), `FORBIDDEN` (403), `NOT_FOUND` (404), `OUT_OF_STOCK` (409), `CONFLICT` (409), `BAD_REQUEST` (400).

## 2. Database Schema (SQLite)

### `users`
- `id`: INTEGER PK AUTOINCREMENT
- `email`: TEXT UNIQUE NOT NULL
- `password_hash`: TEXT NOT NULL (never returned in API)
- `full_name`: TEXT NOT NULL
- `phone`: TEXT NULL
- `role`: TEXT NOT NULL DEFAULT `'customer'` (`customer` | `admin`)
- `created_at`: DATETIME NOT NULL

### `products`
- `id`: INTEGER PK AUTOINCREMENT
- `slug`: TEXT UNIQUE NOT NULL
- `name`: TEXT NOT NULL
- `category`: TEXT NOT NULL (`boxy-tee` | `long-sleeve` | `hoodie-zip` | `bottoms` | `ringer-tee`)
- `collection`: TEXT NOT NULL (`holiday-noel` | `peaceful-paradise` | `eatdy-fitdy` | `summer-drop` | `core`)
- `price_vnd`: INTEGER NOT NULL (>= 0)
- `compare_at_price_vnd`: INTEGER NULL
- `material`: TEXT NOT NULL
- `fit`: TEXT NOT NULL DEFAULT `'Form Boxy'`
- `print_tech`: TEXT NULL
- `description`: TEXT NOT NULL
- `image_url`: TEXT NOT NULL
- `gallery_json`: TEXT NOT NULL DEFAULT `'[]'`
- `badge`: TEXT NULL (`NEW` | `HOT` | `SOLD OUT` | `LIMITED` | `SALE`)
- `is_featured`: BOOLEAN NOT NULL DEFAULT 0
- `is_active`: BOOLEAN NOT NULL DEFAULT 1
- `created_at`: DATETIME NOT NULL
- `updated_at`: DATETIME NOT NULL

### `product_variants`
- `id`: INTEGER PK AUTOINCREMENT
- `product_id`: INTEGER FK -> `products.id` ON DELETE CASCADE
- `sku`: TEXT UNIQUE NOT NULL
- `color_name`: TEXT NOT NULL
- `color_hex`: TEXT NOT NULL
- `size`: TEXT NOT NULL (`M` | `L` | `XL`)
- `stock`: INTEGER NOT NULL DEFAULT 0 (>= 0)

### `orders`
- `id`: INTEGER PK AUTOINCREMENT
- `order_code`: TEXT UNIQUE NOT NULL (VD: `UVI-261222-A1B2`)
- `user_id`: INTEGER NULL FK -> `users.id` ON DELETE SET NULL
- `customer_name`: TEXT NOT NULL
- `customer_phone`: TEXT NOT NULL
- `customer_email`: TEXT NULL
- `shipping_address`: TEXT NOT NULL
- `note`: TEXT NULL
- `payment_method`: TEXT NOT NULL (`cod` | `vietqr`)
- `payment_status`: TEXT NOT NULL DEFAULT `'unpaid'` (`unpaid` | `paid`)
- `order_status`: TEXT NOT NULL DEFAULT `'pending'` (`pending` | `confirmed` | `shipping` | `delivered` | `cancelled`)
- `subtotal_vnd`: INTEGER NOT NULL
- `shipping_fee_vnd`: INTEGER NOT NULL (`0` nếu `subtotal_vnd >= 500000`, ngược lại `30000`)
- `total_vnd`: INTEGER NOT NULL
- `created_at`: DATETIME NOT NULL
- `updated_at`: DATETIME NOT NULL

### `order_items`
- `id`: INTEGER PK AUTOINCREMENT
- `order_id`: INTEGER FK -> `orders.id` ON DELETE CASCADE
- `product_id`: INTEGER FK -> `products.id` ON DELETE SET NULL
- `variant_id`: INTEGER FK -> `product_variants.id` ON DELETE SET NULL
- `product_name`: TEXT NOT NULL
- `product_image`: TEXT NOT NULL
- `color_name`: TEXT NOT NULL
- `size`: TEXT NOT NULL
- `unit_price_vnd`: INTEGER NOT NULL
- `quantity`: INTEGER NOT NULL (> 0)
- `line_total_vnd`: INTEGER NOT NULL

## 3. REST Endpoints

### Health
- `GET /health` -> `{ "status": "ok", "brand": "UVIAS VietNam" }`

### Auth
- `POST /auth/register` -> `{ email, password, full_name, phone? }` -> `201 { access_token, token_type, user }`
- `POST /auth/login` -> `{ email, password }` -> `200 { access_token, token_type, user }`
- `GET /auth/me` (Bearer JWT) -> `200 UserDTO`

### Catalog (Public)
- `GET /products`
  - Query: `category`, `collection`, `size`, `color`, `q`, `featured`, `min_price`, `max_price`, `sort` (`newest` | `price_asc` | `price_desc`), `page`, `limit`
  - Response: `{ items: ProductDTO[], total: number, page: number, limit: number }`
- `GET /products/{slug}` -> `200 ProductDetailDTO` (kèm `variants[]`, `total_stock`, `colors[]`, `sizes[]`)
- `GET /meta/filters` -> `{ categories, collections, sizes, colors }`

### Orders (Public Guest + Auth Customer)
- `POST /orders`
  - Body: `{ customer_name, customer_phone, customer_email?, shipping_address, note?, payment_method: 'cod'|'vietqr', items: [{ variant_id, quantity }] }`
  - Logic: Validate & trừ tồn kho **atomic** trong DB transaction; tính `subtotal_vnd`, `shipping_fee_vnd` (freeship `>= 500_000`), `total_vnd`.
  - Response: `201 OrderDTO` (nếu `vietqr` trả kèm `vietqr: { bank_id, account_no, account_name, amount, memo, qr_payload }`).
- `GET /orders/track?order_code=...&phone=...` -> `200 OrderDTO` (404 nếu không khớp cả mã đơn và SĐT).
- `GET /orders/my` (Bearer JWT) -> `200 OrderDTO[]`

### Admin (Bearer JWT + `role == 'admin'`)
- `GET /admin/stats` -> `{ total_revenue_vnd, total_orders, pending_orders, total_products, low_stock_variants, recent_orders[] }`
- `GET /admin/products` -> list cả sản phẩm `is_active=false`
- `POST /admin/products` -> tạo sản phẩm kèm danh sách `variants[]`
- `PUT /admin/products/{product_id}` -> cập nhật thông tin sản phẩm
- `DELETE /admin/products/{product_id}` -> xóa mềm (`is_active=false`) hoặc xóa cứng nếu truyền `?hard=true`
- `PATCH /admin/variants/{variant_id}` -> cập nhật `stock` / `color_name` / `size`
- `GET /admin/orders?status=...&q=...` -> danh sách đơn hàng
- `PATCH /admin/orders/{order_id}/status` -> `{ order_status?, payment_status? }`

## 4. Seed Data
- **Admin demo account:** `admin@uvias.vn` / đọc từ env `SEED_ADMIN_PASSWORD` (dev fallback chỉ cho SQLite local demo).
- **15 sản phẩm thực tế UVIAS VietNam** với 3 size `M / L / XL` (Hoodie Zip có `M / L`), mỗi sản phẩm có đủ màu sắc & tồn kho hợp lý, kèm 2 đơn hàng mẫu để Admin Dashboard có số liệu ngay.
- **Pricing rule:** Áo thun Boxy `289.000đ – 329.000đ`, Ringer Tee `279.000đ`, Long Sleeve `319.000đ – 359.000đ`, Quần nỉ ống rộng `389.000đ`, Hoodie Zip 380GSM `519.000đ`.

## 5. Change Log
- `2026-12-22`: Initial Contract Freeze sau khi chốt Human Gate #1.
