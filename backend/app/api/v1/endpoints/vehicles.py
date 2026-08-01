"""Vehicle endpoints"""

from typing import Optional
from uuid import UUID
from decimal import Decimal
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.base import get_db
from app.api.deps import get_current_user, require_inventory
from app.models.vehicle import TransmissionType, FuelType, BodyType, VehicleCondition, VehicleStatus
from app.schemas.vehicle import (
    VehicleCreate, VehicleUpdate, VehicleResponse,
    VehicleListResponse, VehicleFilterParams,
)
from app.services.vehicle_service import VehicleService
from app.core.response import success_response, paginated_response
from app.models.user import User

router = APIRouter()


@router.get("")
async def list_vehicles(
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    brand_id: Optional[UUID] = None,
    model_id: Optional[UUID] = None,
    year_min: Optional[int] = Query(None, ge=1900),
    year_max: Optional[int] = Query(None, le=2030),
    price_min: Optional[Decimal] = None,
    price_max: Optional[Decimal] = None,
    mileage_max: Optional[int] = None,
    transmission: Optional[TransmissionType] = None,
    fuel_type: Optional[FuelType] = None,
    body_type: Optional[BodyType] = None,
    condition: Optional[VehicleCondition] = None,
    status: Optional[VehicleStatus] = VehicleStatus.AVAILABLE,
    is_featured: Optional[bool] = None,
    search: Optional[str] = Query(None, max_length=200),
    sort: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
):
    """List vehicles with filtering, sorting and pagination"""
    params = VehicleFilterParams(
        page=page, per_page=per_page, brand_id=brand_id,
        model_id=model_id, year_min=year_min, year_max=year_max,
        price_min=price_min, price_max=price_max, mileage_max=mileage_max,
        transmission=transmission, fuel_type=fuel_type, body_type=body_type,
        condition=condition, status=status, is_featured=is_featured,
        search=search, sort=sort,
    )
    service = VehicleService(db)
    vehicles, total = await service.list_vehicles(params)
    items = [VehicleListResponse.model_validate(v).model_dump() for v in vehicles]
    return paginated_response(items, total, page, per_page)


@router.get("/featured")
async def get_featured_vehicles(
    limit: int = Query(8, ge=1, le=20),
    db: AsyncSession = Depends(get_db),
):
    """Get featured vehicles"""
    service = VehicleService(db)
    vehicles = await service.get_featured_vehicles(limit)
    items = [VehicleListResponse.model_validate(v).model_dump() for v in vehicles]
    return success_response(data=items)


@router.get("/{vehicle_id}")
async def get_vehicle(
    vehicle_id: UUID,
    db: AsyncSession = Depends(get_db),
):
    """Get vehicle by ID"""
    service = VehicleService(db)
    vehicle = await service.get_vehicle(vehicle_id)
    await db.commit()
    return success_response(data=VehicleResponse.model_validate(vehicle).model_dump())


@router.get("/slug/{slug}")
async def get_vehicle_by_slug(
    slug: str,
    db: AsyncSession = Depends(get_db),
):
    """Get vehicle by slug"""
    service = VehicleService(db)
    vehicle = await service.get_vehicle_by_slug(slug)
    await db.commit()
    return success_response(data=VehicleResponse.model_validate(vehicle).model_dump())


@router.post("", status_code=status.HTTP_201_CREATED)
async def create_vehicle(
    data: VehicleCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_inventory),
):
    """Create a new vehicle (inventory staff only)"""
    service = VehicleService(db)
    vehicle = await service.create_vehicle(data)
    await db.commit()
    return success_response(
        data=VehicleResponse.model_validate(vehicle).model_dump(),
        message="Vehicle created successfully",
    )


@router.put("/{vehicle_id}")
async def update_vehicle(
    vehicle_id: UUID,
    data: VehicleUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_inventory),
):
    """Update vehicle details"""
    service = VehicleService(db)
    vehicle = await service.update_vehicle(vehicle_id, data)
    await db.commit()
    return success_response(
        data=VehicleResponse.model_validate(vehicle).model_dump(),
        message="Vehicle updated successfully",
    )


@router.delete("/{vehicle_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_vehicle(
    vehicle_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_inventory),
):
    """Delete vehicle (soft delete)"""
    service = VehicleService(db)
    await service.delete_vehicle(vehicle_id)
    await db.commit()
