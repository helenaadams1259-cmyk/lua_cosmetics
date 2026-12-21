from typing import Optional

from pydantic import BaseModel


class ThemeCreate(BaseModel):
    theme_key: str
    notice_text: Optional[str] = None
    notice_link: Optional[str] = None
    starts_at: Optional[str] = None  # "YYYY-MM-DDTHH:MM" hoặc để trống
    ends_at: Optional[str] = None
    is_active: int = 1


class ThemeRead(BaseModel):
    id: int
    theme_key: str
    notice_text: Optional[str] = None
    notice_link: Optional[str] = None
    starts_at: Optional[str] = None
    ends_at: Optional[str] = None
    is_active: int = 1

    class Config:
        from_attributes = True
