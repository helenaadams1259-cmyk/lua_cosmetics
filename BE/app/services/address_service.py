from app.repositories.address_repository import AddressRepository
from app.services.account_service import PHONE_PATTERN, AccountError

MAX_ADDRESSES = 10


class AddressService:
    def __init__(self):
        self._repo = AddressRepository()

    def _clean(self, data: dict) -> dict:
        cleaned = {
            key: (data.get(key) or "").strip()
            for key in ("recipient_name", "phone", "province", "district", "ward", "street_address")
        }
        if not cleaned["recipient_name"]:
            raise AccountError("Vui lòng nhập họ tên người nhận")
        if not PHONE_PATTERN.match(cleaned["phone"]):
            raise AccountError("Số điện thoại không hợp lệ (10 số, bắt đầu bằng 0)")
        if not cleaned["province"] or not cleaned["district"] or not cleaned["ward"]:
            raise AccountError("Vui lòng chọn đầy đủ tỉnh/thành, quận/huyện, phường/xã")
        if not cleaned["street_address"]:
            raise AccountError("Vui lòng nhập số nhà, tên đường")
        cleaned["is_default"] = bool(data.get("is_default"))
        return cleaned

    def _get_or_404(self, address_id: int, user_id: int) -> dict:
        address = self._repo.get(address_id, user_id)
        if address is None:
            raise AccountError("Không tìm thấy địa chỉ", 404)
        return address

    def list(self, user_id: int) -> list[dict]:
        return self._repo.list_by_user(user_id)

    def create(self, user_id: int, data: dict) -> dict:
        cleaned = self._clean(data)
        total = self._repo.count_by_user(user_id)
        if total >= MAX_ADDRESSES:
            raise AccountError(f"Chỉ lưu tối đa {MAX_ADDRESSES} địa chỉ")
        if total == 0:
            cleaned["is_default"] = True  # địa chỉ đầu tiên luôn là mặc định
        if cleaned["is_default"]:
            self._repo.clear_default(user_id)
        address_id = self._repo.insert(user_id, cleaned)
        return self._repo.get(address_id, user_id)

    def update(self, user_id: int, address_id: int, data: dict) -> dict:
        self._get_or_404(address_id, user_id)
        cleaned = self._clean(data)
        self._repo.update(address_id, user_id, cleaned)
        if cleaned["is_default"]:
            self.set_default(user_id, address_id)
        return self._repo.get(address_id, user_id)

    def set_default(self, user_id: int, address_id: int) -> dict:
        self._get_or_404(address_id, user_id)
        self._repo.clear_default(user_id)
        self._repo.mark_default(address_id, user_id)
        return self._repo.get(address_id, user_id)

    def delete(self, user_id: int, address_id: int) -> None:
        address = self._get_or_404(address_id, user_id)
        self._repo.delete(address_id, user_id)
        if address["is_default"]:
            newest = self._repo.latest_id(user_id)
            if newest is not None:
                self._repo.mark_default(newest, user_id)
