from datetime import date, datetime, timedelta
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException

from app.auth import require_admin
from app.repositories.report_repository import PERIOD_EXPR, ReportRepository, default_range

router = APIRouter(prefix="/admin/reports", tags=["admin-reports"], dependencies=[Depends(require_admin)])
repo = ReportRepository()

_SUM_KEYS = (
    "orders_total", "orders_completed", "orders_cancelled",
    "goods", "discount", "shipping", "revenue",
    "cash_vnpay", "cash_cod", "cash_in", "refunded",
    "flash_units", "flash_revenue",
)


def _parse(value: Optional[str], label: str) -> Optional[date]:
    if not value:
        return None
    try:
        return datetime.strptime(value.strip(), "%Y-%m-%d").date()
    except ValueError:
        raise HTTPException(status_code=400, detail=f"{label} phải có dạng YYYY-MM-DD")


def _today_vn() -> date:
    # Máy chủ chạy giờ UTC; trang báo cáo tính theo ngày Việt Nam (UTC+7).
    return (datetime.utcnow() + timedelta(hours=7)).date()


@router.get("/revenue")
def revenue_report(period: str = "month", date_from: Optional[str] = None, date_to: Optional[str] = None):
    if period not in PERIOD_EXPR:
        raise HTTPException(status_code=400, detail="Kỳ báo cáo phải là week, month, quarter hoặc year")
    today = _today_vn()
    start = _parse(date_from, "Từ ngày") or default_range(period, today)
    end = _parse(date_to, "Đến ngày") or today
    if end < start:
        raise HTTPException(status_code=400, detail="Đến ngày phải sau hoặc bằng Từ ngày")
    if (end - start).days > 366 * 10:
        raise HTTPException(status_code=400, detail="Khoảng thời gian tối đa 10 năm")
    rows = repo.revenue(period, start, end)
    totals = {k: sum(r[k] for r in rows) for k in _SUM_KEYS}
    return {
        "period": period,
        "date_from": start.isoformat(),
        "date_to": end.isoformat(),
        "rows": rows,
        "totals": totals,
    }
