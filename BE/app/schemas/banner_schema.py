from typing import Optional

from pydantic import BaseModel


class BannerCreate(BaseModel):
    title: str
    image_url: Optional[str] = None   # ảnh lấy từ địa chỉ URL bên ngoài
    image_data: Optional[str] = None  # ảnh tải từ máy, dạng data URL (data:image/jpeg;base64,...)
    link_url: Optional[str] = None
    starts_at: Optional[str] = None   # "YYYY-MM-DDTHH:MM" (giờ Việt Nam) hoặc để trống
    ends_at: Optional[str] = None
    sort_order: int = 0
    is_active: int = 1


class BannerRead(BaseModel):
    id: int
    title: str
    image_url: Optional[str] = None
    link_url: Optional[str] = None
    starts_at: Optional[str] = None
    ends_at: Optional[str] = None
    sort_order: int = 0
    is_active: int = 1
    uploaded: bool = False  # True nếu ảnh được lưu trong hệ thống (tải từ máy)

    class Config:
        from_attributes = True
