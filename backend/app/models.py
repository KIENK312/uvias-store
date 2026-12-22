from datetime import datetime, timezone
from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
)
from sqlalchemy.orm import relationship

from app.database import Base


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    email = Column(String(255), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    full_name = Column(String(255), nullable=False)
    phone = Column(String(50), nullable=True)
    role = Column(String(20), nullable=False, default="customer")
    created_at = Column(DateTime(timezone=True), nullable=False, default=utcnow)

    orders = relationship("Order", back_populates="user")


class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    slug = Column(String(255), unique=True, nullable=False, index=True)
    name = Column(String(255), nullable=False)
    category = Column(String(64), nullable=False, index=True)
    collection = Column(String(64), nullable=False, index=True)
    price_vnd = Column(Integer, nullable=False)
    compare_at_price_vnd = Column(Integer, nullable=True)
    material = Column(String(255), nullable=False)
    fit = Column(String(120), nullable=False, default="Form Boxy")
    print_tech = Column(String(255), nullable=True)
    description = Column(Text, nullable=False)
    image_url = Column(String(500), nullable=False)
    gallery_json = Column(Text, nullable=False, default="[]")
    badge = Column(String(40), nullable=True)
    is_featured = Column(Boolean, nullable=False, default=False)
    is_active = Column(Boolean, nullable=False, default=True)
    created_at = Column(DateTime(timezone=True), nullable=False, default=utcnow)
    updated_at = Column(
        DateTime(timezone=True), nullable=False, default=utcnow, onupdate=utcnow
    )

    variants = relationship(
        "ProductVariant",
        back_populates="product",
        cascade="all, delete-orphan",
        order_by="ProductVariant.id",
    )


class ProductVariant(Base):
    __tablename__ = "product_variants"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    product_id = Column(
        Integer, ForeignKey("products.id", ondelete="CASCADE"), nullable=False, index=True
    )
    sku = Column(String(100), unique=True, nullable=False, index=True)
    color_name = Column(String(80), nullable=False)
    color_hex = Column(String(16), nullable=False)
    size = Column(String(16), nullable=False)
    stock = Column(Integer, nullable=False, default=0)

    product = relationship("Product", back_populates="variants")


class Order(Base):
    __tablename__ = "orders"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    order_code = Column(String(40), unique=True, nullable=False, index=True)
    user_id = Column(
        Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True, index=True
    )
    customer_name = Column(String(255), nullable=False)
    customer_phone = Column(String(50), nullable=False, index=True)
    customer_email = Column(String(255), nullable=True)
    shipping_address = Column(Text, nullable=False)
    note = Column(Text, nullable=True)
    payment_method = Column(String(20), nullable=False)  # cod | vietqr
    payment_status = Column(String(20), nullable=False, default="unpaid")  # unpaid | paid
    order_status = Column(
        String(20), nullable=False, default="pending"
    )  # pending | confirmed | shipping | delivered | cancelled
    subtotal_vnd = Column(Integer, nullable=False)
    shipping_fee_vnd = Column(Integer, nullable=False)
    total_vnd = Column(Integer, nullable=False)
    created_at = Column(DateTime(timezone=True), nullable=False, default=utcnow)
    updated_at = Column(
        DateTime(timezone=True), nullable=False, default=utcnow, onupdate=utcnow
    )

    user = relationship("User", back_populates="orders")
    items = relationship(
        "OrderItem", back_populates="order", cascade="all, delete-orphan"
    )


class OrderItem(Base):
    __tablename__ = "order_items"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    order_id = Column(
        Integer, ForeignKey("orders.id", ondelete="CASCADE"), nullable=False, index=True
    )
    product_id = Column(
        Integer, ForeignKey("products.id", ondelete="SET NULL"), nullable=True
    )
    variant_id = Column(
        Integer, ForeignKey("product_variants.id", ondelete="SET NULL"), nullable=True
    )
    product_name = Column(String(255), nullable=False)
    product_image = Column(String(500), nullable=False)
    color_name = Column(String(80), nullable=False)
    size = Column(String(16), nullable=False)
    unit_price_vnd = Column(Integer, nullable=False)
    quantity = Column(Integer, nullable=False)
    line_total_vnd = Column(Integer, nullable=False)

    order = relationship("Order", back_populates="items")
