"""Import request service"""

import string
import random
from datetime import datetime
from typing import List, Tuple
from uuid import UUID
from sqlalchemy import select, func, and_
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.import_request import ImportRequest, ImportRequestStatus
from app.schemas.import_request import ImportRequestCreate, ImportRequestUpdate
from app.core.exceptions import NotFoundException, BadRequestException


def _generate_import_number() -> str:
    chars = string.ascii_uppercase + string.digits
    return "IMP-" + "".join(random.choices(chars, k=8))


class ImportRequestService:
    """Import request service"""

    def __init__(self, db: AsyncSession):
        self.db = db

    async def create_request(
        self, user_id: UUID, data: ImportRequestCreate
    ) -> ImportRequest:
        """Create import request"""
        req = ImportRequest(
            user_id=user_id,
            request_number=_generate_import_number(),
            brand=data.brand,
            model=data.model,
            year=data.year,
            budget=data.budget,
            currency=data.currency,
            specifications=data.specifications,
            additional_notes=data.additional_notes,
            preferred_contact=data.preferred_contact,
        )
        self.db.add(req)
        await self.db.flush()
        await self.db.refresh(req)
        return req

    async def get_request(self, request_id: UUID) -> ImportRequest:
        """Get import request by ID"""
        result = await self.db.execute(
            select(ImportRequest).where(ImportRequest.id == request_id)
        )
        req = result.scalar_one_or_none()
        if not req:
            raise NotFoundException("Import request not found")
        return req

    async def list_requests(
        self, page: int, per_page: int,
        user_id: UUID | None = None,
        status: ImportRequestStatus | None = None,
    ) -> Tuple[List[ImportRequest], int]:
        """List import requests"""
        query = select(ImportRequest)
        count_q = select(func.count(ImportRequest.id))

        filters = []
        if user_id:
            filters.append(ImportRequest.user_id == user_id)
        if status:
            filters.append(ImportRequest.status == status)

        if filters:
            query = query.where(and_(*filters))
            count_q = count_q.where(and_(*filters))

        query = query.order_by(ImportRequest.created_at.desc())
        query = query.offset((page - 1) * per_page).limit(per_page)

        total = (await self.db.execute(count_q)).scalar_one()
        items = list((await self.db.execute(query)).scalars().all())
        return items, total

    async def update_request(
        self, request_id: UUID, data: ImportRequestUpdate
    ) -> ImportRequest:
        """Update import request (admin)"""
        req = await self.get_request(request_id)
        update_data = data.model_dump(exclude_unset=True)
        now = datetime.utcnow()

        if "status" in update_data:
            status = update_data["status"]
            if status == ImportRequestStatus.REVIEWING and not req.reviewed_at:
                req.reviewed_at = now
            elif status == ImportRequestStatus.QUOTED and not req.quoted_at:
                req.quoted_at = now
            elif status == ImportRequestStatus.APPROVED and not req.approved_at:
                req.approved_at = now
            elif status == ImportRequestStatus.COMPLETED and not req.completed_at:
                req.completed_at = now
            elif status == ImportRequestStatus.CANCELLED and not req.cancelled_at:
                req.cancelled_at = now

        for key, value in update_data.items():
            setattr(req, key, value)

        await self.db.flush()
        return req

    async def cancel_request(
        self, request_id: UUID, user_id: UUID
    ) -> ImportRequest:
        """Cancel import request by user"""
        req = await self.get_request(request_id)

        if req.user_id != user_id:
            raise BadRequestException("Cannot cancel another user's request")

        if req.status in [
            ImportRequestStatus.COMPLETED,
            ImportRequestStatus.CANCELLED,
        ]:
            raise BadRequestException("Request is already completed or cancelled")

        req.status = ImportRequestStatus.CANCELLED
        req.cancelled_at = datetime.utcnow()
        await self.db.flush()
        return req
