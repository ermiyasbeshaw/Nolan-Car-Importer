"""Vehicle schemas"""

from datetime import datetime, date
from typing import Optional, List
from uuid import UUID
from decimal import Decimal
from pydantic import BaseModel, Field
from app.models.vehicle import (
    TransmissionType, FuelType, BodyType, DriveType,
    VehicleCondition, VehicleStatus
)


class BrandBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    slug: str = Field(..., min_length=1, max_length=100)
    logo_url: Optional[str] = None
    description: Optional[str] = None
    country: Optional[str] = None
    is_active: bool = True
    display_order: int = 0


class BrandCreate(BrandBase):
    pass


class BrandUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=100)
    logo_url: Optional[str] = None
    description: Optional[str] = None
    is_active: Optional[bool] = None
    display_order: Optional[int] = None


class BrandResponse(BaseModel):
    id: UUID
    name: str
    slug: str
    logo_url: Optional[str]
    description: Optional[str]
    country: Optional[str]
    is_active: bool
    display_order: int
    created_at: datetime

    model_config = {"from_attributes": True}


class ModelResponse(BaseModel):
    id: UUID
    brand_id: UUID
    name: str
    slug: str
    is_active: bool

    model_config = {"from_attributes": True}


class CategoryResponse(BaseModel):
    id: UUID
    name: str
    slug: str
    description: Optional[str]
    icon_url: Optional[str]
    is_active: bool
    display_order: int

    model_config = {"from_attributes": True}


class VehicleImageResponse(BaseModel):
    id: UUID
    url: str
    thumbnail_url: Optional[str]
    alt_text: Optional[str]
    display_order: int
    is_primary: bool

    model_config = {"from_attributes": True}


class VehicleFeatureResponse(BaseModel):
    id: UUID
    name: str
    category: str
    icon: Optional[str]

    model_config = {"from_attributes": True}


class VehicleCreate(BaseModel):
    """Vehicle creation schema"""
    vin: str = Field(..., min_length=17, max_length=17)
    brand_id: UUID
    model_id: UUID
    category_id: Optional[UUID] = None
    year: int = Field(..., ge=1900, le=2030)
    mileage: int = Field(..., ge=0)
    transmission: TransmissionType
    fuel_type: FuelType
    body_type: BodyType
    drive_type: DriveType
    color: str = Field(..., max_length=50)
    engine: str = Field(..., max_length=100)
    horsepower: Optional[int] = Field(None, ge=0)
    seats: Optional[int] = Field(None, ge=1, le=20)
    doors: Optional[int] = Field(None, ge=1, le=8)
    price: Decimal = Field(..., ge=0)
    negotiable: bool = False
    currency: str = Field("USD", max_length=3)
    condition: VehicleCondition
    import_country: str = Field(..., max_length=100)
    arrival_date: Optional[date] = None
    description: Optional[str] = None
    features: Optional[dict] = None
    slug: str = Field(..., min_length=1, max_length=255)
    is_featured: bool = False


class VehicleUpdate(BaseModel):
    """Vehicle update schema"""
    year: Optional[int] = Field(None, ge=1900, le=2030)
    mileage: Optional[int] = Field(None, ge=0)
    color: Optional[str] = Field(None, max_length=50)
    price: Optional[Decimal] = Field(None, ge=0)
    negotiable: Optional[bool] = None
    condition: Optional[VehicleCondition] = None
    status: Optional[VehicleStatus] = None
    description: Optional[str] = None
    features: Optional[dict] = None
    is_featured: Optional[bool] = None
    arrival_date: Optional[date] = None


class VehicleResponse(BaseModel):
    """Vehicle full response"""
    id: UUID
    vin: str
    brand: BrandResponse
    model: ModelResponse
    category: Optional[CategoryResponse]
    year: int
    mileage: int
    transmission: TransmissionType
    fuel_type: FuelType
    body_type: BodyType
    drive_type: DriveType
    color: str
    engine: str
    horsepower: Optional[int]
    seats: Optional[int]
    doors: Optional[int]
    price: Decimal
    negotiable: bool
    currency: str
    condition: VehicleCondition
    status: VehicleStatus
    import_country: str
    arrival_date: Optional[date]
    description: Optional[str]
    features: Optional[dict]
    slug: str
    is_featured: bool
    is_sold: bool
    views_count: int
    images: List[VehicleImageResponse] = []
    vehicle_features: List[VehicleFeatureResponse] = []
    created_at: datetime

    model_config = {"from_attributes": True}


class VehicleListResponse(BaseModel):
    """Vehicle list item response"""
    id: UUID
    brand: BrandResponse
    model: ModelResponse
    year: int
    mileage: int
    transmission: TransmissionType
    fuel_type: FuelType
    body_type: BodyType
    color: str
    price: Decimal
    negotiable: bool
    currency: str
    condition: VehicleCondition
    status: VehicleStatus
    import_country: str
    slug: str
    is_featured: bool
    is_sold: bool
    views_count: int
    primary_image: Optional[VehicleImageResponse] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class VehicleFilterParams(BaseModel):
    """Vehicle filter parameters"""
    brand_id: Optional[UUID] = None
    model_id: Optional[UUID] = None
    category_id: Optional[UUID] = None
    year_min: Optional[int] = Field(None, ge=1900)
    year_max: Optional[int] = Field(None, le=2030)
    price_min: Optional[Decimal] = Field(None, ge=0)
    price_max: Optional[Decimal] = Field(None, ge=0)
    mileage_max: Optional[int] = Field(None, ge=0)
    transmission: Optional[TransmissionType] = None
    fuel_type: Optional[FuelType] = None
    body_type: Optional[BodyType] = None
    condition: Optional[VehicleCondition] = None
    status: Optional[VehicleStatus] = None
    is_featured: Optional[bool] = None
    search: Optional[str] = None
    sort: Optional[str] = Field(None, description="Sort field, prefix with - for descending")
    page: int = Field(1, ge=1)
    per_page: int = Field(20, ge=1, le=100)
