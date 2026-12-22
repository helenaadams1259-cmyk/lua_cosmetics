from fastapi import APIRouter, Depends, HTTPException

from app.auth import require_admin

from app.schemas.user_schema import UserCreate, UserRead
from app.services.user_service import UserService

router = APIRouter(prefix="/users", tags=["users"])
service = UserService()

@router.post("/", response_model=UserRead, dependencies=[Depends(require_admin)])
def create_user(user_in: UserCreate):
    try:
        return service.create_user(user_in)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
