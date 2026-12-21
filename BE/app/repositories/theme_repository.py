from typing import List, Optional

from app.repositories.base_repository import BaseRepository

_FIELDS = ["theme_key", "notice_text", "notice_link", "starts_at", "ends_at", "is_active"]


class ThemeRepository(BaseRepository):
    def __init__(self):
        super().__init__("site_themes", _FIELDS)

    def list_all(self) -> List[dict]:
        cursor = self._conn.cursor()
        cursor.execute("SELECT * FROM site_themes ORDER BY id DESC")
        return [dict(row) for row in cursor.fetchall()]

    def get_active(self) -> Optional[dict]:
        # NOW() theo múi giờ +07:00 đã đặt ở kết nối (app/db.py). Nhiều chủ đề trùng giờ thì lấy cái mới nhất.
        cursor = self._conn.cursor()
        cursor.execute(
            "SELECT * FROM site_themes WHERE is_active = 1 "
            "AND (starts_at IS NULL OR starts_at <= NOW()) "
            "AND (ends_at IS NULL OR ends_at >= NOW()) "
            "ORDER BY id DESC LIMIT 1"
        )
        row = cursor.fetchone()
        return dict(row) if row else None
