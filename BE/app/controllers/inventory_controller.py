from math import ceil
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from app.auth import require_admin
from app.repositories.inventory_repository import KIND_LABELS, InventoryRepository

router = APIRouter(prefix="/admin/inventory", tags=["inventory"])
repo = InventoryRepository()


class ReceiveIn(BaseModel):
    product_id: int
    quantity: int = Field(gt=0, le=1_000_000)
    reason: Optional[str] = Field(default=None, max_length=255)


class AdjustIn(BaseModel):
    product_id: int
    new_stock: int = Field(ge=0, le=1_000_000)
    reason: str = Field(min_length=3, max_length=255)


class ThresholdIn(BaseModel):
    low_stock_threshold: int = Field(ge=0, le=100_000)


def _admin_name(user: dict) -> str:
    return str(user.get("username") or user.get("name") or "admin")[:100]


@router.get("")
def list_inventory(
    page: int = 1,
    page_size: int = 20,
    q: Optional[str] = None,
    status: str = "all",
    _: dict = Depends(require_admin),
):
    page, page_size = max(page, 1), min(max(page_size, 1), 100)
    result = repo.list_items(q, status, (page - 1) * page_size, page_size)
    return {
        "data": result["items"],
        "total": result["total"],
        "maxPage": ceil(result["total"] / page_size) if result["total"] else 1,
        "summary": repo.summary(),
    }


@router.get("/movements")
def list_movements(
    page: int = 1,
    page_size: int = 20,
    product_id: Optional[int] = None,
    kind: Optional[str] = None,
    _: dict = Depends(require_admin),
):
    if kind and kind not in KIND_LABELS:
        raise HTTPException(status_code=400, detail="Loại biến động không hợp lệ")
    page, page_size = max(page, 1), min(max(page_size, 1), 100)
    result = repo.list_movements(product_id, kind, (page - 1) * page_size, page_size)
    return {
        "data": result["items"],
        "total": result["total"],
        "maxPage": ceil(result["total"] / page_size) if result["total"] else 1,
    }


@router.post("/receive")
def receive_stock(body: ReceiveIn, user: dict = Depends(require_admin)):
    try:
        return repo.receive(body.product_id, body.quantity, (body.reason or "").strip() or None, _admin_name(user))
    except LookupError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@router.post("/adjust")
def adjust_stock(body: AdjustIn, user: dict = Depends(require_admin)):
    try:
        return repo.adjust(body.product_id, body.new_stock, body.reason.strip(), _admin_name(user))
    except LookupError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@router.put("/{product_id}/threshold")
def set_threshold(product_id: int, body: ThresholdIn, _: dict = Depends(require_admin)):
    try:
        return repo.set_threshold(product_id, body.low_stock_threshold)
    except LookupError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
