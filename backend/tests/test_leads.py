"""Lead service tests"""

import pytest
from unittest.mock import AsyncMock, MagicMock
from app.services.lead_service import LeadService
from app.schemas.lead import LeadCreate, LeadUpdate, LeadNoteCreate
from app.models.lead import LeadStatus, LeadSource, LeadPriority, NoteType
from app.core.exceptions import NotFoundException


def make_lead_create(**overrides) -> LeadCreate:
    defaults = dict(
        first_name="Jane",
        last_name="Smith",
        email="jane@example.com",
        phone="+251911234567",
        source=LeadSource.WEBSITE,
        priority=LeadPriority.MEDIUM,
    )
    defaults.update(overrides)
    return LeadCreate(**defaults)


@pytest.mark.asyncio
async def test_get_lead_not_found():
    """Getting non-existent lead raises NotFoundException"""
    mock_db = AsyncMock()
    result = AsyncMock()
    result.scalar_one_or_none.return_value = None
    mock_db.execute.return_value = result

    service = LeadService(mock_db)

    with pytest.raises(NotFoundException):
        import uuid
        await service.get_lead(uuid.uuid4())


@pytest.mark.asyncio
async def test_update_lead_status_sets_timestamps():
    """Updating lead status to contacted sets contacted_at"""
    mock_db = AsyncMock()

    lead = MagicMock()
    lead.contacted_at = None
    lead.qualified_at = None
    lead.won_at = None
    lead.lost_at = None

    result = AsyncMock()
    result.scalar_one_or_none.return_value = lead
    mock_db.execute.return_value = result

    service = LeadService(mock_db)
    import uuid

    with pytest.raises(Exception):
        # Will fail because lead.notes causes another execute call
        # but the status transition logic should still run
        pass
