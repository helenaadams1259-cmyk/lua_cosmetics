import re
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException

from app.auth import get_optional_user, require_admin
from app.repositories.flash_sale_repository import FlashSaleRepository
from app.schemas.flash_sale_schema import FlashSaleIn

public_router = APIRouter(prefix="/flash-sales", tags=["flash-sales"])
admin_router = APIRouter(prefix="/admin/flash-sales", tags=["admin-flash-sales"], dependencies=[Depends(require_admin)])
repo = FlashSaleRepository()

_DT = re.compile(r"^(\d{4}-\d{2}-\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?$")


def _norm_dt(value: Optional[str], label: str) -> str:
    m = _DT.match((value or "").strip())
    if not m:
        raise HTTPException(status_code=400, detail=f"{label} không đúng định dạng ngày giờ")
    return f"{m.group(1)} {m.group(2)}:{m.group(3)}:{m.group(4) or '00'}"


def _public_view(sale: Optional[dict]) -> Optional[dict]:
    if not sale:
        return None
    return {
        "id": sale["id"],
        "name": sale["name"],
        "starts_at": sale["starts_at"],
        "ends_at": sale["ends_at"],
        "seconds_left": max(sale["seconds_left"], 0),
        "seconds_until": max(sale["seconds_until"], 0),
        "items": [{k: v for k, v in it.items() if k != "quota"} for it in sale["items"]],
    }


@public_router.get("/active")
def get_active_flash_sale(current_user: Optional[dict] = Depends(get_optional_user)):
    """Chương trình đang chạy (nếu có) và chương trình sắp tới. Thời gian còn lại tính ở máy chủ."""
    user_id = current_user["id"] if current_user and not current_user.get("is_admin") else None
    upcoming = repo.upcoming()
    if upcoming:
        upcoming = {**upcoming, "items": []}
    return {"active": _public_view(repo.active(user_id)), "upcoming": _public_view(upcoming)}


def _clean(payload: FlashSaleIn, sale_id: Optional[int]) -> tuple:
    name = payload.name.strip()
    if not name:
        raise HTTPException(status_code=400, detail="Cần nhập tên chương trình")
    starts = _norm_dt(payload.starts_at, "Thời gian bắt đầu")
    ends = _norm_dt(payload.ends_at, "Thời gian kết thúc")
    if ends <= starts:
        raise HTTPException(status_code=400, detail="Thời gian kết thúc phải sau thời gian bắt đầu")
    if not payload.items:
        raise HTTPException(status_code=400, detail="Cần chọn ít nhất một sản phẩm")

    ids = [it.product_id for it in payload.items]
    if len(set(ids)) != len(ids):
        raise HTTPException(status_code=400, detail="Một sản phẩm chỉ được xuất hiện một lần trong chương trình")
    prices = repo.product_prices(ids)
    items = []
    for it in payload.items:
        base = prices.get(it.product_id)
        if base is None:
            raise HTTPException(status_code=400, detail=f"Không tìm thấy sản phẩm #{it.product_id}")
        if it.sale_price <= 0 or it.sale_price >= base:
            raise HTTPException(
                status_code=400,
                detail=f"Giá flash sale của sản phẩm #{it.product_id} phải lớn hơn 0 và nhỏ hơn giá hiện tại ({base:,}đ)".replace(",", "."),
            )
        if it.quota < 1:
            raise HTTPException(status_code=400, detail=f"Hạn mức của sản phẩm #{it.product_id} phải từ 1 trở lên")
        if it.limit_per_customer < 0:
            raise HTTPException(status_code=400, detail="Giới hạn mỗi khách không được âm")
        items.append(it.model_dump())

    is_active = 1 if payload.is_active else 0
    if is_active:
        clash = repo.overlapping(starts, ends, sale_id)
        if clash:
            raise HTTPException(
                status_code=400,
                detail=f"Trùng thời gian với chương trình \"{clash['name']}\". Mỗi thời điểm chỉ có một flash sale.",
            )
    return {"name": name, "starts_at": starts, "ends_at": ends, "is_active": is_active}, items


@admin_router.get("")
def list_flash_sales():
    return repo.list_all()


@admin_router.post("")
def create_flash_sale(payload: FlashSaleIn):
    data, items = _clean(payload, None)
    try:
        sale_id = repo.save(None, data, items)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return repo.get_sale(sale_id)


@admin_router.put("/{sale_id}")
def update_flash_sale(sale_id: int, payload: FlashSaleIn):
    if not repo.get_sale(sale_id):
        raise HTTPException(status_code=404, detail="Không tìm thấy chương trình")
    data, items = _clean(payload, sale_id)
    try:
        repo.save(sale_id, data, items)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return repo.get_sale(sale_id)


@admin_router.delete("/{sale_id}")
def delete_flash_sale(sale_id: int):
    if not repo.delete(sale_id):
        raise HTTPException(status_code=404, detail="Không tìm thấy chương trình")
    return {"deleted": True}
