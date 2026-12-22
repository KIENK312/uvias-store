import json
from sqlalchemy.orm import Session

from app.config import SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD
from app.models import Order, OrderItem, Product, ProductVariant, User
from app.security import hash_password

UVIAS_PRODUCTS = [
    {
        "slug": "manifest-money-long-sleeve",
        "name": "Manifest Money — Long Sleeve Tee",
        "category": "long-sleeve",
        "collection": "holiday-noel",
        "price_vnd": 339_000,
        "compare_at_price_vnd": 389_000,
        "material": "Cotton 100% chính phẩm — 250GSM",
        "fit": "Form Boxy",
        "print_tech": "In lụa cao cấp sắc nét + Tag dệt đỏ UVIAS",
        "description": "Mẫu tay dài mới nhất từ UVIAS VietNam. Form boxy rộng vừa, điểm nhấn chữ Manifest Money tối giản nổi bật trên nền trắng kem dày dặn 250GSM.",
        "image_url": "/images/manifest-money-ls.jpg",
        "badge": "NEW",
        "is_featured": True,
        "colors": [("Trắng Kem", "#F5F3EE"), ("Đen Tuyền", "#18181B")],
        "sizes": [("M", 14), ("L", 18), ("XL", 9)],
    },
    {
        "slug": "chasing-dreams-long-sleeve",
        "name": "Chasing Dreams — Long Sleeve Tee",
        "category": "long-sleeve",
        "collection": "holiday-noel",
        "price_vnd": 349_000,
        "compare_at_price_vnd": None,
        "material": "Cotton 100% chính phẩm — 250GSM",
        "fit": "Form Boxy",
        "print_tech": "In kỹ thuật số DGT thấm vải + Tag đỏ UVIAS",
        "description": "Thiết kế tay dài nằm trong đợt drop cuối năm của UVIAS VietNam. Họa tiết mộng mơ tinh tế, dễ phối cùng quần jeans ống rộng hoặc quần nỉ.",
        "image_url": "/images/raglan-flower-ls.jpg",
        "badge": "NEW",
        "is_featured": True,
        "colors": [("Trắng Ngà", "#F3F1EC"), ("Xám Nhạt", "#C8C7C2")],
        "sizes": [("M", 12), ("L", 15), ("XL", 6)],
    },
    {
        "slug": "noel-santa-holiday-tee",
        "name": "Noel Collection — Santa Red Boxy Tee",
        "category": "boxy-tee",
        "collection": "holiday-noel",
        "price_vnd": 299_000,
        "compare_at_price_vnd": 349_000,
        "material": "Cotton 100% chính phẩm — 250GSM",
        "fit": "Form Boxy",
        "print_tech": "In DGT thấm vải mềm mại",
        "description": "Sắc đỏ Giáng Sinh nổi bật từ Noel Collection UVIAS VietNam. Form boxy chuẩn unisex, cổ bo tròn giữ dáng sau nhiều lần giặt.",
        "image_url": "/images/noel-santa-tee.jpg",
        "badge": "LIMITED",
        "is_featured": True,
        "colors": [("Đỏ Noel", "#C8232C"), ("Kem", "#F4EFE6")],
        "sizes": [("M", 4), ("L", 8), ("XL", 3)],
    },
    {
        "slug": "more-love-more-money-boxy-tee",
        "name": "More Love, More Money — Boxy Tee",
        "category": "boxy-tee",
        "collection": "core",
        "price_vnd": 319_000,
        "compare_at_price_vnd": None,
        "material": "Cotton 100% chính phẩm không pha — 250GSM",
        "fit": "Form Boxy",
        "print_tech": "In nổi màu chuyển sắc + Tag dệt đỏ gấu áo",
        "description": "Bestseller biểu tượng của UVIAS VietNam. Typography 'More Love, More Money' rực rỡ trên nền đen tuyền dày dặn, cực kỳ ăn ảnh.",
        "image_url": "/images/more-love-money-tee.jpg",
        "badge": "HOT",
        "is_featured": True,
        "colors": [("Đen", "#161616"), ("Trắng", "#F7F7F5")],
        "sizes": [("M", 16), ("L", 22), ("XL", 10)],
    },
    {
        "slug": "hoodie-zip-380gsm-grey",
        "name": "Hoodie Zip UVIAS Factory — 380GSM",
        "category": "hoodie-zip",
        "collection": "core",
        "price_vnd": 519_000,
        "compare_at_price_vnd": 579_000,
        "material": "Nỉ chân cua Premium — 380GSM (100% Cotton)",
        "fit": "Form Boxy Cropped",
        "print_tech": "In ngực UVIAS VietNam + Khóa kim loại bạc + Tag cổ Factory",
        "description": "Áo khoác Hoodie Zip nỉ chân cua dày 380GSM đứng form vượt trội, khóa kéo kim loại chắc chắn, có logo bông hoa ở ngực trái và tag dệt đỏ gấu áo.",
        "image_url": "/images/hoodie-zip-grey.jpg",
        "badge": "HOT",
        "is_featured": True,
        "colors": [("Xám Melange", "#9A9D9E")],
        "sizes": [("M", 9), ("L", 5)],
    },
    {
        "slug": "uvias-wide-leg-sweatpants",
        "name": "Quần Nỉ Ống Rộng UVIAS — 380GSM",
        "category": "bottoms",
        "collection": "core",
        "price_vnd": 389_000,
        "compare_at_price_vnd": None,
        "material": "Nỉ chân cua Premium — 380GSM",
        "fit": "Wide-Leg Relaxed",
        "print_tech": "In logo UVIAS tối giản bên đùi",
        "description": "Quần nỉ ống rộng phối đồng bộ cùng Hoodie Zip 380GSM. Lưng thun dây rút gọn gàng, độ rũ đẹp, cực êm ái cho mùa lạnh và đi dạo phố.",
        "image_url": "/images/hoodie-zip-grey.jpg",
        "badge": "NEW",
        "is_featured": True,
        "colors": [("Xám Melange", "#9A9D9E"), ("Trắng Kem", "#F3F2ED")],
        "sizes": [("M", 11), ("L", 14), ("XL", 7)],
    },
    {
        "slug": "peaceful-paradise-natures-memory",
        "name": "Nature's Memory — Peaceful Paradise Tee",
        "category": "boxy-tee",
        "collection": "peaceful-paradise",
        "price_vnd": 309_000,
        "compare_at_price_vnd": None,
        "material": "Cotton 100% chính phẩm — 250GSM",
        "fit": "Form Boxy",
        "print_tech": "In DGT phong cảnh độ nét cao",
        "description": "Thuộc BST Peaceful Paradise — gam màu xám đá washed dịu mắt kèm artwork thiên nhiên hoài niệm. Mang đúng tinh thần 'Clean lines. Simple vibes.'",
        "image_url": "/images/peaceful-paradise-tee.jpg",
        "badge": None,
        "is_featured": True,
        "colors": [("Xám Đá", "#7C7E7B"), ("Trắng", "#F5F5F2")],
        "sizes": [("M", 10), ("L", 13), ("XL", 8)],
    },
    {
        "slug": "uvias-2026-sailboat-dtg-tee",
        "name": "UVIAS 2026 — Sailboat DTG Tee",
        "category": "boxy-tee",
        "collection": "peaceful-paradise",
        "price_vnd": 319_000,
        "compare_at_price_vnd": None,
        "material": "Cotton 100% chính phẩm không pha — 250GSM",
        "fit": "Form Boxy",
        "print_tech": "In kỹ thuật số (DTG) mực thấm sâu vào vải",
        "description": "Built by the sea. Hình in thuyền buồm rực rỡ ứng dụng công nghệ DTG không cộm, giữ độ thoáng mát và bền màu vượt trội.",
        "image_url": "/images/sailboat-2026-tee.jpg",
        "badge": "NEW",
        "is_featured": False,
        "colors": [("Đen", "#181818")],
        "sizes": [("M", 12), ("L", 16), ("XL", 6)],
    },
    {
        "slug": "cotton-xuoc-plain-long-sleeve",
        "name": "Cotton Xược — Boxy Plain Long Sleeve",
        "category": "long-sleeve",
        "collection": "core",
        "price_vnd": 319_000,
        "compare_at_price_vnd": None,
        "material": "Cotton xược cao cấp (Slub Cotton)",
        "fit": "Form Boxy",
        "print_tech": "Áo trơn tối giản — Túi ngực tinh tế",
        "description": "Dành cho ai mê phong cách Effortlessly stylish. Bề mặt vải cotton xược có vân tự nhiên thoáng nhẹ, dễ mặc đơn lẻ hoặc layering mùa thu đông.",
        "image_url": "/images/cotton-xuoc-ls.jpg",
        "badge": None,
        "is_featured": False,
        "colors": [("Kem Yến Mạch", "#E9E3D5"), ("Đen", "#1D1D1D")],
        "sizes": [("M", 15), ("L", 18), ("XL", 11)],
    },
    {
        "slug": "eatdy-fitdy-picnic-tee",
        "name": "Eatdy Fitdy — Smiling Flower Boxy Tee",
        "category": "boxy-tee",
        "collection": "eatdy-fitdy",
        "price_vnd": 289_000,
        "compare_at_price_vnd": 329_000,
        "material": "Cotton 100% chính phẩm — 250GSM",
        "fit": "Form Boxy",
        "print_tech": "In bông hoa cười mascot UVIAS + Hangtag đỏ",
        "description": "'You are the most beautiful flower.' Chiếc áo gắn liền với mascot hoa vàng tươi tắn từ BST dã ngoại Eatdy Fitdy của UVIAS VietNam.",
        "image_url": "/images/hero-lookbook.jpg",
        "badge": "HOT",
        "is_featured": True,
        "colors": [("Trắng Sữa", "#F6F4EF"), ("Đen", "#171717")],
        "sizes": [("M", 14), ("L", 19), ("XL", 9)],
    },
    {
        "slug": "floral-collage-boxy-tee",
        "name": "Floral Collage — Boxy Tee",
        "category": "boxy-tee",
        "collection": "eatdy-fitdy",
        "price_vnd": 299_000,
        "compare_at_price_vnd": None,
        "material": "Cotton 100% chính phẩm — 250GSM",
        "fit": "Form Boxy",
        "print_tech": "In DGT cụm hoa sắc nét",
        "description": "Cụm hoa vàng, hồng san hô và cam nổi bật trên nền áo đen tuyền. Chất vải dày không xuyên thấu, lên dáng boxy trẻ trung.",
        "image_url": "/images/floral-collage-tee.jpg",
        "badge": None,
        "is_featured": False,
        "colors": [("Đen", "#151515"), ("Trắng", "#F8F8F6")],
        "sizes": [("M", 10), ("L", 12), ("XL", 4)],
    },
    {
        "slug": "raglan-flower-long-sleeve",
        "name": "Raglan Flower — Long Sleeve Tee",
        "category": "long-sleeve",
        "collection": "eatdy-fitdy",
        "price_vnd": 329_000,
        "compare_at_price_vnd": None,
        "material": "Cotton 100% chính phẩm — 250GSM",
        "fit": "Form Boxy Raglan",
        "print_tech": "In nét đen tối giản trước ngực",
        "description": "Tay raglan phối đen - thân trắng kinh điển, kết hợp nét vẽ bông hoa cười đặc trưng của UVIAS tạo điểm nhấn thanh lịch và năng động.",
        "image_url": "/images/raglan-flower-ls.jpg",
        "badge": None,
        "is_featured": False,
        "colors": [("Trắng / Đen", "#1E1E1E")],
        "sizes": [("M", 8), ("L", 11), ("XL", 5)],
    },
    {
        "slug": "rainbow-flower-ringer-tee",
        "name": "Rainbow Flower — Ringer Tee",
        "category": "ringer-tee",
        "collection": "summer-drop",
        "price_vnd": 279_000,
        "compare_at_price_vnd": None,
        "material": "Cotton 100% mềm mịn thoáng mát",
        "fit": "Form Boxy Vừa",
        "print_tech": "Bo cổ/tay đỏ retro + In hoa gradient cầu vồng",
        "description": "Mẫu áo Ringer phong cách retro tươi tắn với viền cổ & tay đỏ thương hiệu UVIAS, cực dễ diện cùng quần jeans sáng màu hay chân váy.",
        "image_url": "/images/rainbow-ringer-tee.jpg",
        "badge": "SALE",
        "is_featured": False,
        "colors": [("Trắng / Viền Đỏ", "#D92B2B"), ("Trắng / Viền Đen", "#1F1F1F")],
        "sizes": [("M", 13), ("L", 9), ("XL", 2)],
    },
    {
        "slug": "seaside-bloom-ringer-tee",
        "name": "Seaside Bloom — Ringer Tee",
        "category": "ringer-tee",
        "collection": "summer-drop",
        "price_vnd": 279_000,
        "compare_at_price_vnd": 319_000,
        "material": "Cotton 100% chính phẩm",
        "fit": "Form Boxy Vừa",
        "print_tech": "Bo cổ/tay vàng nắng + Huy hiệu Seaside Bloom",
        "description": "Cảm hứng mùa hè vùng biển từ BST Summer Drop UVIAS. Tông trắng tinh khôi viền vàng hoa hướng dương sáng da và nổi bật ngoài nắng.",
        "image_url": "/images/rainbow-ringer-tee.jpg",
        "badge": "NEW",
        "is_featured": False,
        "colors": [("Trắng / Viền Vàng", "#EAB308")],
        "sizes": [("M", 7), ("L", 10), ("XL", 4)],
    },
    {
        "slug": "salt-and-sail-boxy-tee",
        "name": "Salt & Sail — Boxy DGT Tee",
        "category": "boxy-tee",
        "collection": "summer-drop",
        "price_vnd": 299_000,
        "compare_at_price_vnd": None,
        "material": "Cotton 100% — 250GSM",
        "fit": "Form Boxy",
        "print_tech": "Digital printing mực thấm vải",
        "description": "Một trong những mẫu graphic biển được yêu thích nhất của UVIAS VietNam. Chill Vibes, Fresh Style cho mọi chuyến đi chơi cuối tuần.",
        "image_url": "/images/sailboat-2026-tee.jpg",
        "badge": None,
        "is_featured": False,
        "colors": [("Xám Biển", "#64748B"), ("Trắng", "#F5F5F4")],
        "sizes": [("M", 9), ("L", 12), ("XL", 6)],
    },
]


def seed_database(db: Session) -> None:
    # Seed admin account
    admin = db.query(User).filter(User.email == SEED_ADMIN_EMAIL).first()
    if not admin:
        admin = User(
            email=SEED_ADMIN_EMAIL,
            password_hash=hash_password(SEED_ADMIN_PASSWORD),
            full_name="UVIAS Admin",
            phone="0909888777",
            role="admin",
        )
        db.add(admin)
        db.flush()

    # Seed products only if empty
    if db.query(Product).count() == 0:
        created_variants: list[tuple[Product, ProductVariant]] = []
        for idx, data in enumerate(UVIAS_PRODUCTS, start=1):
            product = Product(
                slug=data["slug"],
                name=data["name"],
                category=data["category"],
                collection=data["collection"],
                price_vnd=data["price_vnd"],
                compare_at_price_vnd=data["compare_at_price_vnd"],
                material=data["material"],
                fit=data["fit"],
                print_tech=data["print_tech"],
                description=data["description"],
                image_url=data["image_url"],
                gallery_json=json.dumps([data["image_url"]]),
                badge=data["badge"],
                is_featured=data["is_featured"],
                is_active=True,
            )
            db.add(product)
            db.flush()

            for c_idx, (color_name, color_hex) in enumerate(data["colors"], start=1):
                for size, base_stock in data["sizes"]:
                    sku = f"UV-{idx:02d}-C{c_idx}-{size}"
                    stock = base_stock if c_idx == 1 else max(2, base_stock - 3)
                    variant = ProductVariant(
                        product_id=product.id,
                        sku=sku,
                        color_name=color_name,
                        color_hex=color_hex,
                        size=size,
                        stock=stock,
                    )
                    db.add(variant)
                    db.flush()
                    created_variants.append((product, variant))

        # Seed 2 sample orders so Admin Dashboard has realistic data immediately
        if created_variants:
            p1, v1 = created_variants[0]
            p2, v2 = created_variants[8]
            order1 = Order(
                order_code="UVI-261221-DEMO1",
                customer_name="Nguyễn Minh Anh",
                customer_phone="0912345678",
                customer_email="minhanh@example.com",
                shipping_address="123 Nguyễn Huệ, Quận 1, TP. Hồ Chí Minh",
                note="Giao giờ hành chính giúp mình",
                payment_method="vietqr",
                payment_status="paid",
                order_status="delivered",
                subtotal_vnd=p1.price_vnd * 2,
                shipping_fee_vnd=0,
                total_vnd=p1.price_vnd * 2,
            )
            db.add(order1)
            db.flush()
            db.add(
                OrderItem(
                    order_id=order1.id,
                    product_id=p1.id,
                    variant_id=v1.id,
                    product_name=p1.name,
                    product_image=p1.image_url,
                    color_name=v1.color_name,
                    size=v1.size,
                    unit_price_vnd=p1.price_vnd,
                    quantity=2,
                    line_total_vnd=p1.price_vnd * 2,
                )
            )

            order2 = Order(
                order_code="UVI-261222-DEMO2",
                customer_name="Trần Quốc Huy",
                customer_phone="0987654321",
                customer_email="quochuy@example.com",
                shipping_address="45 Lê Lợi, Hải Châu, Đà Nẵng",
                note="Gói kỹ giúp em làm quà Noel",
                payment_method="cod",
                payment_status="unpaid",
                order_status="pending",
                subtotal_vnd=p2.price_vnd,
                shipping_fee_vnd=30_000,
                total_vnd=p2.price_vnd + 30_000,
            )
            db.add(order2)
            db.flush()
            db.add(
                OrderItem(
                    order_id=order2.id,
                    product_id=p2.id,
                    variant_id=v2.id,
                    product_name=p2.name,
                    product_image=p2.image_url,
                    color_name=v2.color_name,
                    size=v2.size,
                    unit_price_vnd=p2.price_vnd,
                    quantity=1,
                    line_total_vnd=p2.price_vnd,
                )
            )

    db.commit()
