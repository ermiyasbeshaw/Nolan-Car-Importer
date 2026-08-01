"""Reservation service"""

import string
import random
from datetime import datetime, timedelta
from typing import List, Tuple
from uuid import UUID
from sqlalchemy import select, func, and_
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from app.models.reservation import Reservation, Order, ReservationStatus, OrderStatus
from app.models.vehicle import Vehicle, VehicleStatus
from app.schemas.reservation import ReservationCreate, ReservationStatusUpdate
from app.core.exceptions import (
    NotFoundException, BadRequestException, ForbiddenException
)


def _generate_number(prefix: str, length: int = 8) -> str:
    """Generate a unique reference number"""
    chars = string.ascii_uppercase + string.digits
    suffix = "".join(random.choices(chars, k=length))
    return f"{prefix}-{suffix}"


class ReservationService:
    """Reservation business logic"""

    def __init__(self, db: AsyncSession):
        self.db = db

    async def create_reservation(
        self, user_id: UUID, data: ReservationCreate
    ) -> Reservation:
        """Create a new reservation"""
        # Check vehicle exists and is available
        vehicle_result = await self.db.execute(
            select(Vehicle).where(
                Vehicle.id == data.vehicle_id,
                Vehicle.deleted_at.is_(None),
            )
        )
        vehicle = vehicle_result.scalar_one_or_none()
        if not vehicle:
            raise NotFoundException("Vehicle not found")

        if vehicle.status != VehicleStatus.AVAILABLE:
            raise BadRequestException(
                f"Vehicle is not available for reservation (status: {vehicle.status})"
            )

        # Check if user already has active reservation for this vehicle
        existing = await self.db.execute(
            select(Reservation).where(
                and_(
                    Reservation.user_id == user_id,
                    Reservation.vehicle_id == data.vehicle_id,
                    Reservation.status.in_([
                        ReservationStatus.PENDING,
                        ReservationStatus.CONFIRMED,
                    ]),
                )
            )
        )
        if existing.scalar_one_or_none():
            raise BadRequestException("You already have an active reservation for this vehicle")

        # Generate reservation number
        reservation_number = _generate_number("RES")

        reservation = Reservation(
            user_id=user_id,
            vehicle_id=data.vehicle_id,
            reservation_number=reservation_number,
            customer_note=data.customer_note,
            preferred_contact=data.preferred_contact,
            expires_at=datetime.utcnow() + timedelta(hours=48),
        )
        self.db.add(reservation)

        # Update vehicle status
        vehicle.status = VehicleStatus.RESERVED
        await self.db.flush()
        await self.db.refresh(reservation)
        return reservation

    async def update_reservation_status(
        self, reservation_id: UUID, data: ReservationStatusUpdate,
        current_user_id: UUID
    ) -> Reservation:
        """Update reservation status"""
        result = await self.db.execute(
            select(Reservation)
            .options(selectinload(Reservation.vehicle))
            .where(Reservation.id == reservation_id)
        )
        reservation = result.scalar_one_or_none()
        if not reservation:
            raise NotFoundException("Reservation not found")

        reservation.status = data.status
        if data.admin_note:
            reservation.admin_note = data.admin_note
        reservation.assigned_to = current_user_id

        now = datetime.utcnow()
        if data.status == ReservationStatus.CONFIRMED:
            reservation.confirmed_at = now
        elif data.status == ReservationStatus.CANCELLED:
            reservation.cancelled_at = now
            # Free the vehicle
            if reservation.vehicle:
                reservation.vehicle.status = VehicleStatus.AVAILABLE
        elif data.status == ReservationStatus.COMPLETED:
            reservation.completed_at = now

        await self.db.flush()
        return reservation

    async def list_reservations(
        self, page: int, per_page: int,
        user_id: UUID | None = None,
        status: ReservationStatus | None = None,
    ) -> Tuple[List[Reservation], int]:
        """List reservations with filtering"""
        query = select(Reservation).options(
            selectinload(Reservation.user),
            selectinload(Reservation.vehicle),
        )
        count_query = select(func.count(Reservation.id))

        filters = []
        if user_id:
            filters.append(Reservation.user_id == user_id)
        if status:
            filters.append(Reservation.status == status)

        if filters:
            query = query.where(and_(*filters))
            count_query = count_query.where(and_(*filters))

        query = query.order_by(Reservation.created_at.desc())
        query = query.offset((page - 1) * per_page).limit(per_page)

        total_result = await self.db.execute(count_query)
        total = total_result.scalar_one()

        result = await self.db.execute(query)
        items = list(result.scalars().all())
        return items, total

    async def cancel_reservation(
        self, reservation_id: UUID, user_id: UUID, is_admin: bool = False
    ) -> Reservation:
        """Cancel a reservation"""
        result = await self.db.execute(
            select(Reservation)
            .options(selectinload(Reservation.vehicle))
            .where(Reservation.id == reservation_id)
        )
        reservation = result.scalar_one_or_none()
        if not reservation:
            raise NotFoundException("Reservation not found")

        if not is_admin and reservation.user_id != user_id:
            raise ForbiddenException("Cannot cancel another user's reservation")

        if reservation.status not in [ReservationStatus.PENDING, ReservationStatus.CONFIRMED]:
            raise BadRequestException("Cannot cancel a reservation that is already completed or cancelled")

        reservation.status = ReservationStatus.CANCELLED
        reservation.cancelled_at = datetime.utcnow()

        if reservation.vehicle:
            reservation.vehicle.status = VehicleStatus.AVAILABLE

        await self.db.flush()
        return reservation
