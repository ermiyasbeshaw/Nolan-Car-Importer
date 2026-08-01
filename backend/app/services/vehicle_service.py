"""Vehicle service - business logic for vehicle management"""

from typing import Optional, List, Tuple
from uuid import UUID
from sqlalchemy import select, func, or_, and_
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from app.models.vehicle import Vehicle, Brand, Model, Category, VehicleImage, VehicleStatus
from app.schemas.vehicle import VehicleCreate, VehicleUpdate, VehicleFilterParams
from app.core.exceptions import NotFoundException, DuplicateException, ForbiddenException


class VehicleService:
    """Vehicle management service"""

    def __init__(self, db: AsyncSession):
        self.db = db

    async def create_vehicle(self, data: VehicleCreate) -> Vehicle:
        """Create a new vehicle"""
        # Check VIN uniqueness
        existing = await self.db.execute(
            select(Vehicle).where(Vehicle.vin == data.vin)
        )
        if existing.scalar_one_or_none():
            raise DuplicateException("Vehicle with this VIN already exists")

        # Check slug uniqueness
        existing_slug = await self.db.execute(
            select(Vehicle).where(Vehicle.slug == data.slug)
        )
        if existing_slug.scalar_one_or_none():
            raise DuplicateException("Vehicle with this slug already exists")

        # Validate brand exists
        brand = await self.db.get(Brand, data.brand_id)
        if not brand:
            raise NotFoundException("Brand not found")

        # Validate model exists
        model = await self.db.get(Model, data.model_id)
        if not model:
            raise NotFoundException("Model not found")

        vehicle = Vehicle(**data.model_dump())
        self.db.add(vehicle)
        await self.db.flush()
        await self.db.refresh(vehicle)
        return vehicle

    async def get_vehicle(self, vehicle_id: UUID) -> Vehicle:
        """Get vehicle by ID with all relations"""
        result = await self.db.execute(
            select(Vehicle)
            .options(
                selectinload(Vehicle.brand),
                selectinload(Vehicle.model),
                selectinload(Vehicle.category),
                selectinload(Vehicle.images),
                selectinload(Vehicle.vehicle_features),
            )
            .where(Vehicle.id == vehicle_id, Vehicle.deleted_at.is_(None))
        )
        vehicle = result.scalar_one_or_none()
        if not vehicle:
            raise NotFoundException("Vehicle not found")

        # Increment view count
        vehicle.views_count += 1
        await self.db.flush()
        return vehicle

    async def get_vehicle_by_slug(self, slug: str) -> Vehicle:
        """Get vehicle by slug"""
        result = await self.db.execute(
            select(Vehicle)
            .options(
                selectinload(Vehicle.brand),
                selectinload(Vehicle.model),
                selectinload(Vehicle.category),
                selectinload(Vehicle.images),
                selectinload(Vehicle.vehicle_features),
            )
            .where(Vehicle.slug == slug, Vehicle.deleted_at.is_(None))
        )
        vehicle = result.scalar_one_or_none()
        if not vehicle:
            raise NotFoundException("Vehicle not found")
        vehicle.views_count += 1
        await self.db.flush()
        return vehicle

    async def list_vehicles(
        self, params: VehicleFilterParams
    ) -> Tuple[List[Vehicle], int]:
        """List vehicles with filtering, sorting and pagination"""
        query = (
            select(Vehicle)
            .options(
                selectinload(Vehicle.brand),
                selectinload(Vehicle.model),
                selectinload(Vehicle.images),
            )
            .where(Vehicle.deleted_at.is_(None))
        )
        count_query = select(func.count(Vehicle.id)).where(Vehicle.deleted_at.is_(None))

        # Apply filters
        filters = []
        if params.brand_id:
            filters.append(Vehicle.brand_id == params.brand_id)
        if params.model_id:
            filters.append(Vehicle.model_id == params.model_id)
        if params.category_id:
            filters.append(Vehicle.category_id == params.category_id)
        if params.year_min:
            filters.append(Vehicle.year >= params.year_min)
        if params.year_max:
            filters.append(Vehicle.year <= params.year_max)
        if params.price_min is not None:
            filters.append(Vehicle.price >= params.price_min)
        if params.price_max is not None:
            filters.append(Vehicle.price <= params.price_max)
        if params.mileage_max is not None:
            filters.append(Vehicle.mileage <= params.mileage_max)
        if params.transmission:
            filters.append(Vehicle.transmission == params.transmission)
        if params.fuel_type:
            filters.append(Vehicle.fuel_type == params.fuel_type)
        if params.body_type:
            filters.append(Vehicle.body_type == params.body_type)
        if params.condition:
            filters.append(Vehicle.condition == params.condition)
        if params.status:
            filters.append(Vehicle.status == params.status)
        if params.is_featured is not None:
            filters.append(Vehicle.is_featured == params.is_featured)
        if params.search:
            search_term = f"%{params.search}%"
            filters.append(
                or_(
                    Vehicle.description.ilike(search_term),
                    Vehicle.color.ilike(search_term),
                    Vehicle.engine.ilike(search_term),
                )
            )

        if filters:
            query = query.where(and_(*filters))
            count_query = count_query.where(and_(*filters))

        # Sorting
        if params.sort:
            desc = params.sort.startswith("-")
            field = params.sort.lstrip("-")
            if hasattr(Vehicle, field):
                col = getattr(Vehicle, field)
                query = query.order_by(col.desc() if desc else col.asc())
        else:
            query = query.order_by(Vehicle.created_at.desc())

        # Pagination
        offset = (params.page - 1) * params.per_page
        query = query.offset(offset).limit(params.per_page)

        total_result = await self.db.execute(count_query)
        total = total_result.scalar_one()

        result = await self.db.execute(query)
        vehicles = list(result.scalars().all())

        return vehicles, total

    async def update_vehicle(self, vehicle_id: UUID, data: VehicleUpdate) -> Vehicle:
        """Update vehicle"""
        result = await self.db.execute(
            select(Vehicle).where(Vehicle.id == vehicle_id, Vehicle.deleted_at.is_(None))
        )
        vehicle = result.scalar_one_or_none()
        if not vehicle:
            raise NotFoundException("Vehicle not found")

        update_data = data.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            setattr(vehicle, key, value)

        await self.db.flush()
        return vehicle

    async def delete_vehicle(self, vehicle_id: UUID) -> None:
        """Soft delete vehicle"""
        result = await self.db.execute(
            select(Vehicle).where(Vehicle.id == vehicle_id, Vehicle.deleted_at.is_(None))
        )
        vehicle = result.scalar_one_or_none()
        if not vehicle:
            raise NotFoundException("Vehicle not found")

        vehicle.soft_delete()
        await self.db.flush()

    async def get_featured_vehicles(self, limit: int = 8) -> List[Vehicle]:
        """Get featured vehicles"""
        result = await self.db.execute(
            select(Vehicle)
            .options(selectinload(Vehicle.brand), selectinload(Vehicle.model),
                     selectinload(Vehicle.images))
            .where(
                Vehicle.is_featured.is_(True),
                Vehicle.status == VehicleStatus.AVAILABLE,
                Vehicle.deleted_at.is_(None),
            )
            .order_by(Vehicle.created_at.desc())
            .limit(limit)
        )
        return list(result.scalars().all())
