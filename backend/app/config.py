import os
from dotenv import load_dotenv

load_dotenv()

_default_db_url = (
    "sqlite:////tmp/uvias_store.db"
    if os.getenv("VERCEL")
    else "sqlite:///./uvias_store.db"
)
DATABASE_URL: str = os.getenv("DATABASE_URL", _default_db_url)
JWT_SECRET_KEY: str = os.getenv(
    "JWT_SECRET_KEY", "uvias-local-dev-secret-change-me-in-production-32bytes"
)
JWT_ALGORITHM: str = "HS256"
JWT_EXPIRE_HOURS: int = int(os.getenv("JWT_EXPIRE_HOURS", "24"))

CORS_ORIGINS: list[str] = [
    origin.strip()
    for origin in os.getenv(
        "CORS_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173,https://uvias-store.vercel.app",
    ).split(",")
    if origin.strip()
]

SEED_ADMIN_EMAIL: str = os.getenv("SEED_ADMIN_EMAIL", "admin@uvias.vn")
SEED_ADMIN_PASSWORD: str = os.getenv("SEED_ADMIN_PASSWORD", "uvias-admin-demo-2026")

FREE_SHIPPING_THRESHOLD_VND: int = 500_000
FLAT_SHIPPING_FEE_VND: int = 30_000

VIETQR_BANK_ID: str = os.getenv("VIETQR_BANK_ID", "MB")
VIETQR_ACCOUNT_NO: str = os.getenv("VIETQR_ACCOUNT_NO", "0909888777")
VIETQR_ACCOUNT_NAME: str = os.getenv("VIETQR_ACCOUNT_NAME", "UVIAS VIETNAM STUDIO")

ENABLE_DOCS: bool = os.getenv("ENABLE_DOCS", "false").lower() in ("1", "true", "yes")
