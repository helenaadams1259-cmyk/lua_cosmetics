from typing import List, Literal, Optional

from pydantic import BaseModel, Field


class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(..., max_length=1000)


class ChatRequest(BaseModel):
    messages: List[ChatMessage] = Field(..., min_length=1, max_length=30)


class ChatProduct(BaseModel):
    id: int
    name: str
    slug: str
    price: int
    original_price: Optional[int] = None
    stock: int = 0
    image: Optional[str] = None


class ChatResponse(BaseModel):
    reply: str
    products: List[ChatProduct] = []
