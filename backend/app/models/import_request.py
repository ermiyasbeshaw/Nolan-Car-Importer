"""Import request model"""

from datetime import datetime
from decimal import Decimal
from sqlalchemy import String, Text, Numeric, ForeignKey, Enum as SQLEnum, JSON, Integer
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship
import enum
from app.db.base import Base, UUIDMixin, TimestampMixin


class ImportRequestStatus(str, enum.Enum):
    """Import request status"""

    PENDING = "pending"
    REVIEWING = "reviewing"
    QUOTED = "quoted"
    APPROVED = "approved"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    CANCELLED = "cancelled"
    REJECTED = "rejected"


class ImportRequest(Base, UUIDMixin, TimestampMixin):
    """Import request model for custom vehicle imports"""

    __tablename__ = "import_requests"

    user_id: Mapped[UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    request_number: Mapped[str] = mapped_column(
        String(50),
        unique=True,
        nullable=False,
        index=True,
    )
    status: Mapped[ImportRequestStatus] = mapped_column(
        SQLEnum(ImportRequestStatus),
        default=ImportRequestStatus.PENDING,
        nullable=False,
        index=True,
    )

    # Vehicle details
    brand: Mapped[str] = mapped_column(String(100), nullable=False)
    model: Mapped[str] = mapped_column(String(100), nullable=False)
    year: Mapped[int] = mapped_column(Integer, nullable=False)
    budget: Mapped[Decimal] = mapped_column(Numeric(12, 2), nullable=False)
    currency: Mapped[str] = mapped_column(String(3), default="USD", nullable=False)

    # Specifications
    specifications: Mapped[dict] = mapped_column(JSON, nullable=False)
    additional_notes: Mapped[str | None] = mapped_column(Text, nullable=True)

    # Customer contact preferences
    preferred_contact: Mapped[str | None] = mapped_column(String(20), nullable=True)

    # Admin response
    admin_response: Mapped[str | None] = mapped_column(Text, nullable=True)
    quoted_price: Mapped[Decimal | None] = mapped_column(Numeric(12, 2), nullable=True)
    quoted_currency: Mapped[str] = mapped_column(String(3), default="USD", nullable=False)
    estimated_delivery: Mapped[str | None] = mapped_column(String(100), nullable=True)

    # Assignment
    assigned_to: Mapped[UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True,
    )

    # Timeline
    reviewed_at: Mapped[datetime | None] = mapped_column(nullable=True)
    quoted_at: Mapped[datetime | None] = mapped_column(nullable=True)
    approved_at: Mapped[datetime | None] = mapped_column(nullable=True)
    completed_at: Mapped[datetime | None] = mapped_column(nullable=True)
    cancelled_at: Mapped[datetime | None] = mapped_column(nullable=True)

    # Metadata
    metadata: Mapped[dict | None] = mapped_column(JSON, nullable=True)

    # Relationships
    user: Mapped["User"] = relationship(
        "User",
        back_populates="import_requests",
        foreign_keys=[user_id],
    )
