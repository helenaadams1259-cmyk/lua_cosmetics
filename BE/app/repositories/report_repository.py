from datetime import date, timedelta
from typing import List

from app.repositories.base_repository import BaseRepository

# Biểu thức gom nhóm theo kỳ (chạy được trên MySQL và TiDB). Tuần bắt đầu từ thứ Hai.
PERIOD_EXPR = {
    "week": "DATE_FORMAT(DATE_SUB(DATE(created_at), INTERVAL WEEKDAY(created_at) DAY), '%%Y-%%m-%%d')",
    "month": "DATE_FORMAT(created_at, '%%Y-%%m')",
    "quarter": "CONCAT(YEAR(created_at), '-Q', QUARTER(created_at))",
    "year": "CAST(YEAR(created_at) AS CHAR)",
}

_INT_FIELDS = (
    "orders_total", "orders_completed", "orders_cancelled",
    "goods", "discount", "shipping", "revenue",
    "cash_vnpay", "cash_cod", "refunded", "flash_units", "flash_revenue",
)


def shape_row(row: dict) -> dict:
    """Ép kiểu số (SUM của MySQL trả Decimal) và tính tiền vào thực nhận."""
    item = {"period": str(row["period"]), "start_date": str(row["start_date"])}
    for key in _INT_FIELDS:
        item[key] = int(row.get(key) or 0)
    # Đơn VNPay đã hoàn tiền không còn ở trạng thái "paid" nên không bị tính hai lần.
    item["cash_in"] = item["cash_vnpay"] + item["cash_cod"]
    return item


def default_range(period: str, today: date) -> date:
    """Ngày bắt đầu mặc định: 12 tuần, 12 tháng, 8 quý hoặc 5 năm gần nhất."""
    if period == "week":
        monday = today - timedelta(days=today.weekday())
        return monday - timedelta(weeks=11)
    if period == "month":
        months = today.year * 12 + (today.month - 1) - 11
        return date(months // 12, months % 12 + 1, 1)
    if period == "quarter":
        q_index = today.year * 4 + (today.month - 1) // 3 - 7
        return date(q_index // 4, (q_index % 4) * 3 + 1, 1)
    return date(today.year - 4, 1, 1)


class ReportRepository(BaseRepository):
    def __init__(self):
        super().__init__("orders", [])

    def revenue(self, period: str, date_from: date, date_to: date) -> List[dict]:
        expr = PERIOD_EXPR[period]
        sql = f"""
            SELECT {expr} AS period,
                   MIN(DATE(created_at)) AS start_date,
                   COUNT(*) AS orders_total,
                   SUM(status = 'completed') AS orders_completed,
                   SUM(status = 'cancelled') AS orders_cancelled,
                   SUM(CASE WHEN status = 'completed' THEN subtotal ELSE 0 END) AS goods,
                   SUM(CASE WHEN status = 'completed' THEN discount_amount ELSE 0 END) AS discount,
                   SUM(CASE WHEN status = 'completed' THEN shipping_fee ELSE 0 END) AS shipping,
                   SUM(CASE WHEN status = 'completed' THEN total_amount ELSE 0 END) AS revenue,
                   SUM(CASE WHEN payment_method = 'vnpay' AND payment_status = 'paid' THEN total_amount ELSE 0 END) AS cash_vnpay,
                   SUM(CASE WHEN payment_method = 'cod' AND status = 'completed' THEN total_amount ELSE 0 END) AS cash_cod,
                   SUM(CASE WHEN payment_status = 'refunded' THEN total_amount ELSE 0 END) AS refunded
            FROM orders
            WHERE created_at >= %s AND created_at < %s
            GROUP BY period
            ORDER BY MIN(created_at)
        """
        cursor = self._conn.cursor()
        end = date_to + timedelta(days=1)
        cursor.execute(sql, (date_from, end))
        rows = cursor.fetchall()

        # Hàng bán theo flash sale trong các đơn đã hoàn tất, cùng cách gom kỳ với bảng chính
        cursor.execute(
            f"""
            SELECT {expr} AS period,
                   SUM(oi.quantity) AS flash_units,
                   SUM(oi.subtotal) AS flash_revenue
            FROM orders
            JOIN order_items oi ON oi.order_id = orders.id
            WHERE oi.flash_sale_id IS NOT NULL AND orders.status = 'completed'
              AND orders.created_at >= %s AND orders.created_at < %s
            GROUP BY period
            """,
            (date_from, end),
        )
        flash = {str(r["period"]): r for r in cursor.fetchall()}
        for r in rows:
            f = flash.get(str(r["period"]), {})
            r["flash_units"] = f.get("flash_units") or 0
            r["flash_revenue"] = f.get("flash_revenue") or 0
        return [shape_row(r) for r in rows]
