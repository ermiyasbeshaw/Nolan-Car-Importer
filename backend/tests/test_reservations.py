"""Reservation service tests"""

import pytest
from unittest.mock import AsyncMock, MagicMock
from app.services.reservation_service import ReservationService
from app.schemas.reservation import ReservationCreate
from app.models.vehicle import VehicleStatus
from app.core.exceptions import NotFoundException, BadRequestException


@pytest.mark.asyncio
async def test_create_reservation_vehicle_not_found():
    """Creating reservation for non-existent vehicle raises NotFoundException"""
    mock_db = AsyncMock()
    result = AsyncMock()
    result.scalar_one_or_none.return_value = None
    mock_db.execute.return_value = result

    service = ReservationService(mock_db)

    import uuid
    data = ReservationCreate(vehicle_id=uuid.uuid4())

    with pytest.raises(NotFoundException):
        await service.create_reservation(uuid.uuid4(), data)


@pytest.mark.asyncio
async def test_create_reservation_vehicle_not_available():
    """Creating reservation for non-available vehicle raises BadRequestException"""
    mock_db = AsyncMock()

    vehicle = MagicMock()
    vehicle.status = VehicleStatus.SOLD

    result = AsyncMock()
    result.scalar_one_or_none.return_value = vehicle
    mock_db.execute.return_value = result

    service = ReservationService(mock_db)

    import uuid
    data = ReservationCreate(vehicle_id=uuid.uuid4())

    with pytest.raises(BadRequestException) as exc_info:
        await service.create_reservation(uuid.uuid4(), data)

    assert "not available" in exc_info.value.message.lower()
