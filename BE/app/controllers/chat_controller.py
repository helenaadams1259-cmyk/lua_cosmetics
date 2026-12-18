from fastapi import APIRouter, HTTPException, Request

from app.schemas.chat_schema import ChatRequest, ChatResponse
from app.services.chat_service import ChatError, ChatService

router = APIRouter(prefix="/chat", tags=["chat"])
chat_service = ChatService()


def _client_id(request: Request) -> str:
    forwarded = request.headers.get("x-forwarded-for", "")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


@router.post("", response_model=ChatResponse)
def chat(payload: ChatRequest, request: Request):
    try:
        reply = chat_service.reply([m.model_dump() for m in payload.messages], _client_id(request))
    except ChatError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc
    return {"reply": reply}
