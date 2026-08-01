"""Reservation, Order, Payment, Invoice schemas"""

from datetime import datetime
from typing import Optional, List
from uuid import UUID
from decimal import Decimal
from pydantic import BaseModel, Field
from app.models.reservation import (
    ReservationStatus, OrderStatus, PaymentStatus, PaymentMethod
)
from app.schemas.user import UserListResponse
from app.schemas.vehicle import VehicleListResponse


class ReservationCreate(BaseModel):
    """Reservation creation schema"""
    vehicle_id: UUID
    customer_note: Optional[str] = None
    preferred_contact: Optional[str] = Field(None, max_length=20)


class ReservationStatusUpdate(BaseModel):
    """Reservation status update"""
    status: ReservationStatus
    admin_note: Optional[str] = None


class ReservationResponse(BaseModel):
    """Reservation response"""
    id: UUID
    reservation_number: str
    status: ReservationStatus
    customer_note: Optional[str]
    admin_note: Optional[str]
    confirmed_at: Optional[datetime]
    cancelled_at: Optional[datetime]
    expires_at: Optional[datetime]
    created_at: datetime

    model_config = {"from_attributes": True}


class ReservationDetailResponse(ReservationResponse):
    """Detailed reservation response"""
    user: UserListResponse
    vehicle: VehicleListResponse

    model_config = {"from_attributes": True}


class OrderResponse(BaseModel):
    """Order response"""
    id: UUID
    order_number: str
    status: OrderStatus
    vehicle_price: Decimal
    shipping_cost: Decimal
    customs_duty: Decimal
    tax: Decimal
    other_fees: Decimal
    discount: Decimal
    total_amount: Decimal
    currency: str
    notes: Optional[str]
    confirmed_at: Optional[datetime]
    completed_at: Optional[datetime]
    created_at: datetime

    model_config = {"from_attributes": True}


class PaymentCreate(BaseModel):
    """Payment creation schema"""
    order_id: UUID
    amount: Decimal = Field(..., ge=0)
    currency: str = Field("USD", max_length=3)
    payment_method: PaymentMethod
    reference: Optional[str] = None
    notes: Optional[str] = None


class PaymentResponse(BaseModel):
    """Payment response"""
    id: UUID
    payment_number: str
    amount: Decimal
    currency: str
    payment_method: PaymentMethod
    status: PaymentStatus
    transaction_id: Optional[str]
    reference: Optional[str]
    paid_at: Optional[datetime]
    created_at: datetime

    model_config = {"from_attributes": True}


class InvoiceResponse(BaseModel):
    """Invoice response"""
    id: UUID
    invoice_number: str
    items: dict
    subtotal: Decimal
    tax_amount: Decimal
    total_amount: Decimal
    currency: str
    billing_name: str
    billing_email: str
    billing_phone: Optional[str]
    is_paid: bool
    paid_at: Optional[datetime]
    pdf_url: Optional[str]
    created_at: datetime

    model_config = {"from_attributes": True}
