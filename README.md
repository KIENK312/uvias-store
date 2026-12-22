# UVIAS VietNam — Online Clothing Store (`uvias-store`)

Website thương mại điện tử **product-first** cho thương hiệu thời trang local brand **UVIAS VietNam**, tích hợp animation mượt (`Framer Motion`), giỏ hàng trượt, thanh toán **COD + VietQR**, tra cứu đơn hàng và **Admin Dashboard (JWT)**.

## Kiến trúc
- **Backend:** Python FastAPI + SQLAlchemy 2.0 + SQLite + JWT (`backend/`)
- **Frontend:** React 18 + Vite + Tailwind CSS v4 + Framer Motion (`frontend/`)
- **DevOps:** Docker Multi-stage + Nginx proxy (`docker-compose.yml`), GitHub Actions CI (`.github/workflows/ci.yml`), Vercel SPA config (`frontend/vercel.json`)

## Chạy nhanh bằng Docker Compose
```bash
docker compose up --build -d
```
- Storefront: `http://localhost:8080`
- Backend API / Docs: `http://localhost:8000/docs`
- Dữ liệu SQLite được lưu bền vững trong volume `uvias_data`.

## Chạy local (Dev)
### Backend
```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Deploy lên Vercel (Frontend)
1. Vào **Vercel** → **Add New Project** → chọn repo GitHub `uvias-store`.
2. Đặt **Root Directory** là `frontend`.
3. Framework Preset: **Vite** (`npm run build`, output `dist`).
4. Thêm biến môi trường `VITE_API_BASE_URL` trỏ tới backend FastAPI đã deploy (ví dụ Docker trên Render / Railway / Fly.io / VPS: `https://<your-backend>/api/v1`).

> **Tài khoản Admin demo local:** `admin@uvias.vn` / đọc từ biến môi trường `SEED_ADMIN_PASSWORD` (mặc định dev fallback: `uvias-admin-demo-2026` — **đổi ngay** khi deploy production).
