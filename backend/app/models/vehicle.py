"""Vehicle related models"""

from datetime import datetime, date
from typing import List
from decimal import Decimal
from sqlalchemy import (
    String,
    Text,
    Integer,
    Numeric,
    Boolean,
    Date,
    ForeignKey,
    Enum as SQLEnum,
    JSON,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship
import enum
from app.db.base import Base, UUIDMixin, TimestampMixin, SoftDeleteMixin


class TransmissionType(str, enum.Enum):
    """Vehicle transmission types"""

    MANUAL = "manual"
    AUTOMATIC = "automatic"
    CVT = "cvt"
    SEMI_AUTOMATIC = "semi_automatic"


class FuelType(str, enum.Enum):
    """Vehicle fuel types"""

    GASOLINE = "gasoline"
    DIESEL = "diesel"
    HYBRID = "hybrid"
    ELECTRIC = "electric"
    PLUGIN_HYBRID = "plugin_hybrid"


class BodyType(str, enum.Enum):
    """Vehicle body types"""

    SEDAN = "sedan"
    SUV = "suv"
    HATCHBACK = "hatchback"
    COUPE = "coupe"
    CONVERTIBLE = "convertible"
    WAGON = "wagon"
    TRUCK = "truck"
    VAN = "van"
    MINIVAN = "minivan"


class DriveType(str, enum.Enum):
    """Vehicle drive types"""

    FWD = "fwd"  # Front-wheel drive
    RWD = "rwd"  # Rear-wheel drive
    AWD = "awd"  # All-wheel drive
    FOUR_WD = "4wd"  # Four-wheel drive


class VehicleCondition(str, enum.Enum):
    """Vehicle condition"""

    EXCELLENT = "excellent"
    VERY_GOOD = "very_good"
    GOOD = "good"
    FAIR = "fair"


class VehicleStatus(str, enum.Enum):
    """Vehicle lifecycle status"""

    AUCTION = "auction"
    PURCHASED = "purchased"
    SHIPPING = "shipping"
    PORT = "port"
    CUSTOMS = "customs"
    WAREHOUSE = "warehouse"
    AVAILABLE = "available"
    RESERVED = "reserved"
    SOLD = "sold"
    DELIVERED = "delivered"


class Brand(Base, UUIDMixin, TimestampMixin):
    """Vehicle brand/manufacturer model"""

    __tablename__ = "brands"

    name: Mapped[str] = mapped_column(String(100), unique=True, nullable=False, index=True)
    slug: Mapped[str] = mapped_column(String(100), unique=True, nullable=False, index=True)
    logo_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    country: Mapped[str | None] = mapped_column(String(100), nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    # Relationships
    models: Mapped[List["Model"]] = relationship("Model", back_populates="brand")
    vehicles: Mapped[List["Vehicle"]] = relationship("Vehicle", back_populates="brand")


class Model(Base, UUIDMixin, TimestampMixin):
    """Vehicle model"""

    __tablename__ = "models"

    brand_id: Mapped[UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("brands.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    name: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    slug: Mapped[str] = mapped_column(String(150), nullable=False, index=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    # Relationships
    brand: Mapped["Brand"] = relationship("Brand", back_populates="models")
    vehicles: Mapped[List["Vehicle"]] = relationship("Vehicle", back_populates="model")


class Category(Base, UUIDMixin, TimestampMixin):
    """Vehicle category"""

    __tablename__ = "categories"

    name: Mapped[str] = mapped_column(String(100), unique=True, nullable=False, index=True)
    slug: Mapped[str] = mapped_column(String(100), unique=True, nullable=False, index=True)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    icon_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    # Relationships
    vehicles: Mapped[List["Vehicle"]] = relationship("Vehicle", back_populates="category")


class Vehicle(Base, UUIDMixin, TimestampMixin, SoftDeleteMixin):
    """Vehicle model"""

    __tablename__ = "vehicles"

    # Basic Information
    vin: Mapped[str] = mapped_column(String(17), unique=True, nullable=False, index=True)
    brand_id: Mapped[UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("brands.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )
    model_id: Mapped[UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("models.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )
    category_id: Mapped[UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("categories.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    year: Mapped[int] = mapped_column(Integer, nullable=False, index=True)
    mileage: Mapped[int] = mapped_column(Integer, nullable=False)
    
    # Specifications
    transmission: Mapped[TransmissionType] = mapped_column(
        SQLEnum(TransmissionType),
        nullable=False,
        index=True,
    )
    fuel_type: Mapped[FuelType] = mapped_column(SQLEnum(FuelType), nullable=False, index=True)
    body_type: Mapped[BodyType] = mapped_column(SQLEnum(BodyType), nullable=False, index=True)
    drive_type: Mapped[DriveType] = mapped_column(SQLEnum(DriveType), nullable=False)
    color: Mapped[str] = mapped_column(String(50), nullable=False)
    engine: Mapped[str] = mapped_column(String(100), nullable=False)
    horsepower: Mapped[int | None] = mapped_column(Integer, nullable=True)
    seats: Mapped[int | None] = mapped_column(Integer, nullable=True)
    doors: Mapped[int | None] = mapped_column(Integer, nullable=True)

    # Pricing
    price: Mapped[Decimal] = mapped_column(Numeric(12, 2), nullable=False, index=True)
    negotiable: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    currency: Mapped[str] = mapped_column(String(3), default="USD", nullable=False)

    # Condition & Status
    condition: Mapped[VehicleCondition] = mapped_column(
        SQLEnum(VehicleCondition),
        nullable=False,
    )
    status: Mapped[VehicleStatus] = mapped_column(
        SQLEnum(VehicleStatus),
        default=VehicleStatus.AVAILABLE,
        nullable=False,
        index=True,
    )

    # Import Information
    import_country: Mapped[str] = mapped_column(String(100), nullable=False)
    arrival_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    auction_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    purchase_date: Mapped[date | None] = mapped_column(Date, nullable=True)

    # Description & Features
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    features: Mapped[dict | None] = mapped_column(JSON, nullable=True)

    # SEO & Display
    slug: Mapped[str] = mapped_column(String(255), unique=True, nullable=False, index=True)
    is_featured: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False, index=True)
    is_sold: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False, index=True)
    views_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    # Relationships
    brand: Mapped["Brand"] = relationship("Brand", back_populates="vehicles")
    model: Mapped["Model"] = relationship("Model", back_populates="vehicles")
    category: Mapped["Category"] = relationship("Category", back_populates="vehicles")
    images: Mapped[List["VehicleImage"]] = relationship(
        "VehicleImage",
        back_populates="vehicle",
        cascade="all, delete-orphan",
    )
    videos: Mapped[List["VehicleVideo"]] = relationship(
        "VehicleVideo",
        back_populates="vehicle",
        cascade="all, delete-orphan",
    )
    documents: Mapped[List["VehicleDocument"]] = relationship(
        "VehicleDocument",
        back_populates="vehicle",
        cascade="all, delete-orphan",
    )
    vehicle_features: Mapped[List["VehicleFeature"]] = relationship(
        "VehicleFeature",
        back_populates="vehicle",
        cascade="all, delete-orphan",
    )
    reservations: Mapped[List["Reservation"]] = relationship(
        "Reservation",
        back_populates="vehicle",
    )
    reviews: Mapped[List["Review"]] = relationship(
        "Review",
        back_populates="vehicle",
    )


class VehicleImage(Base, UUIDMixin, TimestampMixin):
    """Vehicle image model"""

    __tablename__ = "vehicle_images"

    vehicle_id: Mapped[UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("vehicles.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    url: Mapped[str] = mapped_column(String(500), nullable=False)
    thumbnail_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    public_id: Mapped[str | None] = mapped_column(String(255), nullable=True)
    alt_text: Mapped[str | None] = mapped_column(String(255), nullable=True)
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_primary: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    # Relationships
    vehicle: Mapped["Vehicle"] = relationship("Vehicle", back_populates="images")


class VehicleVideo(Base, UUIDMixin, TimestampMixin):
    """Vehicle video model"""

    __tablename__ = "vehicle_videos"

    vehicle_id: Mapped[UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("vehicles.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    url: Mapped[str] = mapped_column(String(500), nullable=False)
    thumbnail_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    public_id: Mapped[str | None] = mapped_column(String(255), nullable=True)
    title: Mapped[str | None] = mapped_column(String(255), nullable=True)
    duration: Mapped[int | None] = mapped_column(Integer, nullable=True)
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    # Relationships
    vehicle: Mapped["Vehicle"] = relationship("Vehicle", back_populates="videos")


class VehicleDocument(Base, UUIDMixin, TimestampMixin):
    """Vehicle document model"""

    __tablename__ = "vehicle_documents"

    vehicle_id: Mapped[UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("vehicles.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    document_type: Mapped[str] = mapped_column(String(50), nullable=False)
    url: Mapped[str] = mapped_column(String(500), nullable=False)
    public_id: Mapped[str | None] = mapped_column(String(255), nullable=True)
    size: Mapped[int | None] = mapped_column(Integer, nullable=True)

    # Relationships
    vehicle: Mapped["Vehicle"] = relationship("Vehicle", back_populates="documents")


class VehicleFeature(Base, UUIDMixin, TimestampMixin):
    """Vehicle feature model"""

    __tablename__ = "vehicle_features"

    vehicle_id: Mapped[UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("vehicles.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    category: Mapped[str] = mapped_column(String(50), nullable=False)
    icon: Mapped[str | None] = mapped_column(String(50), nullable=True)

    # Relationships
    vehicle: Mapped["Vehicle"] = relationship("Vehicle", back_populates="vehicle_features")
