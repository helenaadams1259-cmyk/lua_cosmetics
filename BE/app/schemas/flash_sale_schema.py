from typing import List

from pydantic import BaseModel


class FlashItemIn(BaseModel):
    product_id: int
    sale_price: int
    quota: int
    limit_per_customer: int = 0  # số suất flash tối đa mỗi khách trên toàn chương trình, 0 = không giới hạn


class FlashSaleIn(BaseModel):
    name: str
    starts_at: str  # "YYYY-MM-DDTHH:MM" theo giờ Việt Nam
    ends_at: str
    is_active: int = 1
    items: List[FlashItemIn]
