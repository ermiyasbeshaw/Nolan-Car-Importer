"""Import request schemas"""

from datetime import datetime
from typing import Optional
from uuid import UUID
from decimal import Decimal
from pydantic import BaseModel, Field
from app.models.import_request import ImportRequestStatus


class ImportRequestCreate(BaseModel):
    """Import request creation schema"""
    brand: str = Field(..., min_length=1, max_length=100)
    model: str = Field(..., min_length=1, max_length=100)
    year: int = Field(..., ge=1990, le=2030)
    budget: Decimal = Field(..., ge=0)
    currency: str = Field("USD", max_length=3)
    specifications: dict = Field(..., description="Vehicle specifications")
    additional_notes: Optional[str] = None
    preferred_contact: Optional[str] = Field(None, max_length=20)


class ImportRequestUpdate(BaseModel):
    """Import request update schema (admin)"""
    status: Optional[ImportRequestStatus] = None
    admin_response: Optional[str] = None
    quoted_price: Optional[Decimal] = Field(None, ge=0)
    quoted_currency: Optional[str] = Field(None, max_length=3)
    estimated_delivery: Optional[str] = Field(None, max_length=100)
    assigned_to: Optional[UUID] = None


class ImportRequestResponse(BaseModel):
    """Import request response"""
    id: UUID
    request_number: str
    status: ImportRequestStatus
    brand: str
    model: str
    year: int
    budget: Decimal
    currency: str
    specifications: dict
    additional_notes: Optional[str]
    preferred_contact: Optional[str]
    admin_response: Optional[str]
    quoted_price: Optional[Decimal]
    quoted_currency: str
    estimated_delivery: Optional[str]
    reviewed_at: Optional[datetime]
    quoted_at: Optional[datetime]
    approved_at: Optional[datetime]
    completed_at: Optional[datetime]
    created_at: datetime

    model_config = {"from_attributes": True}
