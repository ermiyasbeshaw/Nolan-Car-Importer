"""Lead / CRM service"""

from typing import List, Tuple
from uuid import UUID
from datetime import datetime
from sqlalchemy import select, func, or_, and_
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from app.models.lead import Lead, LeadNote, LeadStatus
from app.schemas.lead import LeadCreate, LeadUpdate, LeadNoteCreate
from app.core.exceptions import NotFoundException


class LeadService:
    """Lead management service"""

    def __init__(self, db: AsyncSession):
        self.db = db

    async def create_lead(self, data: LeadCreate) -> Lead:
        """Create a new lead"""
        lead = Lead(**data.model_dump(exclude={"tags"}), tags=data.tags)
        self.db.add(lead)
        await self.db.flush()
        await self.db.refresh(lead)
        return lead

    async def get_lead(self, lead_id: UUID) -> Lead:
        """Get lead by ID with notes"""
        result = await self.db.execute(
            select(Lead)
            .options(selectinload(Lead.notes))
            .where(Lead.id == lead_id)
        )
        lead = result.scalar_one_or_none()
        if not lead:
            raise NotFoundException("Lead not found")
        return lead

    async def list_leads(
        self, page: int, per_page: int,
        status: LeadStatus | None = None,
        assigned_to: UUID | None = None,
        search: str | None = None,
    ) -> Tuple[List[Lead], int]:
        """List leads with filters and pagination"""
        query = select(Lead)
        count_query = select(func.count(Lead.id))

        filters = []
        if status:
            filters.append(Lead.status == status)
        if assigned_to:
            filters.append(Lead.assigned_to == assigned_to)
        if search:
            term = f"%{search}%"
            filters.append(
                or_(
                    Lead.first_name.ilike(term),
                    Lead.last_name.ilike(term),
                    Lead.email.ilike(term),
                    Lead.phone.ilike(term),
                )
            )

        if filters:
            query = query.where(and_(*filters))
            count_query = count_query.where(and_(*filters))

        query = query.order_by(Lead.created_at.desc())
        query = query.offset((page - 1) * per_page).limit(per_page)

        total = (await self.db.execute(count_query)).scalar_one()
        items = list((await self.db.execute(query)).scalars().all())
        return items, total

    async def update_lead(self, lead_id: UUID, data: LeadUpdate) -> Lead:
        """Update lead details"""
        lead = await self.get_lead(lead_id)
        update_data = data.model_dump(exclude_unset=True)

        # Handle status transitions
        if "status" in update_data:
            new_status = update_data["status"]
            now = datetime.utcnow()
            if new_status == LeadStatus.CONTACTED and not lead.contacted_at:
                lead.contacted_at = now
            elif new_status == LeadStatus.QUALIFIED and not lead.qualified_at:
                lead.qualified_at = now
            elif new_status == LeadStatus.WON and not lead.won_at:
                lead.won_at = now
            elif new_status == LeadStatus.LOST and not lead.lost_at:
                lead.lost_at = now

        for key, value in update_data.items():
            setattr(lead, key, value)

        await self.db.flush()
        return lead

    async def add_note(
        self, lead_id: UUID, user_id: UUID, data: LeadNoteCreate
    ) -> LeadNote:
        """Add a note to a lead"""
        # Verify lead exists
        lead = await self.get_lead(lead_id)

        note = LeadNote(
            lead_id=lead_id,
            user_id=user_id,
            note=data.note,
            note_type=data.note_type,
        )
        self.db.add(note)
        await self.db.flush()
        await self.db.refresh(note)
        return note

    async def delete_lead(self, lead_id: UUID) -> None:
        """Delete a lead"""
        lead = await self.get_lead(lead_id)
        await self.db.delete(lead)
        await self.db.flush()
