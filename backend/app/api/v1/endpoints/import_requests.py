"""Import request endpoints"""

from typing import Optional
from uuid import UUID
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.base import get_db
from app.api.deps import get_current_user, require_sales
from app.models.import_request import ImportRequestStatus
from app.schemas.import_request import (
    ImportRequestCreate, ImportRequestUpdate, ImportRequestResponse,
)
from app.services.import_request_service import ImportRequestService
from app.core.response import success_response, paginated_response, message_response
from app.models.user import User

router = APIRouter()


@router.post("", status_code=status.HTTP_201_CREATED)
async def create_import_request(
    data: ImportRequestCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Submit an import request"""
    service = ImportRequestService(db)
    req = await service.create_request(current_user.id, data)
    await db.commit()
    return success_response(
        data=ImportRequestResponse.model_validate(req).model_dump(),
        message="Import request submitted successfully",
    )


@router.get("")
async def list_import_requests(
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    status: Optional[ImportRequestStatus] = None,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """List import requests"""
    service = ImportRequestService(db)
    is_staff = current_user.is_admin or current_user.has_role("sales_agent")
    user_id = None if is_staff else current_user.id
    requests, total = await service.list_requests(page, per_page, user_id, status)
    items = [ImportRequestResponse.model_validate(r).model_dump() for r in requests]
    return paginated_response(items, total, page, per_page)


@router.get("/{request_id}")
async def get_import_request(
    request_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get import request by ID"""
    service = ImportRequestService(db)
    req = await service.get_request(request_id)

    is_staff = current_user.is_admin or current_user.has_role("sales_agent")
    if not is_staff and req.user_id != current_user.id:
        from app.core.exceptions import ForbiddenException
        raise ForbiddenException("Access denied")

    return success_response(data=ImportRequestResponse.model_validate(req).model_dump())


@router.put("/{request_id}")
async def update_import_request(
    request_id: UUID,
    data: ImportRequestUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_sales),
):
    """Update import request (staff only)"""
    service = ImportRequestService(db)
    req = await service.update_request(request_id, data)
    await db.commit()
    return success_response(
        data=ImportRequestResponse.model_validate(req).model_dump(),
        message="Import request updated",
    )


@router.post("/{request_id}/cancel")
async def cancel_import_request(
    request_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Cancel import request"""
    service = ImportRequestService(db)
    req = await service.cancel_request(request_id, current_user.id)
    await db.commit()
    return message_response("Import request cancelled")
