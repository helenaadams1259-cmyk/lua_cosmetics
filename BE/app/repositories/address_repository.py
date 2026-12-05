from typing import List, Optional

from app.db import get_connection

COLUMNS = "id, user_id, recipient_name, phone, province, district, ward, street_address, is_default, created_at"


def _row(row: Optional[dict]) -> Optional[dict]:
    if row is None:
        return None
    data = dict(row)
    data["is_default"] = bool(data["is_default"])
    return data


class AddressRepository:
    def __init__(self):
        self._conn = get_connection()

    def list_by_user(self, user_id: int) -> List[dict]:
        cursor = self._conn.cursor()
        cursor.execute(
            f"SELECT {COLUMNS} FROM addresses WHERE user_id = %s ORDER BY is_default DESC, id DESC",
            (user_id,),
        )
        return [_row(r) for r in cursor.fetchall()]

    def get(self, address_id: int, user_id: int) -> Optional[dict]:
        cursor = self._conn.cursor()
        cursor.execute(
            f"SELECT {COLUMNS} FROM addresses WHERE id = %s AND user_id = %s LIMIT 1",
            (address_id, user_id),
        )
        return _row(cursor.fetchone())

    def count_by_user(self, user_id: int) -> int:
        cursor = self._conn.cursor()
        cursor.execute("SELECT COUNT(*) AS total FROM addresses WHERE user_id = %s", (user_id,))
        return int(cursor.fetchone()["total"])

    def insert(self, user_id: int, data: dict) -> int:
        cursor = self._conn.cursor()
        cursor.execute(
            "INSERT INTO addresses (user_id, recipient_name, phone, province, district, ward, street_address, is_default) "
            "VALUES (%s, %s, %s, %s, %s, %s, %s, %s)",
            (
                user_id,
                data["recipient_name"],
                data["phone"],
                data["province"],
                data["district"],
                data["ward"],
                data["street_address"],
                1 if data["is_default"] else 0,
            ),
        )
        return cursor.lastrowid

    def update(self, address_id: int, user_id: int, data: dict) -> None:
        cursor = self._conn.cursor()
        cursor.execute(
            "UPDATE addresses SET recipient_name = %s, phone = %s, province = %s, district = %s, "
            "ward = %s, street_address = %s WHERE id = %s AND user_id = %s",
            (
                data["recipient_name"],
                data["phone"],
                data["province"],
                data["district"],
                data["ward"],
                data["street_address"],
                address_id,
                user_id,
            ),
        )

    def clear_default(self, user_id: int) -> None:
        cursor = self._conn.cursor()
        cursor.execute("UPDATE addresses SET is_default = 0 WHERE user_id = %s", (user_id,))

    def mark_default(self, address_id: int, user_id: int) -> None:
        cursor = self._conn.cursor()
        cursor.execute(
            "UPDATE addresses SET is_default = 1 WHERE id = %s AND user_id = %s", (address_id, user_id)
        )

    def delete(self, address_id: int, user_id: int) -> None:
        cursor = self._conn.cursor()
        cursor.execute("DELETE FROM addresses WHERE id = %s AND user_id = %s", (address_id, user_id))

    def latest_id(self, user_id: int) -> Optional[int]:
        cursor = self._conn.cursor()
        cursor.execute("SELECT id FROM addresses WHERE user_id = %s ORDER BY id DESC LIMIT 1", (user_id,))
        row = cursor.fetchone()
        return row["id"] if row else None
