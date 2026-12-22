import json
from typing import Dict, List, Optional

from app.repositories.base_repository import BaseRepository

_SALE_COLS = (
    "id, name, starts_at, ends_at, is_active, "
    "TIMESTAMPDIFF(SECOND, NOW(), ends_at) AS seconds_left, "
    "TIMESTAMPDIFF(SECOND, NOW(), starts_at) AS seconds_until"
)


def _first_image(raw) -> str:
    if isinstance(raw, str):
        try:
            raw = json.loads(raw)
        except ValueError:
            raw = []
    if isinstance(raw, list) and raw:
        return str(raw[0])
    return ""


def _bought_by_customer(cursor, sale_id: int, product_id: int, user_id: int) -> int:
    """Số lượng tài khoản này đã mua theo giá flash trong chương trình (đơn chưa hủy)."""
    cursor.execute(
        """
        SELECT COALESCE(SUM(oi.quantity), 0) AS n
        FROM order_items oi JOIN orders o ON o.id = oi.order_id
        WHERE oi.flash_sale_id = %s AND oi.product_id = %s AND o.status <> 'cancelled' AND o.user_id = %s
        """,
        (sale_id, product_id, user_id),
    )
    return int(cursor.fetchone()["n"] or 0)


def claim_flash_price(
    cursor,
    product_id: int,
    base_price: int,
    quantity: int,
    user_id: Optional[int] = None,
    phone: Optional[str] = None,
) -> Optional[Dict]:
    """Dùng trong giao dịch tạo đơn (dòng sản phẩm đã được khóa FOR UPDATE).

    Giá flash chỉ áp cho số lượng còn được phép: không vượt số suất còn lại của chương trình
    và không vượt giới hạn mỗi khách. Phần vượt tính giá thường (người gọi tách thành dòng riêng).
    Trả về None nếu không có suất nào áp dụng được.
    Giữ chỗ nguyên tử bằng một câu UPDATE có điều kiện, nên hai đơn cùng lúc không thể vượt hạn mức.
    """
    if user_id is None:
        return None  # giá flash chỉ dành cho khách đã đăng nhập
    cursor.execute(
        """
        SELECT fsp.id AS fsp_id, fs.id AS sale_id, fsp.sale_price, fsp.quota, fsp.sold, fsp.limit_per_customer
        FROM flash_sale_products fsp
        JOIN flash_sales fs ON fs.id = fsp.flash_sale_id
        WHERE fsp.product_id = %s AND fs.is_active = 1
          AND fs.starts_at <= NOW() AND fs.ends_at > NOW()
          AND fsp.sale_price < %s
        ORDER BY fsp.sale_price ASC
        LIMIT 1
        """,
        (product_id, base_price),
    )
    row = cursor.fetchone()
    if not row:
        return None
    allowed = min(quantity, int(row["quota"]) - int(row["sold"]))
    limit = int(row["limit_per_customer"] or 0)
    if limit and allowed > 0:
        allowed = min(allowed, max(limit - _bought_by_customer(cursor, row["sale_id"], product_id, user_id), 0))
    if allowed <= 0:
        return None
    cursor.execute(
        "UPDATE flash_sale_products SET sold = sold + %s WHERE id = %s AND sold + %s <= quota",
        (allowed, row["fsp_id"], allowed),
    )
    if cursor.rowcount != 1:
        raise ValueError("Flash sale vừa hết suất, vui lòng thử lại.")
    return {"sale_id": int(row["sale_id"]), "price": int(row["sale_price"]), "quantity": allowed}


def adjust_flash_for_order(cursor, order_id: int, sign: int) -> None:
    """Trả suất (sign=-1) khi đơn bị hủy hoặc xóa, lấy lại suất (sign=+1) khi mở lại đơn đã hủy."""
    cursor.execute(
        """
        UPDATE flash_sale_products fsp
        JOIN order_items oi ON oi.flash_sale_id = fsp.flash_sale_id AND oi.product_id = fsp.product_id
        SET fsp.sold = GREATEST(fsp.sold + %s * oi.quantity, 0)
        WHERE oi.order_id = %s
        """,
        (sign, order_id),
    )


class FlashSaleRepository(BaseRepository):
    def __init__(self):
        super().__init__("flash_sales", [])

    # ---------- đọc ----------
    def _items(self, sale_ids: List[int]) -> Dict[int, List[Dict]]:
        if not sale_ids:
            return {}
        marks = ",".join(["%s"] * len(sale_ids))
        cursor = self._conn.cursor()
        cursor.execute(
            f"""
            SELECT fsp.flash_sale_id, fsp.product_id, fsp.sale_price, fsp.quota, fsp.sold, fsp.limit_per_customer,
                   p.name, p.slug, p.price AS original_price, p.original_price AS list_price, p.stock, p.images
            FROM flash_sale_products fsp
            JOIN products p ON p.id = fsp.product_id
            WHERE fsp.flash_sale_id IN ({marks})
            ORDER BY fsp.id
            """,
            tuple(sale_ids),
        )
        grouped: Dict[int, List[Dict]] = {}
        for r in cursor.fetchall():
            quota, sold, stock = int(r["quota"]), int(r["sold"]), int(r["stock"] or 0)
            remaining = max(quota - sold, 0)
            grouped.setdefault(r["flash_sale_id"], []).append(
                {
                    "product_id": r["product_id"],
                    "name": r["name"],
                    "slug": r["slug"],
                    "image": _first_image(r["images"]),
                    "original_price": int(r["original_price"]),
                    # Giá niêm yết gạch ngang của sản phẩm (nếu có), chỉ để hiển thị
                    "list_price": int(r["list_price"]) if r["list_price"] and int(r["list_price"]) > int(r["original_price"]) else None,
                    "sale_price": int(r["sale_price"]),
                    "quota": quota,
                    "sold": sold,
                    "remaining": remaining,
                    "limit_per_customer": int(r["limit_per_customer"] or 0),
                    "stock": stock,
                    "available": remaining > 0 and stock > 0,
                }
            )
        return grouped

    def _present(self, rows: List[Dict]) -> List[Dict]:
        items = self._items([r["id"] for r in rows])
        out = []
        for r in rows:
            out.append(
                {
                    "id": r["id"],
                    "name": r["name"],
                    "starts_at": str(r["starts_at"]),
                    "ends_at": str(r["ends_at"]),
                    "is_active": int(r["is_active"]),
                    "seconds_left": int(r["seconds_left"]),
                    "seconds_until": int(r["seconds_until"]),
                    "items": items.get(r["id"], []),
                }
            )
        return out

    def get_sale(self, sale_id: int) -> Optional[Dict]:
        cursor = self._conn.cursor()
        cursor.execute(f"SELECT {_SALE_COLS} FROM flash_sales WHERE id = %s", (sale_id,))
        row = cursor.fetchone()
        return self._present([row])[0] if row else None

    def active(self, user_id: Optional[int] = None) -> Optional[Dict]:
        cursor = self._conn.cursor()
        cursor.execute(
            f"SELECT {_SALE_COLS} FROM flash_sales "
            "WHERE is_active = 1 AND starts_at <= NOW() AND ends_at > NOW() "
            "ORDER BY starts_at DESC LIMIT 1"
        )
        row = cursor.fetchone()
        if not row:
            return None
        sale = self._present([row])[0]
        # Khách đã đăng nhập: cho biết còn được mua bao nhiêu suất flash (để giỏ hàng tính đúng)
        for it in sale["items"]:
            it["my_remaining"] = None
            if user_id is not None and it["limit_per_customer"] > 0:
                cursor.execute(
                    """
                    SELECT COALESCE(SUM(oi.quantity), 0) AS n
                    FROM order_items oi JOIN orders o ON o.id = oi.order_id
                    WHERE oi.flash_sale_id = %s AND oi.product_id = %s AND o.status <> 'cancelled' AND o.user_id = %s
                    """,
                    (sale["id"], it["product_id"], user_id),
                )
                it["my_remaining"] = max(it["limit_per_customer"] - int(cursor.fetchone()["n"] or 0), 0)
        return sale

    def upcoming(self) -> Optional[Dict]:
        cursor = self._conn.cursor()
        cursor.execute(
            f"SELECT {_SALE_COLS} FROM flash_sales "
            "WHERE is_active = 1 AND starts_at > NOW() ORDER BY starts_at ASC LIMIT 1"
        )
        row = cursor.fetchone()
        if not row:
            return None
        sale = self._present([row])[0]
        return sale

    def list_all(self) -> List[Dict]:
        cursor = self._conn.cursor()
        cursor.execute(f"SELECT {_SALE_COLS} FROM flash_sales ORDER BY starts_at DESC, id DESC")
        sales = self._present(cursor.fetchall())
        self._attach_results(sales)
        return sales

    def _attach_results(self, sales: List[Dict]) -> None:
        """Gắn số lượng và doanh thu thật (đơn đã hoàn tất) cho từng sản phẩm flash."""
        ids = [s["id"] for s in sales]
        if not ids:
            return
        marks = ",".join(["%s"] * len(ids))
        cursor = self._conn.cursor()
        cursor.execute(
            f"""
            SELECT oi.flash_sale_id, oi.product_id,
                   SUM(oi.quantity) AS units, SUM(oi.subtotal) AS amount
            FROM order_items oi JOIN orders o ON o.id = oi.order_id
            WHERE o.status = 'completed' AND oi.flash_sale_id IN ({marks})
            GROUP BY oi.flash_sale_id, oi.product_id
            """,
            tuple(ids),
        )
        done = {(r["flash_sale_id"], r["product_id"]): r for r in cursor.fetchall()}
        for sale in sales:
            sale_units = sale_amount = 0
            for it in sale["items"]:
                r = done.get((sale["id"], it["product_id"]))
                it["completed_units"] = int(r["units"]) if r else 0
                it["completed_amount"] = int(r["amount"]) if r else 0
                sale_units += it["completed_units"]
                sale_amount += it["completed_amount"]
            sale["completed_units"] = sale_units
            sale["completed_amount"] = sale_amount

    def overlapping(self, starts_at: str, ends_at: str, exclude_id: Optional[int] = None) -> Optional[Dict]:
        cursor = self._conn.cursor()
        cursor.execute(
            "SELECT id, name FROM flash_sales WHERE is_active = 1 AND starts_at < %s AND ends_at > %s "
            "AND (%s IS NULL OR id <> %s) LIMIT 1",
            (ends_at, starts_at, exclude_id, exclude_id),
        )
        return cursor.fetchone()

    def product_prices(self, product_ids: List[int]) -> Dict[int, int]:
        if not product_ids:
            return {}
        marks = ",".join(["%s"] * len(product_ids))
        cursor = self._conn.cursor()
        cursor.execute(f"SELECT id, price FROM products WHERE id IN ({marks})", tuple(product_ids))
        return {int(r["id"]): int(r["price"]) for r in cursor.fetchall()}

    # ---------- ghi ----------
    def save(self, sale_id: Optional[int], data: Dict, items: List[Dict]) -> int:
        self._conn.begin()
        cursor = self._conn.cursor()
        try:
            if sale_id is None:
                cursor.execute(
                    "INSERT INTO flash_sales (name, starts_at, ends_at, is_active) VALUES (%s, %s, %s, %s)",
                    (data["name"], data["starts_at"], data["ends_at"], data["is_active"]),
                )
                sale_id = cursor.lastrowid
            else:
                cursor.execute(
                    "UPDATE flash_sales SET name = %s, starts_at = %s, ends_at = %s, is_active = %s WHERE id = %s",
                    (data["name"], data["starts_at"], data["ends_at"], data["is_active"], sale_id),
                )

            cursor.execute(
                "SELECT product_id, sold FROM flash_sale_products WHERE flash_sale_id = %s FOR UPDATE", (sale_id,)
            )
            existing = {int(r["product_id"]): int(r["sold"]) for r in cursor.fetchall()}
            wanted = {int(it["product_id"]): it for it in items}

            for pid, sold in existing.items():
                if pid not in wanted:
                    if sold > 0:
                        raise ValueError("Không thể gỡ sản phẩm đã có đơn flash sale. Hãy hạ hạn mức bằng số đã bán.")
                    cursor.execute(
                        "DELETE FROM flash_sale_products WHERE flash_sale_id = %s AND product_id = %s", (sale_id, pid)
                    )
            for pid, it in wanted.items():
                if pid in existing:
                    if int(it["quota"]) < existing[pid]:
                        raise ValueError(f"Hạn mức không được nhỏ hơn số đã bán ({existing[pid]}).")
                    cursor.execute(
                        "UPDATE flash_sale_products SET sale_price = %s, quota = %s, limit_per_customer = %s "
                        "WHERE flash_sale_id = %s AND product_id = %s",
                        (it["sale_price"], it["quota"], it["limit_per_customer"], sale_id, pid),
                    )
                else:
                    cursor.execute(
                        "INSERT INTO flash_sale_products (flash_sale_id, product_id, sale_price, quota, limit_per_customer) "
                        "VALUES (%s, %s, %s, %s, %s)",
                        (sale_id, pid, it["sale_price"], it["quota"], it["limit_per_customer"]),
                    )
            self._conn.commit()
            return int(sale_id)
        except Exception:
            self._conn.rollback()
            raise

    def delete(self, sale_id: int) -> bool:
        cursor = self._conn.cursor()
        cursor.execute("DELETE FROM flash_sales WHERE id = %s", (sale_id,))
        self._conn.commit()
        return cursor.rowcount > 0
