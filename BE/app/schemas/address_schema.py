from typing import Optional

from pydantic import BaseModel


class AddressCreate(BaseModel):
    recipient_name: str
    phone: str
    province: str
    district: str
    ward: str
    street_address: str
    is_default: bool = False


class AddressRead(BaseModel):
    id: int
    recipient_name: str
    phone: str
    province: str
    district: str
    ward: str
    street_address: str
    is_default: bool
    created_at: Optional[str] = None
