import json
import secrets
import string
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from typing import Optional
from fastapi import Depends, FastAPI, HTTPException, Query, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import asc, desc, func, or_
from sqlalchemy.orm import Session, joinedload

from app.config import (
    CORS_ORIGINS,
    ENABLE_DOCS,
    FLAT_SHIPPING_FEE_VND,
    FREE_SHIPPING_THRESHOLD_VND,
    VIETQR_ACCOUNT_NAME,
    VIETQR_ACCOUNT_NO,
    VIETQR_BANK_ID,
)
from app.database import Base, SessionLocal, engine, get_db
from app.models import Order, OrderItem, Product, ProductVariant, User
from app.schemas import (
    AdminStatsDTO,
    AuthLoginRequest,
    AuthRegisterRequest,
    AuthResponse,
    ColorOptionDTO,
    OrderCreateRequest,
    OrderDTO,
    OrderStatusUpdateRequest,
    ProductCreateRequest,
    ProductDTO,
    ProductListResponse,
    ProductUpdateRequest,
    ProductVariantDTO,
    ProductVariantUpdate,
    UserDTO,
    VietQRPayload,
)
from app.security import (
    create_access_token,
    get_current_user,
    get_optional_user,
    hash_password,
    require_admin,
    verify_password,
)
from app.seed import seed_database

CATEGORY_LABELS = {
    "boxy-tee": "Áo thun Boxy",
    "long-sleeve": "Áo tay dài",
    "hoodie-zip": "Hoodie Zip",
    "bottoms": "Quần nỉ",
    "ringer-tee": "Ringer Tee",
}

COLLECTION_LABELS = {
    "holiday-noel": "Holiday / Noel",
    "peaceful-paradise": "Peaceful Paradise",
    "eatdy-fitdy": "Eatdy Fitdy Picnic",
    "summer-drop": "Summer Drop",
    "core": "UVIAS Core",
}


def serialize_product(product: Product) -> ProductDTO:
    try:
        gallery = json.loads(product.gallery_json or "[]")
        if not isinstance(gallery, list):
            gallery = [product.image_url]
    except json.JSONDecodeError:
        gallery = [product.image_url]
    if not gallery:
        gallery = [product.image_url]

    seen_colors: dict[str, str] = {}
    seen_sizes: list[str] = []
    total_stock = 0
    for v in product.variants:
        if v.color_name not in seen_colors:
            seen_colors[v.color_name] = v.color_hex
        if v.size not in seen_sizes:
            seen_sizes.append(v.size)
        total_stock += max(0, v.stock)

    size_order = {"M": 0, "L": 1, "XL": 2}
    seen_sizes.sort(key=lambda s: size_order.get(s, 99))

    return ProductDTO(
        id=product.id,
        slug=product.slug,
        name=product.name,
        category=product.category,
        collection=product.collection,
        price_vnd=product.price_vnd,
        compare_at_price_vnd=product.compare_at_price_vnd,
        material=product.material,
        fit=product.fit,
        print_tech=product.print_tech,
        description=product.description,
        image_url=product.image_url,
        gallery=gallery,
        badge=product.badge,
        is_featured=product.is_featured,
        is_active=product.is_active,
        total_stock=total_stock,
        colors=[ColorOptionDTO(name=k, hex=v) for k, v in seen_colors.items()],
        sizes=seen_sizes,
        variants=[ProductVariantDTO.model_validate(v) for v in product.variants],
        created_at=product.created_at,
        updated_at=product.updated_at,
    )


def build_vietqr_payload(order_code: str, amount: int) -> VietQRPayload:
    memo = f"UVIAS {order_code}"
    qr_payload = (
        f"https://img.vietqr.io/image/{VIETQR_BANK_ID}-{VIETQR_ACCOUNT_NO}-compact2.png"
        f"?amount={amount}&addInfo={memo.replace(' ', '%20')}"
        f"&accountName={VIETQR_ACCOUNT_NAME.replace(' ', '%20')}"
    )
    return VietQRPayload(
        bank_id=VIETQR_BANK_ID,
        account_no=VIETQR_ACCOUNT_NO,
        account_name=VIETQR_ACCOUNT_NAME,
        amount=amount,
        memo=memo,
        qr_payload=qr_payload,
    )


def serialize_order(order: Order) -> OrderDTO:
    dto = OrderDTO.model_validate(order)
    if order.payment_method == "vietqr":
        dto.vietqr = build_vietqr_payload(order.order_code, order.total_vnd)
    return dto


def generate_order_code() -> str:
    date_part = datetime.now(timezone.utc).strftime("%y%m%d")
    rand_part = "".join(
        secrets.choice(string.ascii_uppercase + string.digits) for _ in range(4)
    )
    return f"UVI-{date_part}-{rand_part}"


def api_error(status_code: int, code: str, message: str, details: Optional[dict] = None):
    raise HTTPException(
        status_code=status_code,
        detail={"code": code, "message": message, "details": details or {}},
    )


@asynccontextmanager
async def lifespan(_app: FastAPI):
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()
    yield


app = FastAPI(
    title="UVIAS VietNam API",
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/docs" if ENABLE_DOCS else None,
    redoc_url="/redoc" if ENABLE_DOCS else None,
    openapi_url="/openapi.json" if ENABLE_DOCS else None,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(HTTPException)
async def http_exception_handler(_request: Request, exc: HTTPException):
    if isinstance(exc.detail, dict) and "code" in exc.detail:
        return JSONResponse(status_code=exc.status_code, content=exc.detail)
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "code": "HTTP_ERROR",
            "message": str(exc.detail),
            "details": {},
        },
    )


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(_request: Request, exc: RequestValidationError):
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={
            "code": "VALIDATION_ERROR",
            "message": "Dữ liệu gửi lên chưa hợp lệ.",
            "details": {"errors": exc.errors()},
        },
    )


# ---------------- Health ----------------
@app.get("/api/v1/health")
def health_check():
    return {"status": "ok", "brand": "UVIAS VietNam"}


# ---------------- Auth ----------------
@app.post(
    "/api/v1/auth/register",
    response_model=AuthResponse,
    status_code=status.HTTP_201_CREATED,
)
def register(payload: AuthRegisterRequest, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == payload.email.lower()).first()
    if existing:
        api_error(
            status.HTTP_409_CONFLICT,
            "CONFLICT",
            "Email này đã được đăng ký.",
        )
    user = User(
        email=payload.email.lower(),
        password_hash=hash_password(payload.password),
        full_name=payload.full_name.strip(),
        phone=payload.phone.strip() if payload.phone else None,
        role="customer",
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    token = create_access_token(user.id, user.role)
    return AuthResponse(access_token=token, user=UserDTO.model_validate(user))


@app.post("/api/v1/auth/login", response_model=AuthResponse)
def login(payload: AuthLoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email.lower()).first()
    if not user or not verify_password(payload.password, user.password_hash):
        api_error(
            status.HTTP_401_UNAUTHORIZED,
            "UNAUTHORIZED",
            "Email hoặc mật khẩu không chính xác.",
        )
    token = create_access_token(user.id, user.role)
    return AuthResponse(access_token=token, user=UserDTO.model_validate(user))


@app.get("/api/v1/auth/me", response_model=UserDTO)
def me(current_user: User = Depends(get_current_user)):
    return UserDTO.model_validate(current_user)


# ---------------- Catalog ----------------
@app.get("/api/v1/meta/filters")
def meta_filters(db: Session = Depends(get_db)):
    variants = (
        db.query(ProductVariant)
        .join(Product, Product.id == ProductVariant.product_id)
        .filter(Product.is_active.is_(True))
        .all()
    )
    color_map: dict[str, str] = {}
    for v in variants:
        if v.color_name not in color_map:
            color_map[v.color_name] = v.color_hex

    return {
        "categories": [
            {"slug": k, "label": v} for k, v in CATEGORY_LABELS.items()
        ],
        "collections": [
            {"slug": k, "label": v} for k, v in COLLECTION_LABELS.items()
        ],
        "sizes": ["M", "L", "XL"],
        "colors": [{"name": k, "hex": v} for k, v in color_map.items()],
        "free_shipping_threshold_vnd": FREE_SHIPPING_THRESHOLD_VND,
        "flat_shipping_fee_vnd": FLAT_SHIPPING_FEE_VND,
    }


@app.get("/api/v1/products", response_model=ProductListResponse)
def list_products(
    category: Optional[str] = None,
    collection: Optional[str] = None,
    size: Optional[str] = None,
    color: Optional[str] = None,
    q: Optional[str] = None,
    featured: Optional[bool] = None,
    min_price: Optional[int] = Query(default=None, ge=0),
    max_price: Optional[int] = Query(default=None, ge=0),
    sort: str = Query(default="newest"),
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=24, ge=1, le=100),
    db: Session = Depends(get_db),
):
    query = (
        db.query(Product)
        .options(joinedload(Product.variants))
        .filter(Product.is_active.is_(True))
    )

    if category:
        query = query.filter(Product.category == category)
    if collection:
        query = query.filter(Product.collection == collection)
    if featured is not None:
        query = query.filter(Product.is_featured.is_(featured))
    if min_price is not None:
        query = query.filter(Product.price_vnd >= min_price)
    if max_price is not None:
        query = query.filter(Product.price_vnd <= max_price)
    if q:
        term = f"%{q.strip()}%"
        query = query.filter(
            or_(
                Product.name.ilike(term),
                Product.description.ilike(term),
                Product.material.ilike(term),
                Product.collection.ilike(term),
            )
        )
    if size or color:
        sub = db.query(ProductVariant.product_id)
        if size:
            sub = sub.filter(ProductVariant.size == size.upper())
        if color:
            sub = sub.filter(ProductVariant.color_name.ilike(f"%{color.strip()}%"))
        query = query.filter(Product.id.in_(sub))

    if sort == "price_asc":
        query = query.order_by(asc(Product.price_vnd), desc(Product.id))
    elif sort == "price_desc":
        query = query.order_by(desc(Product.price_vnd), desc(Product.id))
    else:
        query = query.order_by(desc(Product.is_featured), desc(Product.id))

    all_matching = query.all()
    total = len(all_matching)
    start = (page - 1) * limit
    page_items = all_matching[start : start + limit]

    return ProductListResponse(
        items=[serialize_product(p) for p in page_items],
        total=total,
        page=page,
        limit=limit,
    )


@app.get("/api/v1/products/{slug}", response_model=ProductDTO)
def get_product(slug: str, db: Session = Depends(get_db)):
    product = (
        db.query(Product)
        .options(joinedload(Product.variants))
        .filter(Product.slug == slug, Product.is_active.is_(True))
        .first()
    )
    if not product:
        api_error(status.HTTP_404_NOT_FOUND, "NOT_FOUND", "Không tìm thấy sản phẩm.")
    return serialize_product(product)


# ---------------- Orders ----------------
@app.post(
    "/api/v1/orders",
    response_model=OrderDTO,
    status_code=status.HTTP_201_CREATED,
)
def create_order(
    payload: OrderCreateRequest,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_user),
):
    merged_qty: dict[int, int] = {}
    for item in payload.items:
        merged_qty[item.variant_id] = merged_qty.get(item.variant_id, 0) + item.quantity

    subtotal = 0
    order_items_data: list[dict] = []

    try:
        for variant_id, qty in merged_qty.items():
            variant = (
                db.query(ProductVariant)
                .options(joinedload(ProductVariant.product))
                .filter(ProductVariant.id == variant_id)
                .first()
            )
            if not variant or not variant.product or not variant.product.is_active:
                api_error(
                    status.HTTP_404_NOT_FOUND,
                    "NOT_FOUND",
                    f"Không tìm thấy biến thể sản phẩm #{variant_id}.",
                )
            if variant.stock < qty:
                api_error(
                    status.HTTP_409_CONFLICT,
                    "OUT_OF_STOCK",
                    f"Sản phẩm '{variant.product.name}' ({variant.color_name} / {variant.size}) chỉ còn {variant.stock} sản phẩm.",
                    details={"variant_id": variant_id, "available": variant.stock},
                )
            variant.stock -= qty
            line_total = variant.product.price_vnd * qty
            subtotal += line_total
            order_items_data.append(
                {
                    "product_id": variant.product.id,
                    "variant_id": variant.id,
                    "product_name": variant.product.name,
                    "product_image": variant.product.image_url,
                    "color_name": variant.color_name,
                    "size": variant.size,
                    "unit_price_vnd": variant.product.price_vnd,
                    "quantity": qty,
                    "line_total_vnd": line_total,
                }
            )

        shipping_fee = 0 if subtotal >= FREE_SHIPPING_THRESHOLD_VND else FLAT_SHIPPING_FEE_VND
        total = subtotal + shipping_fee

        order = Order(
            order_code=generate_order_code(),
            user_id=current_user.id if current_user else None,
            customer_name=payload.customer_name.strip(),
            customer_phone=payload.customer_phone.strip(),
            customer_email=str(payload.customer_email) if payload.customer_email else None,
            shipping_address=payload.shipping_address.strip(),
            note=payload.note.strip() if payload.note else None,
            payment_method=payload.payment_method,
            payment_status="unpaid",
            order_status="pending",
            subtotal_vnd=subtotal,
            shipping_fee_vnd=shipping_fee,
            total_vnd=total,
        )
        db.add(order)
        db.flush()

        for oi in order_items_data:
            db.add(OrderItem(order_id=order.id, **oi))

        db.commit()
        db.refresh(order)
    except HTTPException:
        db.rollback()
        raise
    except Exception as exc:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail={
                "code": "INTERNAL_ERROR",
                "message": "Không thể tạo đơn hàng lúc này.",
                "details": {},
            },
        ) from exc

    full_order = (
        db.query(Order)
        .options(joinedload(Order.items))
        .filter(Order.id == order.id)
        .first()
    )
    return serialize_order(full_order)


@app.get("/api/v1/orders/track", response_model=OrderDTO)
def track_order(
    order_code: str = Query(..., min_length=3),
    phone: str = Query(..., min_length=6),
    db: Session = Depends(get_db),
):
    normalized_code = order_code.strip().upper()
    normalized_phone = "".join(ch for ch in phone if ch.isdigit())

    order = (
        db.query(Order)
        .options(joinedload(Order.items))
        .filter(func.upper(Order.order_code) == normalized_code)
        .first()
    )
    if not order:
        api_error(
            status.HTTP_404_NOT_FOUND,
            "NOT_FOUND",
            "Không tìm thấy đơn hàng khớp mã đơn và số điện thoại.",
        )

    order_phone = "".join(ch for ch in order.customer_phone if ch.isdigit())
    if order_phone != normalized_phone:
        api_error(
            status.HTTP_404_NOT_FOUND,
            "NOT_FOUND",
            "Không tìm thấy đơn hàng khớp mã đơn và số điện thoại.",
        )

    return serialize_order(order)


@app.get("/api/v1/orders/my", response_model=list[OrderDTO])
def my_orders(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    orders = (
        db.query(Order)
        .options(joinedload(Order.items))
        .filter(Order.user_id == current_user.id)
        .order_by(desc(Order.created_at))
        .all()
    )
    return [serialize_order(o) for o in orders]


# ---------------- Admin ----------------
@app.get("/api/v1/admin/stats", response_model=AdminStatsDTO)
def admin_stats(
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    orders = (
        db.query(Order)
        .options(joinedload(Order.items))
        .order_by(desc(Order.created_at))
        .all()
    )
    valid_orders = [o for o in orders if o.order_status != "cancelled"]
    total_revenue = sum(o.total_vnd for o in valid_orders)
    pending_orders = sum(1 for o in orders if o.order_status == "pending")
    total_products = db.query(Product).filter(Product.is_active.is_(True)).count()

    low_variants = (
        db.query(ProductVariant)
        .join(Product, Product.id == ProductVariant.product_id)
        .filter(Product.is_active.is_(True), ProductVariant.stock <= 5)
        .order_by(asc(ProductVariant.stock))
        .limit(12)
        .all()
    )
    low_stock_list = [
        {
            "variant_id": v.id,
            "sku": v.sku,
            "product_name": v.product.name,
            "color_name": v.color_name,
            "size": v.size,
            "stock": v.stock,
        }
        for v in low_variants
    ]

    return AdminStatsDTO(
        total_revenue_vnd=total_revenue,
        total_orders=len(orders),
        pending_orders=pending_orders,
        total_products=total_products,
        low_stock_variants=low_stock_list,
        recent_orders=[serialize_order(o) for o in orders[:6]],
    )


@app.get("/api/v1/admin/products", response_model=list[ProductDTO])
def admin_list_products(
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    products = (
        db.query(Product)
        .options(joinedload(Product.variants))
        .order_by(desc(Product.id))
        .all()
    )
    return [serialize_product(p) for p in products]


@app.post(
    "/api/v1/admin/products",
    response_model=ProductDTO,
    status_code=status.HTTP_201_CREATED,
)
def admin_create_product(
    payload: ProductCreateRequest,
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    if db.query(Product).filter(Product.slug == payload.slug).first():
        api_error(status.HTTP_409_CONFLICT, "CONFLICT", "Slug sản phẩm đã tồn tại.")

    product = Product(
        slug=payload.slug.strip(),
        name=payload.name.strip(),
        category=payload.category,
        collection=payload.collection,
        price_vnd=payload.price_vnd,
        compare_at_price_vnd=payload.compare_at_price_vnd,
        material=payload.material.strip(),
        fit=payload.fit.strip(),
        print_tech=payload.print_tech.strip() if payload.print_tech else None,
        description=payload.description.strip(),
        image_url=payload.image_url.strip(),
        gallery_json=json.dumps(payload.gallery or [payload.image_url.strip()]),
        badge=payload.badge,
        is_featured=payload.is_featured,
        is_active=payload.is_active,
    )
    db.add(product)
    db.flush()

    for v in payload.variants:
        if db.query(ProductVariant).filter(ProductVariant.sku == v.sku).first():
            db.rollback()
            api_error(
                status.HTTP_409_CONFLICT,
                "CONFLICT",
                f"SKU '{v.sku}' đã tồn tại.",
            )
        db.add(
            ProductVariant(
                product_id=product.id,
                sku=v.sku.strip(),
                color_name=v.color_name.strip(),
                color_hex=v.color_hex.strip(),
                size=v.size,
                stock=v.stock,
            )
        )

    db.commit()
    created = (
        db.query(Product)
        .options(joinedload(Product.variants))
        .filter(Product.id == product.id)
        .first()
    )
    return serialize_product(created)


@app.put("/api/v1/admin/products/{product_id}", response_model=ProductDTO)
def admin_update_product(
    product_id: int,
    payload: ProductUpdateRequest,
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    product = (
        db.query(Product)
        .options(joinedload(Product.variants))
        .filter(Product.id == product_id)
        .first()
    )
    if not product:
        api_error(status.HTTP_404_NOT_FOUND, "NOT_FOUND", "Không tìm thấy sản phẩm.")

    data = payload.model_dump(exclude_unset=True)
    if "gallery" in data and data["gallery"] is not None:
        product.gallery_json = json.dumps(data.pop("gallery"))
    for key, val in data.items():
        setattr(product, key, val)

    db.commit()
    db.refresh(product)
    return serialize_product(product)


@app.delete("/api/v1/admin/products/{product_id}")
def admin_delete_product(
    product_id: int,
    hard: bool = Query(default=False),
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        api_error(status.HTTP_404_NOT_FOUND, "NOT_FOUND", "Không tìm thấy sản phẩm.")

    if hard:
        db.delete(product)
    else:
        product.is_active = False
    db.commit()
    return {"status": "deleted", "product_id": product_id, "hard": hard}


@app.patch("/api/v1/admin/variants/{variant_id}", response_model=ProductVariantDTO)
def admin_update_variant(
    variant_id: int,
    payload: ProductVariantUpdate,
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    variant = db.query(ProductVariant).filter(ProductVariant.id == variant_id).first()
    if not variant:
        api_error(status.HTTP_404_NOT_FOUND, "NOT_FOUND", "Không tìm thấy biến thể.")
    for key, val in payload.model_dump(exclude_unset=True).items():
        setattr(variant, key, val)
    db.commit()
    db.refresh(variant)
    return ProductVariantDTO.model_validate(variant)


@app.get("/api/v1/admin/orders", response_model=list[OrderDTO])
def admin_list_orders(
    status_filter: Optional[str] = Query(default=None, alias="status"),
    q: Optional[str] = None,
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    query = db.query(Order).options(joinedload(Order.items))
    if status_filter:
        query = query.filter(Order.order_status == status_filter)
    if q:
        term = f"%{q.strip()}%"
        query = query.filter(
            or_(
                Order.order_code.ilike(term),
                Order.customer_name.ilike(term),
                Order.customer_phone.ilike(term),
            )
        )
    orders = query.order_by(desc(Order.created_at)).all()
    return [serialize_order(o) for o in orders]


@app.patch("/api/v1/admin/orders/{order_id}/status", response_model=OrderDTO)
def admin_update_order_status(
    order_id: int,
    payload: OrderStatusUpdateRequest,
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    order = (
        db.query(Order)
        .options(joinedload(Order.items))
        .filter(Order.id == order_id)
        .first()
    )
    if not order:
        api_error(status.HTTP_404_NOT_FOUND, "NOT_FOUND", "Không tìm thấy đơn hàng.")
    if payload.order_status is not None:
        order.order_status = payload.order_status
    if payload.payment_status is not None:
        order.payment_status = payload.payment_status
    db.commit()
    db.refresh(order)
    return serialize_order(order)
