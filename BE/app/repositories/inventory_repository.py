from typing import Dict, List, Optional

from app.repositories.base_repository import BaseRepository

KIND_LABELS = {
    "initial": "Nhập ban đầu",
    "receive": "Nhập hàng",
    "adjust": "Điều chỉnh",
    "sale": "Bán hàng",
    "cancel_return": "Hoàn kho (hủy đơn)",
    "reopen": "Mở lại đơn",
}


def record_movement(
    cursor,
    product_id: int,
    change: int,
    kind: str,
    reason: Optional[str] = None,
    order_id: Optional[int] = None,
    created_by: Optional[str] = None,
) -> None:
    """Ghi một dòng lịch sử kho. Gọi SAU khi đã cập nhật products.stock để stock_after là số thật."""
    if change == 0:
        return
    cursor.execute("SELECT stock FROM products WHERE id = %s", (product_id,))
    row = cursor.fetchone()
    stock_after = int(row["stock"] or 0) if row else 0
    cursor.execute(
        """
        INSERT INTO inventory_movements (product_id, kind, quantity_change, stock_after, reason, order_id, created_by)
        VALUES (%s, %s, %s, %s, %s, %s, %s)
        """,
        (product_id, kind, change, stock_after, (reason or "")[:255] or None, order_id, created_by),
    )


def sync_stock_for_order(cursor, order_id: int, old_status: str, new_status: str) -> None:
    """Hủy đơn thì hoàn kho, mở lại đơn đã hủy thì trừ kho lại. Ném ValueError nếu không đủ hàng để mở lại."""
    cancelling = new_status == "cancelled" and old_status != "cancelled"
    reopening = old_status == "cancelled" and new_status != "cancelled"
    if not (cancelling or reopening):
        return
    cursor.execute(
        "SELECT product_id, SUM(quantity) AS qty FROM order_items WHERE order_id = %s GROUP BY product_id ORDER BY product_id",
        (order_id,),
    )
    items = list(cursor.fetchall())
    if reopening:
        # Kiểm tra đủ hàng cho mọi sản phẩm trước khi trừ, để không bị trừ dở dang
        for item in items:
            cursor.execute("SELECT stock FROM products WHERE id = %s", (int(item["product_id"]),))
            row = cursor.fetchone()
            if not row or int(row["stock"] or 0) < int(item["qty"]):
                raise ValueError("Không đủ tồn kho để mở lại đơn hàng này.")
    for item in items:
        product_id, qty = int(item["product_id"]), int(item["qty"])
        if cancelling:
            cursor.execute("UPDATE products SET stock = stock + %s WHERE id = %s", (qty, product_id))
            record_movement(cursor, product_id, qty, "cancel_return", f"Hoàn kho do hủy hoặc xóa đơn #{order_id}", order_id)
        else:
            cursor.execute(
                "UPDATE products SET stock = stock - %s WHERE id = %s AND stock >= %s", (qty, product_id, qty)
            )
            if cursor.rowcount != 1:
                raise ValueError("Không đủ tồn kho để mở lại đơn hàng này.")
            record_movement(cursor, product_id, -qty, "reopen", f"Trừ kho do mở lại đơn #{order_id}", order_id)


_ITEM_SELECT = """
    SELECT p.id, p.name, p.slug, p.images, p.stock, p.price, p.low_stock_threshold,
           c.name AS category_name,
           (SELECT COALESCE(-SUM(m.quantity_change), 0) FROM inventory_movements m
             WHERE m.product_id = p.id AND m.kind IN ('sale', 'cancel_return', 'reopen') AND m.created_at >= NOW() - INTERVAL 30 DAY) AS sold_30d,
           (SELECT MAX(m.created_at) FROM inventory_movements m WHERE m.product_id = p.id) AS last_movement_at
    FROM products p
    LEFT JOIN categories c ON c.id = p.category_id
"""


def _status(stock: int, threshold: int) -> str:
    if stock <= 0:
        return "out"
    if stock <= threshold:
        return "low"
    return "ok"


class InventoryRepository(BaseRepository):
    def __init__(self):
        super().__init__("inventory_movements", [])

    def summary(self) -> Dict:
        cursor = self._conn.cursor()
        cursor.execute(
            """
            SELECT COUNT(*) AS total_products,
                   COALESCE(SUM(stock <= 0), 0) AS out_of_stock,
                   COALESCE(SUM(stock > 0 AND stock <= low_stock_threshold), 0) AS low_stock,
                   COALESCE(SUM(GREATEST(stock, 0)), 0) AS total_units,
                   COALESCE(SUM(GREATEST(stock, 0) * price), 0) AS stock_value
            FROM products
            """
        )
        row = cursor.fetchone() or {}
        return {k: int(row.get(k) or 0) for k in ("total_products", "out_of_stock", "low_stock", "total_units", "stock_value")}

    def list_items(self, q: Optional[str], status: str, offset: int, limit: int) -> Dict:
        wheres, params = [], []
        if q and q.strip():
            wheres.append("(p.name LIKE %s OR p.slug LIKE %s OR CAST(p.id AS CHAR) = %s)")
            like = f"%{q.strip()}%"
            params.extend([like, like, q.strip()])
        if status == "out":
            wheres.append("p.stock <= 0")
        elif status == "low":
            wheres.append("p.stock > 0 AND p.stock <= p.low_stock_threshold")
        elif status == "attention":
            wheres.append("p.stock <= p.low_stock_threshold")
        where_sql = f" WHERE {' AND '.join(wheres)}" if wheres else ""
        cursor = self._conn.cursor()
        cursor.execute(f"SELECT COUNT(*) AS n FROM products p{where_sql}", tuple(params))
        total = int(cursor.fetchone()["n"])
        cursor.execute(
            f"{_ITEM_SELECT}{where_sql} ORDER BY (p.stock <= 0) DESC, (p.stock <= p.low_stock_threshold) DESC, p.stock ASC, p.name ASC LIMIT %s OFFSET %s",
            tuple(params) + (limit, offset),
        )
        items = []
        for r in cursor.fetchall():
            stock, threshold = int(r["stock"] or 0), int(r["low_stock_threshold"] or 0)
            sold = int(r["sold_30d"] or 0)
            items.append(
                {
                    "id": r["id"],
                    "name": r["name"],
                    "slug": r["slug"],
                    "image": _first_image(r["images"]),
                    "category": r["category_name"],
                    "stock": stock,
                    "price": int(r["price"] or 0),
                    "low_stock_threshold": threshold,
                    "status": _status(stock, threshold),
                    "sold_30d": sold,
                    # Ước tính số ngày còn bán được theo tốc độ bán 30 ngày gần nhất (không có dữ liệu bán thì để trống)
                    "days_left": int(stock / (sold / 30)) if sold > 0 and stock > 0 else None,
                    "last_movement_at": r["last_movement_at"],
                }
            )
        return {"items": items, "total": total}

    def list_movements(self, product_id: Optional[int], kind: Optional[str], offset: int, limit: int) -> Dict:
        wheres, params = [], []
        if product_id:
            wheres.append("m.product_id = %s")
            params.append(product_id)
        if kind:
            wheres.append("m.kind = %s")
            params.append(kind)
        where_sql = f" WHERE {' AND '.join(wheres)}" if wheres else ""
        cursor = self._conn.cursor()
        cursor.execute(f"SELECT COUNT(*) AS n FROM inventory_movements m{where_sql}", tuple(params))
        total = int(cursor.fetchone()["n"])
        cursor.execute(
            f"""
            SELECT m.id, m.product_id, p.name AS product_name, m.kind, m.quantity_change, m.stock_after,
                   m.reason, m.order_id, m.created_by, m.created_at
            FROM inventory_movements m JOIN products p ON p.id = m.product_id
            {where_sql} ORDER BY m.id DESC LIMIT %s OFFSET %s
            """,
            tuple(params) + (limit, offset),
        )
        rows = [dict(r) for r in cursor.fetchall()]
        for r in rows:
            r["kind_label"] = KIND_LABELS.get(r["kind"], r["kind"])
        return {"items": rows, "total": total}

    def _locked_stock(self, cursor, product_id: int) -> int:
        cursor.execute("SELECT stock FROM products WHERE id = %s FOR UPDATE", (product_id,))
        row = cursor.fetchone()
        if not row:
            raise LookupError("Không tìm thấy sản phẩm")
        return int(row["stock"] or 0)

    def receive(self, product_id: int, quantity: int, reason: Optional[str], admin: Optional[str]) -> Dict:
        self._conn.begin()
        cursor = self._conn.cursor()
        try:
            self._locked_stock(cursor, product_id)
            cursor.execute("UPDATE products SET stock = stock + %s WHERE id = %s", (quantity, product_id))
            record_movement(cursor, product_id, quantity, "receive", reason or "Nhập hàng", None, admin)
            self._conn.commit()
        except Exception:
            self._conn.rollback()
            raise
        return self._one(product_id)

    def adjust(self, product_id: int, new_stock: int, reason: str, admin: Optional[str]) -> Dict:
        self._conn.begin()
        cursor = self._conn.cursor()
        try:
            old = self._locked_stock(cursor, product_id)
            cursor.execute("UPDATE products SET stock = %s WHERE id = %s", (new_stock, product_id))
            record_movement(cursor, product_id, new_stock - old, "adjust", reason, None, admin)
            self._conn.commit()
        except Exception:
            self._conn.rollback()
            raise
        return self._one(product_id)

    def set_threshold(self, product_id: int, threshold: int) -> Dict:
        cursor = self._conn.cursor()
        cursor.execute("UPDATE products SET low_stock_threshold = %s WHERE id = %s", (threshold, product_id))
        self._conn.commit()
        return self._one(product_id)

    def _one(self, product_id: int) -> Dict:
        cursor = self._conn.cursor()
        cursor.execute(f"{_ITEM_SELECT} WHERE p.id = %s", (product_id,))
        r = cursor.fetchone()
        if not r:
            raise LookupError("Không tìm thấy sản phẩm")
        stock, threshold = int(r["stock"] or 0), int(r["low_stock_threshold"] or 0)
        return {"id": r["id"], "name": r["name"], "stock": stock, "low_stock_threshold": threshold, "status": _status(stock, threshold)}


def _first_image(raw) -> str:
    import json

    if isinstance(raw, str):
        try:
            raw = json.loads(raw)
        except ValueError:
            raw = []
    if isinstance(raw, list) and raw:
        return str(raw[0])
    return ""
