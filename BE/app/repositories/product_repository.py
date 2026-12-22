import json

from app.repositories.base_repository import BaseRepository
from app.repositories.inventory_repository import record_movement


class ProductRepository(BaseRepository):
    def __init__(self):
        super().__init__(
            "products",
            [
                "category_id",
                "brand_id",
                "name",
                "slug",
                "short_description",
                "description",
                "ingredients",
                "usage",
                "origin",
                "skin_type",
                "volume",
                "price",
                "original_price",
                "stock",
                "rating",
                "review_count",
                "discount_percent",
                "images",
                "is_featured",
                "is_best_seller",
                "is_new",
            ],
        )

    def _encode_data(self, data: dict) -> dict:
        encoded = data.copy()
        images = encoded.get("images")
        if isinstance(images, list):
            encoded["images"] = json.dumps(images)
        return encoded

    def _decode_entity(self, entity: dict) -> dict:
        decoded = entity.copy()
        images = decoded.get("images")
        if isinstance(images, str):
            try:
                decoded["images"] = json.loads(images)
            except json.JSONDecodeError:
                decoded["images"] = []
        return decoded

    def add(self, data: dict) -> dict:
        created = super().add(self._encode_data(data))
        initial = int(created.get("stock") or 0)
        if initial > 0:
            record_movement(self._conn.cursor(), created["id"], initial, "initial", "Nhập ban đầu khi tạo sản phẩm")
        return self._decode_entity(created)

    def update(self, entity_id: int, data: dict) -> dict:
        old_stock = None
        if data and data.get("stock") is not None:
            current = super().get(entity_id)
            old_stock = int(current.get("stock") or 0) if current else None
        updated = super().update(entity_id, self._encode_data(data))
        if old_stock is not None and updated:
            diff = int(updated.get("stock") or 0) - old_stock
            if diff:
                record_movement(
                    self._conn.cursor(), entity_id, diff, "adjust", "Sửa tồn trực tiếp ở trang quản lý sản phẩm hoặc nhập CSV"
                )
        return self._decode_entity(updated)

    def get(self, entity_id: int) -> dict:
        entity = super().get(entity_id)
        return self._decode_entity(entity) if entity else None

    def list(self, offset: int = 0, limit: int = None) -> list:
        return [self._decode_entity(entity) for entity in super().list(offset=offset, limit=limit)]

    def list_by_flag(self, flag: str, limit: int = 10) -> list:
        cursor = self._conn.cursor()
        cursor.execute(
            f"SELECT * FROM {self.table} WHERE {flag} = 1 ORDER BY created_at DESC LIMIT %s",
            (limit,),
        )
        rows = cursor.fetchall()
        return [self._decode_entity(dict(row)) for row in rows]

    def list_newest(self, limit: int = 10) -> list:
        cursor = self._conn.cursor()
        cursor.execute(
            f"SELECT * FROM {self.table} ORDER BY created_at DESC LIMIT %s",
            (limit,),
        )
        rows = cursor.fetchall()
        return [self._decode_entity(dict(row)) for row in rows]

    @staticmethod
    def build_chat_search(keywords: list, skin_groups: list, max_price: int = None, limit: int = 4):
        """Tạo câu SQL tìm sản phẩm cho trợ lý AI. Trả về (sql, params).

        Mỗi từ khóa khớp tên sản phẩm, thương hiệu, danh mục hoặc mô tả ngắn thì +1 điểm;
        mỗi nhóm loại da (cột skin_type, hoặc cụm như "da dầu" trong tên/mô tả) khớp thì +2 điểm. Chỉ lấy sản phẩm còn hàng.
        """
        score_parts = []
        score_params: list = []
        for keyword in keywords:
            like = f"%{keyword}%"
            score_parts.append(
                "CASE WHEN (p.name LIKE %s OR b.name LIKE %s OR c.name LIKE %s "
                "OR p.short_description LIKE %s) THEN 1 ELSE 0 END"
            )
            score_params.extend([like] * 4)
        for group in skin_groups:
            phrase, variants = group[0], group[1:]
            conditions = ["p.skin_type LIKE %s"] * len(variants) + ["p.name LIKE %s", "p.short_description LIKE %s"]
            score_parts.append(f"CASE WHEN ({' OR '.join(conditions)}) THEN 2 ELSE 0 END")
            score_params.extend(f"%{variant}%" for variant in variants)
            score_params.extend([f"%{phrase}%"] * 2)

        score_sql = " + ".join(score_parts) if score_parts else "0"
        wheres = ["p.stock > 0"]
        where_params: list = []
        if max_price is not None:
            wheres.append("p.price <= %s")
            where_params.append(max_price)
        if score_parts:
            wheres.append(f"({score_sql}) > 0")
            where_params.extend(score_params)
        else:
            wheres.append("p.is_best_seller = 1")

        sql = (
            "SELECT p.id, p.name, p.slug, p.price, p.original_price, p.skin_type, p.volume, "
            "p.short_description, p.ingredients, p.`usage`, p.stock, p.images, "
            f"({score_sql}) AS score "
            "FROM products p "
            "LEFT JOIN brands b ON p.brand_id = b.id "
            "LEFT JOIN categories c ON p.category_id = c.id "
            "WHERE " + " AND ".join(wheres) + " "
            "ORDER BY score DESC, p.is_best_seller DESC, p.rating DESC, p.review_count DESC, p.created_at DESC, p.id DESC "
            "LIMIT %s"
        )
        params = score_params + where_params + [limit]
        return sql, params

    def search_for_chat(self, keywords: list, skin_groups: list, max_price: int = None, limit: int = 4) -> list:
        sql, params = self.build_chat_search(keywords, skin_groups, max_price, limit)
        cursor = self._conn.cursor()
        cursor.execute(sql, tuple(params))
        return [self._decode_entity(dict(row)) for row in cursor.fetchall()]

    def get_by_slug(self, slug: str) -> dict:
        cursor = self._conn.cursor()
        cursor.execute(
            f"SELECT * FROM {self.table} WHERE slug = %s LIMIT 1",
            (slug,),
        )
        row = cursor.fetchone()
        return self._decode_entity(dict(row)) if row else None

    def search_admin_products(self, q: str = None, category_id: int = None, brand_id: int = None, offset: int = 0, limit: int = None) -> list:
        cursor = self._conn.cursor()
        base = f"SELECT * FROM {self.table}"
        wheres = []
        params: list = []

        if q and q.strip():
            wheres.append("(name LIKE %s OR slug LIKE %s)")
            pattern = f"%{q.strip()}%"
            params.extend([pattern, pattern])

        if category_id is not None:
            wheres.append("category_id = %s")
            params.append(category_id)

        if brand_id is not None:
            wheres.append("brand_id = %s")
            params.append(brand_id)

        query = base
        if wheres:
            query += " WHERE " + " AND ".join(wheres)

        query += " ORDER BY created_at DESC"
        if limit is not None:
            query += " LIMIT %s"
            params.append(limit)
            if offset:
                query += " OFFSET %s"
                params.append(offset)
        elif offset:
            query += " LIMIT 18446744073709551615 OFFSET %s"
            params.append(offset)

        cursor.execute(query, tuple(params))
        rows = cursor.fetchall()
        return [self._decode_entity(dict(row)) for row in rows]

    def count_search_admin_products(self, q: str = None, category_id: int = None, brand_id: int = None) -> int:
        cursor = self._conn.cursor()
        base = f"SELECT COUNT(*) AS total FROM {self.table}"
        wheres = []
        params: list = []

        if q and q.strip():
            wheres.append("(name LIKE %s OR slug LIKE %s)")
            pattern = f"%{q.strip()}%"
            params.extend([pattern, pattern])

        if category_id is not None:
            wheres.append("category_id = %s")
            params.append(category_id)

        if brand_id is not None:
            wheres.append("brand_id = %s")
            params.append(brand_id)

        query = base
        if wheres:
            query += " WHERE " + " AND ".join(wheres)

        cursor.execute(query, tuple(params))
        row = cursor.fetchone()
        return int(row["total"]) if row else 0

    def filter_products(
        self,
        slug: str = None,
        min_price: int = None,
        max_price: int = None,
        brands: list = None,
        q: str = None,
        offset: int = 0,
        limit: int = None,
    ) -> list:
        cursor = self._conn.cursor()
        base = f"SELECT p.* FROM {self.table} p"
        joins = []
        wheres = []
        params: list = []

        if slug:
            joins.append("JOIN categories c ON p.category_id = c.id")
            wheres.append("c.slug = %s")
            params.append(slug)

        if q and q.strip():
            wheres.append("(p.name LIKE %s OR p.slug LIKE %s)")
            pattern = f"%{q.strip()}%"
            params.extend([pattern, pattern])

        if min_price is not None:
            wheres.append("p.price >= %s")
            params.append(min_price)

        if max_price is not None:
            wheres.append("p.price <= %s")
            params.append(max_price)

        if brands:
            placeholders = ",".join(["%s" for _ in brands])
            wheres.append(f"p.brand_id IN ({placeholders})")
            params.extend(brands)

        query = " ".join([base] + joins)
        if wheres:
            query += " WHERE " + " AND ".join(wheres)

        query += " ORDER BY p.created_at DESC"
        if limit is not None:
            query += " LIMIT %s"
            params.append(limit)
            if offset:
                query += " OFFSET %s"
                params.append(offset)
        elif offset:
            query += " LIMIT 18446744073709551615 OFFSET %s"
            params.append(offset)

        cursor.execute(query, tuple(params))
        rows = cursor.fetchall()
        return [self._decode_entity(dict(row)) for row in rows]

    def count_filtered(
        self,
        slug: str = None,
        min_price: int = None,
        max_price: int = None,
        brands: list = None,
        q: str = None,
    ) -> int:
        cursor = self._conn.cursor()
        base = f"SELECT COUNT(*) AS total FROM {self.table} p"
        joins = []
        wheres = []
        params: list = []

        if slug:
            joins.append("JOIN categories c ON p.category_id = c.id")
            wheres.append("c.slug = %s")
            params.append(slug)

        if q and q.strip():
            wheres.append("(p.name LIKE %s OR p.slug LIKE %s)")
            pattern = f"%{q.strip()}%"
            params.extend([pattern, pattern])

        if min_price is not None:
            wheres.append("p.price >= %s")
            params.append(min_price)

        if max_price is not None:
            wheres.append("p.price <= %s")
            params.append(max_price)

        if brands:
            placeholders = ",".join(["%s" for _ in brands])
            wheres.append(f"p.brand_id IN ({placeholders})")
            params.extend(brands)

        query = " ".join([base] + joins)
        if wheres:
            query += " WHERE " + " AND ".join(wheres)

        cursor.execute(query, tuple(params))
        row = cursor.fetchone()
        return int(row["total"]) if row else 0
