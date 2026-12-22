import os
import tempfile
import pytest
from fastapi.testclient import TestClient

# Use isolated temp SQLite DB for tests
_tmp_db = tempfile.NamedTemporaryFile(suffix=".db", delete=False)
_tmp_db.close()
os.environ["DATABASE_URL"] = f"sqlite:///{_tmp_db.name}"
os.environ["SEED_ADMIN_EMAIL"] = "admin@uvias.vn"
os.environ["SEED_ADMIN_PASSWORD"] = "test-admin-secret-123"

from app.database import engine  # noqa: E402
from app.main import app  # noqa: E402


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as c:
        yield c
    engine.dispose()
    if os.path.exists(_tmp_db.name):
        os.unlink(_tmp_db.name)


def test_health(client):
    r = client.get("/api/v1/health")
    assert r.status_code == 200
    assert r.json()["brand"] == "UVIAS VietNam"


def test_docs_disabled_by_default(client):
    assert client.get("/docs").status_code == 404
    assert client.get("/redoc").status_code == 404
    assert client.get("/openapi.json").status_code == 404


def test_list_and_filter_products(client):
    r = client.get("/api/v1/products")
    assert r.status_code == 200
    data = r.json()
    assert data["total"] == 15

    r_cat = client.get("/api/v1/products?category=hoodie-zip")
    assert r_cat.status_code == 200
    assert r_cat.json()["total"] == 1
    assert r_cat.json()["items"][0]["slug"] == "hoodie-zip-380gsm-grey"


def test_product_detail_and_404(client):
    r = client.get("/api/v1/products/manifest-money-long-sleeve")
    assert r.status_code == 200
    item = r.json()
    assert len(item["variants"]) >= 3
    assert "M" in item["sizes"]

    r_404 = client.get("/api/v1/products/does-not-exist")
    assert r_404.status_code == 404
    assert r_404.json()["code"] == "NOT_FOUND"


def test_guest_checkout_vietqr_and_stock_deduction_and_track(client):
    detail = client.get("/api/v1/products/manifest-money-long-sleeve").json()
    variant = detail["variants"][0]
    stock_before = variant["stock"]

    payload = {
        "customer_name": "Lê Bảo Trân",
        "customer_phone": "0901234567",
        "customer_email": "baotran@example.com",
        "shipping_address": "88 Võ Văn Tần, Quận 3, TP.HCM",
        "payment_method": "vietqr",
        "items": [{"variant_id": variant["id"], "quantity": 2}],
    }
    r = client.post("/api/v1/orders", json=payload)
    assert r.status_code == 201
    order = r.json()
    assert order["shipping_fee_vnd"] == 0  # >= 500k freeship
    assert order["vietqr"] is not None
    assert order["order_code"].startswith("UVI-")

    after = client.get("/api/v1/products/manifest-money-long-sleeve").json()
    after_variant = next(v for v in after["variants"] if v["id"] == variant["id"])
    assert after_variant["stock"] == stock_before - 2

    # Tracking with matching phone succeeds
    rt = client.get(
        f"/api/v1/orders/track?order_code={order['order_code']}&phone=0901234567"
    )
    assert rt.status_code == 200
    assert rt.json()["order_code"] == order["order_code"]

    # Tracking with wrong phone returns 404
    rt_bad = client.get(
        f"/api/v1/orders/track?order_code={order['order_code']}&phone=0999999999"
    )
    assert rt_bad.status_code == 404


def test_checkout_shipping_fee_under_500k(client):
    detail = client.get("/api/v1/products/rainbow-flower-ringer-tee").json()
    variant = detail["variants"][0]
    r = client.post(
        "/api/v1/orders",
        json={
            "customer_name": "Phạm Duy",
            "customer_phone": "0933444555",
            "shipping_address": "12 Hai Bà Trưng, Hà Nội",
            "payment_method": "cod",
            "items": [{"variant_id": variant["id"], "quantity": 1}],
        },
    )
    assert r.status_code == 201
    assert r.json()["shipping_fee_vnd"] == 30_000


def test_auth_and_admin_rbac(client):
    # Unauthenticated admin blocked
    assert client.get("/api/v1/admin/stats").status_code == 401

    # Register normal customer
    reg = client.post(
        "/api/v1/auth/register",
        json={
            "email": "khach@example.com",
            "password": "password123",
            "full_name": "Khách Hàng Test",
        },
    )
    assert reg.status_code == 201
    cust_token = reg.json()["access_token"]
    assert (
        client.get(
            "/api/v1/admin/stats", headers={"Authorization": f"Bearer {cust_token}"}
        ).status_code
        == 403
    )

    # Admin login
    login = client.post(
        "/api/v1/auth/login",
        json={
            "email": "admin@uvias.vn",
            "password": "test-admin-secret-123",
        },
    )
    assert login.status_code == 200
    admin_token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {admin_token}"}

    stats = client.get("/api/v1/admin/stats", headers=headers)
    assert stats.status_code == 200
    assert stats.json()["total_products"] == 15

    # Admin update order status
    orders = client.get("/api/v1/admin/orders", headers=headers).json()
    oid = orders[0]["id"]
    upd = client.patch(
        f"/api/v1/admin/orders/{oid}/status",
        json={"order_status": "confirmed", "payment_status": "paid"},
        headers=headers,
    )
    assert upd.status_code == 200
    assert upd.json()["order_status"] == "confirmed"
    assert upd.json()["payment_status"] == "paid"
