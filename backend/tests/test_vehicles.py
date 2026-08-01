"""Vehicle service tests"""

import pytest
from decimal import Decimal
from unittest.mock import AsyncMock, MagicMock, patch
from app.services.vehicle_service import VehicleService
from app.schemas.vehicle import VehicleCreate, VehicleUpdate
from app.models.vehicle import (
    Vehicle, VehicleStatus, TransmissionType,
    FuelType, BodyType, DriveType, VehicleCondition
)
from app.core.exceptions import NotFoundException, DuplicateException


def make_vehicle_create(**overrides) -> VehicleCreate:
    """Helper to build a VehicleCreate instance"""
    defaults = dict(
        vin="1HGCM82633A123456",
        brand_id="00000000-0000-0000-0000-000000000001",
        model_id="00000000-0000-0000-0000-000000000002",
        year=2022,
        mileage=15000,
        transmission=TransmissionType.AUTOMATIC,
        fuel_type=FuelType.GASOLINE,
        body_type=BodyType.SEDAN,
        drive_type=DriveType.AWD,
        color="Black",
        engine="2.5L I4",
        price=Decimal("45000.00"),
        condition=VehicleCondition.EXCELLENT,
        import_country="USA",
        slug="2022-toyota-camry-black",
    )
    defaults.update(overrides)
    return VehicleCreate(**defaults)


@pytest.mark.asyncio
async def test_create_vehicle_duplicate_vin():
    """Creating vehicle with duplicate VIN raises DuplicateException"""
    mock_db = AsyncMock()

    # Simulate existing vehicle found
    existing = MagicMock()
    existing.scalar_one_or_none.return_value = MagicMock()
    mock_db.execute.return_value = existing

    service = VehicleService(mock_db)
    data = make_vehicle_create()

    with pytest.raises(DuplicateException) as exc_info:
        await service.create_vehicle(data)

    assert "VIN" in exc_info.value.message


@pytest.mark.asyncio
async def test_get_vehicle_not_found():
    """Getting non-existent vehicle raises NotFoundException"""
    mock_db = AsyncMock()
    result = AsyncMock()
    result.scalar_one_or_none.return_value = None
    mock_db.execute.return_value = result

    service = VehicleService(mock_db)

    with pytest.raises(NotFoundException):
        import uuid
        await service.get_vehicle(uuid.uuid4())


@pytest.mark.asyncio
async def test_delete_vehicle_not_found():
    """Soft-deleting non-existent vehicle raises NotFoundException"""
    mock_db = AsyncMock()
    result = AsyncMock()
    result.scalar_one_or_none.return_value = None
    mock_db.execute.return_value = result

    service = VehicleService(mock_db)

    with pytest.raises(NotFoundException):
        import uuid
        await service.delete_vehicle(uuid.uuid4())
