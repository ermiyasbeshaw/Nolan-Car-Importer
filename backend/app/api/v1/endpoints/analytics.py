"""Analytics endpoints"""

from datetime import date
from typing import Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy import select, func, and_
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.base import get_db
from app.api.deps import require_admin
from app.models.vehicle import Vehicle, VehicleStatus
from app.models.reservation import Reservation, ReservationStatus, Order
from app.models.user import User as UserModel
from app.models.lead import Lead, LeadStatus
from app.core.response import success_response

router = APIRouter()


@router.get("/dashboard")
async def get_dashboard_stats(
    db: AsyncSession = Depends(get_db),
    current_user = Depends(require_admin),
):
    """Get admin dashboard KPIs"""
    # Total vehicles
    total_vehicles = (await db.execute(
        select(func.count(Vehicle.id)).where(Vehicle.deleted_at.is_(None))
    )).scalar_one()

    available_vehicles = (await db.execute(
        select(func.count(Vehicle.id)).where(
            Vehicle.status == VehicleStatus.AVAILABLE, Vehicle.deleted_at.is_(None)
        )
    )).scalar_one()

    sold_vehicles = (await db.execute(
        select(func.count(Vehicle.id)).where(
            Vehicle.status == VehicleStatus.SOLD, Vehicle.deleted_at.is_(None)
        )
    )).scalar_one()

    # Reservations
    pending_reservations = (await db.execute(
        select(func.count(Reservation.id)).where(
            Reservation.status == ReservationStatus.PENDING
        )
    )).scalar_one()

    # Users
    total_users = (await db.execute(
        select(func.count(UserModel.id)).where(UserModel.deleted_at.is_(None))
    )).scalar_one()

    # Leads
    new_leads = (await db.execute(
        select(func.count(Lead.id)).where(Lead.status == LeadStatus.NEW)
    )).scalar_one()

    # Revenue (sum of completed order totals)
    total_revenue = (await db.execute(
        select(func.sum(Order.total_amount)).where(
            Order.status == "completed"
        )
    )).scalar_one() or 0

    return success_response(data={
        "vehicles": {
            "total": total_vehicles,
            "available": available_vehicles,
            "sold": sold_vehicles,
        },
        "reservations": {
            "pending": pending_reservations,
        },
        "users": {
            "total": total_users,
        },
        "leads": {
            "new": new_leads,
        },
        "revenue": {
            "total": float(total_revenue),
            "currency": "USD",
        },
    })


@router.get("/inventory")
async def get_inventory_stats(
    db: AsyncSession = Depends(get_db),
    current_user = Depends(require_admin),
):
    """Get inventory breakdown by status"""
    result = await db.execute(
        select(Vehicle.status, func.count(Vehicle.id))
        .where(Vehicle.deleted_at.is_(None))
        .group_by(Vehicle.status)
    )
    rows = result.all()
    breakdown = {row[0].value: row[1] for row in rows}

    return success_response(data={"status_breakdown": breakdown})


@router.get("/sales")
async def get_sales_report(
    start_date: Optional[date] = Query(None),
    end_date: Optional[date] = Query(None),
    db: AsyncSession = Depends(get_db),
    current_user = Depends(require_admin),
):
    """Get sales report for a date range"""
    filters = [Order.status == "completed"]
    if start_date:
        from datetime import datetime
        filters.append(Order.created_at >= datetime.combine(start_date, datetime.min.time()))
    if end_date:
        from datetime import datetime
        filters.append(Order.created_at <= datetime.combine(end_date, datetime.max.time()))

    total_orders = (await db.execute(
        select(func.count(Order.id)).where(and_(*filters))
    )).scalar_one()

    total_revenue = (await db.execute(
        select(func.sum(Order.total_amount)).where(and_(*filters))
    )).scalar_one() or 0

    return success_response(data={
        "total_orders": total_orders,
        "total_revenue": float(total_revenue),
        "currency": "USD",
        "period": {
            "start": str(start_date) if start_date else None,
            "end": str(end_date) if end_date else None,
        },
    })
