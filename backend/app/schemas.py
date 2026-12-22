from datetime import datetime
from typing import Literal, Optional
from pydantic import BaseModel, ConfigDict, EmailStr, Field

CategoryType = Literal[
    "boxy-tee", "long-sleeve", "hoodie-zip", "bottoms", "ringer-tee"
]
CollectionType = Literal[
    "holiday-noel", "peaceful-paradise", "eatdy-fitdy", "summer-drop", "core"
]
SizeType = Literal["M", "L", "XL"]
PaymentMethodType = Literal["cod", "vietqr"]
PaymentStatusType = Literal["unpaid", "paid"]
OrderStatusType = Literal[
    "pending", "confirmed", "shipping", "delivered", "cancelled"
]


class UserDTO(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    email: EmailStr
    full_name: str
    phone: Optional[str] = None
    role: str
    created_at: datetime


class AuthRegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6, max_length=128)
    full_name: str = Field(min_length=2, max_length=120)
    phone: Optional[str] = Field(default=None, max_length=30)


class AuthLoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserDTO


class ProductVariantDTO(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    product_id: int
    sku: str
    color_name: str
    color_hex: str
    size: str
    stock: int


class ProductVariantCreate(BaseModel):
    sku: str = Field(min_length=2, max_length=100)
    color_name: str = Field(min_length=1, max_length=80)
    color_hex: str = Field(min_length=4, max_length=16)
    size: SizeType
    stock: int = Field(ge=0, le=10000)


class ProductVariantUpdate(BaseModel):
    color_name: Optional[str] = Field(default=None, min_length=1, max_length=80)
    color_hex: Optional[str] = Field(default=None, min_length=4, max_length=16)
    size: Optional[SizeType] = None
    stock: Optional[int] = Field(default=None, ge=0, le=10000)


class ColorOptionDTO(BaseModel):
    name: str
    hex: str


class ProductDTO(BaseModel):
    id: int
    slug: str
    name: str
    category: str
    collection: str
    price_vnd: int
    compare_at_price_vnd: Optional[int] = None
    material: str
    fit: str
    print_tech: Optional[str] = None
    description: str
    image_url: str
    gallery: list[str] = Field(default_factory=list)
    badge: Optional[str] = None
    is_featured: bool
    is_active: bool
    total_stock: int
    colors: list[ColorOptionDTO]
    sizes: list[str]
    variants: list[ProductVariantDTO] = Field(default_factory=list)
    created_at: datetime
    updated_at: datetime


class ProductListResponse(BaseModel):
    items: list[ProductDTO]
    total: int
    page: int
    limit: int


class ProductCreateRequest(BaseModel):
    slug: str = Field(min_length=2, max_length=255)
    name: str = Field(min_length=2, max_length=255)
    category: CategoryType
    collection: CollectionType
    price_vnd: int = Field(ge=0, le=100_000_000)
    compare_at_price_vnd: Optional[int] = Field(default=None, ge=0, le=100_000_000)
    material: str = Field(min_length=2, max_length=255)
    fit: str = Field(default="Form Boxy", max_length=120)
    print_tech: Optional[str] = Field(default=None, max_length=255)
    description: str = Field(min_length=4)
    image_url: str = Field(min_length=1, max_length=500)
    gallery: list[str] = Field(default_factory=list)
    badge: Optional[str] = Field(default=None, max_length=40)
    is_featured: bool = False
    is_active: bool = True
    variants: list[ProductVariantCreate] = Field(default_factory=list)


class ProductUpdateRequest(BaseModel):
    name: Optional[str] = Field(default=None, min_length=2, max_length=255)
    category: Optional[CategoryType] = None
    collection: Optional[CollectionType] = None
    price_vnd: Optional[int] = Field(default=None, ge=0, le=100_000_000)
    compare_at_price_vnd: Optional[int] = Field(default=None, ge=0, le=100_000_000)
    material: Optional[str] = Field(default=None, min_length=2, max_length=255)
    fit: Optional[str] = Field(default=None, max_length=120)
    print_tech: Optional[str] = Field(default=None, max_length=255)
    description: Optional[str] = None
    image_url: Optional[str] = None
    gallery: Optional[list[str]] = None
    badge: Optional[str] = None
    is_featured: Optional[bool] = None
    is_active: Optional[bool] = None


class OrderItemCreate(BaseModel):
    variant_id: int
    quantity: int = Field(ge=1, le=50)


class OrderCreateRequest(BaseModel):
    customer_name: str = Field(min_length=2, max_length=120)
    customer_phone: str = Field(min_length=8, max_length=25)
    customer_email: Optional[EmailStr] = None
    shipping_address: str = Field(min_length=6, max_length=400)
    note: Optional[str] = Field(default=None, max_length=400)
    payment_method: PaymentMethodType
    items: list[OrderItemCreate] = Field(min_length=1)


class OrderItemDTO(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    product_id: Optional[int] = None
    variant_id: Optional[int] = None
    product_name: str
    product_image: str
    color_name: str
    size: str
    unit_price_vnd: int
    quantity: int
    line_total_vnd: int


class VietQRPayload(BaseModel):
    bank_id: str
    account_no: str
    account_name: str
    amount: int
    memo: str
    qr_payload: str


class OrderDTO(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    order_code: str
    user_id: Optional[int] = None
    customer_name: str
    customer_phone: str
    customer_email: Optional[str] = None
    shipping_address: str
    note: Optional[str] = None
    payment_method: str
    payment_status: str
    order_status: str
    subtotal_vnd: int
    shipping_fee_vnd: int
    total_vnd: int
    created_at: datetime
    updated_at: datetime
    items: list[OrderItemDTO]
    vietqr: Optional[VietQRPayload] = None


class OrderStatusUpdateRequest(BaseModel):
    order_status: Optional[OrderStatusType] = None
    payment_status: Optional[PaymentStatusType] = None


class AdminStatsDTO(BaseModel):
    total_revenue_vnd: int
    total_orders: int
    pending_orders: int
    total_products: int
    low_stock_variants: list[dict]
    recent_orders: list[OrderDTO]
