"""Lead and CRM models"""

from datetime import datetime
from sqlalchemy import String, Text, ForeignKey, Enum as SQLEnum, JSON
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship
from typing import List
import enum
from app.db.base import Base, UUIDMixin, TimestampMixin


class LeadStatus(str, enum.Enum):
    """Lead status"""

    NEW = "new"
    CONTACTED = "contacted"
    QUALIFIED = "qualified"
    PROPOSAL = "proposal"
    NEGOTIATION = "negotiation"
    WON = "won"
    LOST = "lost"


class LeadSource(str, enum.Enum):
    """Lead source"""

    WEBSITE = "website"
    PHONE = "phone"
    EMAIL = "email"
    SOCIAL_MEDIA = "social_media"
    REFERRAL = "referral"
    WALK_IN = "walk_in"
    ADVERTISEMENT = "advertisement"
    OTHER = "other"


class LeadPriority(str, enum.Enum):
    """Lead priority"""

    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    URGENT = "urgent"


class NoteType(str, enum.Enum):
    """Lead note type"""

    CALL = "call"
    EMAIL = "email"
    MEETING = "meeting"
    SMS = "sms"
    WHATSAPP = "whatsapp"
    NOTE = "note"
    TASK = "task"


class Lead(Base, UUIDMixin, TimestampMixin):
    """Lead model for CRM"""

    __tablename__ = "leads"

    # Contact information
    first_name: Mapped[str] = mapped_column(String(100), nullable=False)
    last_name: Mapped[str] = mapped_column(String(100), nullable=False)
    email: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    phone: Mapped[str] = mapped_column(String(20), nullable=False)
    company: Mapped[str | None] = mapped_column(String(255), nullable=True)

    # Lead details
    status: Mapped[LeadStatus] = mapped_column(
        SQLEnum(LeadStatus),
        default=LeadStatus.NEW,
        nullable=False,
        index=True,
    )
    source: Mapped[LeadSource] = mapped_column(
        SQLEnum(LeadSource),
        default=LeadSource.WEBSITE,
        nullable=False,
        index=True,
    )
    priority: Mapped[LeadPriority] = mapped_column(
        SQLEnum(LeadPriority),
        default=LeadPriority.MEDIUM,
        nullable=False,
        index=True,
    )

    # Interest
    interest: Mapped[str | None] = mapped_column(Text, nullable=True)
    budget: Mapped[str | None] = mapped_column(String(100), nullable=True)
    timeline: Mapped[str | None] = mapped_column(String(100), nullable=True)

    # Assignment
    assigned_to: Mapped[UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )

    # Timeline
    contacted_at: Mapped[datetime | None] = mapped_column(nullable=True)
    qualified_at: Mapped[datetime | None] = mapped_column(nullable=True)
    won_at: Mapped[datetime | None] = mapped_column(nullable=True)
    lost_at: Mapped[datetime | None] = mapped_column(nullable=True)
    next_follow_up: Mapped[datetime | None] = mapped_column(nullable=True, index=True)

    # Additional data
    tags: Mapped[list | None] = mapped_column(JSON, nullable=True)
    custom_fields: Mapped[dict | None] = mapped_column(JSON, nullable=True)

    # Relationships
    notes: Mapped[List["LeadNote"]] = relationship(
        "LeadNote",
        back_populates="lead",
        cascade="all, delete-orphan",
        order_by="LeadNote.created_at.desc()",
    )

    @property
    def full_name(self) -> str:
        """Get lead's full name"""
        return f"{self.first_name} {self.last_name}"


class LeadNote(Base, UUIDMixin, TimestampMixin):
    """Lead note model for activity tracking"""

    __tablename__ = "lead_notes"

    lead_id: Mapped[UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("leads.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    user_id: Mapped[UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    note: Mapped[str] = mapped_column(Text, nullable=False)
    note_type: Mapped[NoteType] = mapped_column(
        SQLEnum(NoteType),
        default=NoteType.NOTE,
        nullable=False,
    )

    # Metadata
    metadata: Mapped[dict | None] = mapped_column(JSON, nullable=True)

    # Relationships
    lead: Mapped["Lead"] = relationship("Lead", back_populates="notes")
    user: Mapped["User"] = relationship("User")
