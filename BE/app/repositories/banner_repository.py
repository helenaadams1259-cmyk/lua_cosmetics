from typing import List, Optional

from app.repositories.base_repository import BaseRepository

_FIELDS = [
    "title", "image_url", "image_data", "image_mime", "link_url",
    "starts_at", "ends_at", "sort_order", "is_active",
]

# Không SELECT cột ảnh (nặng): chỉ lấy cờ có ảnh và mốc phiên bản để chống bộ nhớ đệm cũ.
_LIGHT = (
    "id, title, image_url, link_url, starts_at, ends_at, sort_order, is_active, "
    "(image_data IS NOT NULL) AS uploaded, UNIX_TIMESTAMP(updated_at) AS ver"
)


def _present(row: dict) -> dict:
    item = dict(row)
    item["uploaded"] = bool(item.get("uploaded"))
    if item["uploaded"]:
        item["image_url"] = f"/banners/{item['id']}/image?v={int(item.get('ver') or 0)}"
    item.pop("ver", None)
    return item


class BannerRepository(BaseRepository):
    def __init__(self):
        super().__init__("banners", _FIELDS)

    def get(self, entity_id: int) -> Optional[dict]:
        cursor = self._conn.cursor()
        cursor.execute(f"SELECT {_LIGHT} FROM banners WHERE id = %s", (entity_id,))
        row = cursor.fetchone()
        return _present(row) if row else None

    def get_image(self, entity_id: int) -> Optional[dict]:
        cursor = self._conn.cursor()
        cursor.execute("SELECT image_data, image_mime FROM banners WHERE id = %s", (entity_id,))
        row = cursor.fetchone()
        if not row or row["image_data"] is None:
            return None
        return {"data": row["image_data"], "mime": row["image_mime"] or "image/jpeg"}

    def list_all(self) -> List[dict]:
        cursor = self._conn.cursor()
        cursor.execute(f"SELECT {_LIGHT} FROM banners ORDER BY sort_order ASC, id DESC")
        return [_present(row) for row in cursor.fetchall()]

    def list_active(self) -> List[dict]:
        # NOW() chạy theo múi giờ +07:00 đã đặt ở kết nối (xem app/db.py)
        cursor = self._conn.cursor()
        cursor.execute(
            f"SELECT {_LIGHT} FROM banners WHERE is_active = 1 "
            "AND (starts_at IS NULL OR starts_at <= NOW()) "
            "AND (ends_at IS NULL OR ends_at >= NOW()) "
            "ORDER BY sort_order ASC, id DESC"
        )
        return [_present(row) for row in cursor.fetchall()]
