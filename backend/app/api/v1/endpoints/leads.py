"""Lead / CRM endpoints"""

from typing import Optional
from uuid import UUID
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.base import get_db
from app.api.deps import require_sales
from app.models.lead import LeadStatus
from app.schemas.lead import (
    LeadCreate, LeadUpdate, LeadNoteCreate,
    LeadResponse, LeadDetailResponse, LeadNoteResponse,
)
from app.services.lead_service import LeadService
from app.core.response import success_response, paginated_response, message_response
from app.models.user import User

router = APIRouter()


@router.post("", status_code=status.HTTP_201_CREATED)
async def create_lead(
    data: LeadCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_sales),
):
    """Create a new lead"""
    service = LeadService(db)
    lead = await service.create_lead(data)
    await db.commit()
    return success_response(
        data=LeadResponse.model_validate(lead).model_dump(),
        message="Lead created",
    )


@router.get("")
async def list_leads(
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    status: Optional[LeadStatus] = None,
    assigned_to: Optional[UUID] = None,
    search: Optional[str] = Query(None, max_length=200),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_sales),
):
    """List leads"""
    service = LeadService(db)
    # Sales agents see only their assigned leads unless admin/manager
    filter_assigned = None
    if current_user.has_role("sales_agent") and not current_user.is_admin:
        filter_assigned = current_user.id
    leads, total = await service.list_leads(page, per_page, status, filter_assigned or assigned_to, search)
    items = [LeadResponse.model_validate(l).model_dump() for l in leads]
    return paginated_response(items, total, page, per_page)


@router.get("/{lead_id}")
async def get_lead(
    lead_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_sales),
):
    """Get lead with full details and notes"""
    service = LeadService(db)
    lead = await service.get_lead(lead_id)
    return success_response(data=LeadDetailResponse.model_validate(lead).model_dump())


@router.put("/{lead_id}")
async def update_lead(
    lead_id: UUID,
    data: LeadUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_sales),
):
    """Update lead"""
    service = LeadService(db)
    lead = await service.update_lead(lead_id, data)
    await db.commit()
    return success_response(
        data=LeadResponse.model_validate(lead).model_dump(),
        message="Lead updated",
    )


@router.post("/{lead_id}/notes", status_code=status.HTTP_201_CREATED)
async def add_note(
    lead_id: UUID,
    data: LeadNoteCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_sales),
):
    """Add a note/activity to a lead"""
    service = LeadService(db)
    note = await service.add_note(lead_id, current_user.id, data)
    await db.commit()
    return success_response(
        data=LeadNoteResponse.model_validate(note).model_dump(),
        message="Note added",
    )


@router.delete("/{lead_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_lead(
    lead_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_sales),
):
    """Delete a lead"""
    service = LeadService(db)
    await service.delete_lead(lead_id)
    await db.commit()
