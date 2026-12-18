from typing import List

from fastapi import APIRouter, Depends, HTTPException

from app.controllers.account_controller import require_customer
from app.schemas.address_schema import AddressCreate, AddressRead
from app.services.account_service import AccountError
from app.services.address_service import AddressService

router = APIRouter(prefix="/account/addresses", tags=["addresses"])
address_service = AddressService()


def _raise(exc: AccountError):
    raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc


@router.get("", response_model=List[AddressRead])
def list_addresses(current_user: dict = Depends(require_customer)):
    return address_service.list(current_user["id"])


@router.post("", response_model=AddressRead)
def create_address(payload: AddressCreate, current_user: dict = Depends(require_customer)):
    try:
        return address_service.create(current_user["id"], payload.model_dump())
    except AccountError as exc:
        _raise(exc)


@router.put("/{address_id}", response_model=AddressRead)
def update_address(address_id: int, payload: AddressCreate, current_user: dict = Depends(require_customer)):
    try:
        return address_service.update(current_user["id"], address_id, payload.model_dump())
    except AccountError as exc:
        _raise(exc)


@router.post("/{address_id}/default", response_model=AddressRead)
def set_default_address(address_id: int, current_user: dict = Depends(require_customer)):
    try:
        return address_service.set_default(current_user["id"], address_id)
    except AccountError as exc:
        _raise(exc)


@router.delete("/{address_id}")
def delete_address(address_id: int, current_user: dict = Depends(require_customer)):
    try:
        address_service.delete(current_user["id"], address_id)
    except AccountError as exc:
        _raise(exc)
    return {"success": True}
