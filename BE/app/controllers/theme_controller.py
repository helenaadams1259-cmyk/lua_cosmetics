from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException

from app.auth import require_admin
from app.controllers.banner_controller import _norm_dt
from app.repositories.theme_repository import ThemeRepository
from app.schemas.theme_schema import ThemeCreate, ThemeRead

ALLOWED_THEMES = {"christmas"}  # thêm "tet" ở đây khi cần

public_router = APIRouter(prefix="/theme", tags=["theme"])
admin_router = APIRouter(prefix="/admin/themes", tags=["admin-themes"], dependencies=[Depends(require_admin)])
repo = ThemeRepository()


def _clean(payload: ThemeCreate) -> dict:
    data = payload.dict()
    if data["theme_key"] not in ALLOWED_THEMES:
        raise HTTPException(status_code=400, detail="Chủ đề không hợp lệ")
    for key in ("notice_text", "notice_link"):
        value = (data.get(key) or "").strip()
        data[key] = value or None
    if data["notice_text"] and len(data["notice_text"]) > 255:
        raise HTTPException(status_code=400, detail="Dòng thông báo tối đa 255 ký tự")
    data["starts_at"] = _norm_dt(data.get("starts_at"), "Ngày bắt đầu")
    data["ends_at"] = _norm_dt(data.get("ends_at"), "Ngày kết thúc")
    if data["starts_at"] and data["ends_at"] and data["ends_at"] <= data["starts_at"]:
        raise HTTPException(status_code=400, detail="Ngày kết thúc phải sau ngày bắt đầu")
    data["is_active"] = 1 if data["is_active"] else 0
    return data


@public_router.get("", response_model=Optional[ThemeRead])
def get_active_theme():
    return repo.get_active()


@admin_router.get("", response_model=List[ThemeRead])
def list_themes():
    return repo.list_all()


@admin_router.post("", response_model=ThemeRead)
def create_theme(payload: ThemeCreate):
    return repo.add(_clean(payload))


@admin_router.put("/{theme_id}", response_model=ThemeRead)
def update_theme(theme_id: int, payload: ThemeCreate):
    theme = repo.update(theme_id, _clean(payload))
    if not theme:
        raise HTTPException(status_code=404, detail="Theme not found")
    return theme


@admin_router.delete("/{theme_id}")
def delete_theme(theme_id: int):
    if not repo.delete(theme_id):
        raise HTTPException(status_code=404, detail="Theme not found")
    return {"deleted": True}
