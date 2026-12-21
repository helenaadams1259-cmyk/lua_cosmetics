import base64
import re
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Response

from app.auth import require_admin
from app.repositories.banner_repository import BannerRepository
from app.schemas.banner_schema import BannerCreate, BannerRead

public_router = APIRouter(prefix="/banners", tags=["banners"])
admin_router = APIRouter(prefix="/admin/banners", tags=["admin-banners"], dependencies=[Depends(require_admin)])
repo = BannerRepository()

_DT = re.compile(r"^(\d{4}-\d{2}-\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?$")


def _norm_dt(value: Optional[str], label: str) -> Optional[str]:
    """Nhận 'YYYY-MM-DDTHH:MM' (ô datetime-local) hoặc 'YYYY-MM-DD HH:MM[:SS]'; rỗng -> None."""
    if value is None or not value.strip():
        return None
    m = _DT.match(value.strip())
    if not m:
        raise HTTPException(status_code=400, detail=f"{label} không đúng định dạng ngày giờ")
    return f"{m.group(1)} {m.group(2)}:{m.group(3)}:{m.group(4) or '00'}"


MAX_IMAGE_BYTES = 1_500_000  # ảnh sau khi trình duyệt cắt và nén thường chỉ vài trăm KB
_DATA_URL = re.compile(r"^data:(image/(?:jpeg|png|webp));base64,(.+)$", re.DOTALL)
_MAGIC = {"image/jpeg": b"\xff\xd8\xff", "image/png": b"\x89PNG\r\n\x1a\n", "image/webp": b"RIFF"}


def _decode_image(data_url: str) -> tuple:
    m = _DATA_URL.match(data_url.strip())
    if not m:
        raise HTTPException(status_code=400, detail="Ảnh tải lên phải là JPG, PNG hoặc WEBP")
    mime = m.group(1)
    try:
        raw = base64.b64decode(m.group(2), validate=True)
    except ValueError:
        raise HTTPException(status_code=400, detail="Dữ liệu ảnh không hợp lệ")
    if len(raw) > MAX_IMAGE_BYTES:
        raise HTTPException(status_code=400, detail="Ảnh quá lớn (tối đa khoảng 1,5 MB sau khi nén)")
    if not raw.startswith(_MAGIC[mime]):
        raise HTTPException(status_code=400, detail="Nội dung tệp không khớp định dạng ảnh")
    return raw, mime


def _clean(payload: BannerCreate, creating: bool) -> dict:
    data = payload.dict()
    data["title"] = data["title"].strip()
    if not data["title"]:
        raise HTTPException(status_code=400, detail="Cần nhập tiêu đề")
    link = (data.get("link_url") or "").strip()
    data["link_url"] = link or None
    data["starts_at"] = _norm_dt(data.get("starts_at"), "Ngày bắt đầu")
    data["ends_at"] = _norm_dt(data.get("ends_at"), "Ngày kết thúc")
    if data["starts_at"] and data["ends_at"] and data["ends_at"] <= data["starts_at"]:
        raise HTTPException(status_code=400, detail="Ngày kết thúc phải sau ngày bắt đầu")
    data["is_active"] = 1 if data["is_active"] else 0

    image_data = data.pop("image_data", None)
    image_url = (data.get("image_url") or "").strip()
    if image_data:
        data["image_data"], data["image_mime"] = _decode_image(image_data)
        data["image_url"] = None
    elif image_url:
        data["image_url"] = image_url
        data["image_data"] = None
        data["image_mime"] = None
    elif creating:
        raise HTTPException(status_code=400, detail="Cần chọn ảnh từ máy hoặc nhập đường dẫn ảnh")
    else:  # sửa mà không đổi ảnh: giữ nguyên ảnh cũ
        for key in ("image_url", "image_data", "image_mime"):
            data.pop(key, None)
    return data


@public_router.get("", response_model=List[BannerRead])
def list_active_banners():
    return repo.list_active()


@public_router.get("/{banner_id}/image")
def get_banner_image(banner_id: int):
    image = repo.get_image(banner_id)
    if not image:
        raise HTTPException(status_code=404, detail="Banner image not found")
    return Response(
        content=image["data"],
        media_type=image["mime"],
        headers={"Cache-Control": "public, max-age=604800, immutable"},
    )


@admin_router.get("", response_model=List[BannerRead])
def list_banners_admin():
    return repo.list_all()


@admin_router.post("", response_model=BannerRead)
def create_banner(payload: BannerCreate):
    return repo.add(_clean(payload, creating=True))


@admin_router.put("/{banner_id}", response_model=BannerRead)
def update_banner(banner_id: int, payload: BannerCreate):
    banner = repo.update(banner_id, _clean(payload, creating=False))
    if not banner:
        raise HTTPException(status_code=404, detail="Banner not found")
    return banner


@admin_router.delete("/{banner_id}")
def delete_banner(banner_id: int):
    if not repo.delete(banner_id):
        raise HTTPException(status_code=404, detail="Banner not found")
    return {"deleted": True}
