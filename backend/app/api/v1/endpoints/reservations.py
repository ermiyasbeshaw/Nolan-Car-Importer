"""Reservation endpoints"""

from typing import Optional
from uuid import UUID
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.base import get_db
from app.api.deps import get_current_user, require_sales
from app.models.reservation import ReservationStatus
from app.schemas.reservation import (
    ReservationCreate, ReservationStatusUpdate,
    ReservationResponse, ReservationDetailResponse,
)
from app.services.reservation_service import ReservationService
from app.core.response import success_response, paginated_response, message_response
from app.models.user import User

router = APIRouter()


@router.post("", status_code=status.HTTP_201_CREATED)
async def create_reservation(
    data: ReservationCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Create a new vehicle reservation"""
    service = ReservationService(db)
    reservation = await service.create_reservation(current_user.id, data)
    await db.commit()
    return success_response(
        data=ReservationResponse.model_validate(reservation).model_dump(),
        message="Reservation created successfully",
    )


@router.get("")
async def list_reservations(
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    status: Optional[ReservationStatus] = None,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """List reservations — customers see own, staff see all"""
    service = ReservationService(db)
    user_filter = None if current_user.is_admin or current_user.has_role("sales_agent") else current_user.id
    reservations, total = await service.list_reservations(page, per_page, user_filter, status)
    items = [ReservationDetailResponse.model_validate(r).model_dump() for r in reservations]
    return paginated_response(items, total, page, per_page)


@router.get("/{reservation_id}")
async def get_reservation(
    reservation_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get reservation by ID"""
    from sqlalchemy import select
    from sqlalchemy.orm import selectinload
    from app.models.reservation import Reservation
    from app.core.exceptions import NotFoundException, ForbiddenException

    result = await db.execute(
        select(Reservation)
        .options(selectinload(Reservation.user), selectinload(Reservation.vehicle))
        .where(Reservation.id == reservation_id)
    )
    reservation = result.scalar_one_or_none()
    if not reservation:
        raise NotFoundException("Reservation not found")

    if not current_user.is_admin and reservation.user_id != current_user.id:
        raise ForbiddenException("Access denied")

    return success_response(data=ReservationDetailResponse.model_validate(reservation).model_dump())


@router.patch("/{reservation_id}/status")
async def update_reservation_status(
    reservation_id: UUID,
    data: ReservationStatusUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_sales),
):
    """Update reservation status (sales team)"""
    service = ReservationService(db)
    reservation = await service.update_reservation_status(reservation_id, data, current_user.id)
    await db.commit()
    return success_response(
        data=ReservationResponse.model_validate(reservation).model_dump(),
        message="Reservation status updated",
    )


@router.post("/{reservation_id}/cancel")
async def cancel_reservation(
    reservation_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Cancel a reservation"""
    is_admin = current_user.is_admin or current_user.has_role("sales_agent")
    service = ReservationService(db)
    reservation = await service.cancel_reservation(reservation_id, current_user.id, is_admin)
    await db.commit()
    return message_response("Reservation cancelled")
