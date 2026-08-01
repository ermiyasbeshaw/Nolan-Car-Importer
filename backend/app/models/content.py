"""Content models (Blog, Testimonials, Reviews)"""

from datetime import datetime
from sqlalchemy import String, Text, Boolean, Integer, ForeignKey, Enum as SQLEnum
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship
from typing import List
import enum
from app.db.base import Base, UUIDMixin, TimestampMixin, SoftDeleteMixin


class PostStatus(str, enum.Enum):
    """Blog post status"""

    DRAFT = "draft"
    PUBLISHED = "published"
    SCHEDULED = "scheduled"
    ARCHIVED = "archived"


class BlogCategory(Base, UUIDMixin, TimestampMixin):
    """Blog category model"""

    __tablename__ = "blog_categories"

    name: Mapped[str] = mapped_column(String(100), unique=True, nullable=False, index=True)
    slug: Mapped[str] = mapped_column(String(100), unique=True, nullable=False, index=True)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    # Relationships
    posts: Mapped[List["BlogPost"]] = relationship("BlogPost", back_populates="category")


class BlogPost(Base, UUIDMixin, TimestampMixin, SoftDeleteMixin):
    """Blog post model"""

    __tablename__ = "blog_posts"

    # Basic information
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    slug: Mapped[str] = mapped_column(String(255), unique=True, nullable=False, index=True)
    excerpt: Mapped[str | None] = mapped_column(Text, nullable=True)
    content: Mapped[str] = mapped_column(Text, nullable=False)

    # Category
    category_id: Mapped[UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("blog_categories.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )

    # Author
    author_id: Mapped[UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    # Media
    featured_image: Mapped[str | None] = mapped_column(String(500), nullable=True)
    featured_image_alt: Mapped[str | None] = mapped_column(String(255), nullable=True)

    # SEO
    seo_title: Mapped[str | None] = mapped_column(String(255), nullable=True)
    seo_description: Mapped[str | None] = mapped_column(Text, nullable=True)
    tags: Mapped[str | None] = mapped_column(String(500), nullable=True)

    # Status
    status: Mapped[PostStatus] = mapped_column(
        SQLEnum(PostStatus),
        default=PostStatus.DRAFT,
        nullable=False,
        index=True,
    )
    is_featured: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False, index=True)

    # Publishing
    published_at: Mapped[datetime | None] = mapped_column(nullable=True, index=True)
    scheduled_at: Mapped[datetime | None] = mapped_column(nullable=True)

    # Analytics
    views_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    read_time: Mapped[int | None] = mapped_column(Integer, nullable=True)

    # Relationships
    category: Mapped["BlogCategory"] = relationship("BlogCategory", back_populates="posts")
    author: Mapped["User"] = relationship("User")


class Testimonial(Base, UUIDMixin, TimestampMixin):
    """Testimonial model"""

    __tablename__ = "testimonials"

    # Customer information
    customer_name: Mapped[str] = mapped_column(String(255), nullable=False)
    customer_title: Mapped[str | None] = mapped_column(String(100), nullable=True)
    customer_company: Mapped[str | None] = mapped_column(String(255), nullable=True)
    customer_photo: Mapped[str | None] = mapped_column(String(500), nullable=True)

    # Testimonial content
    content: Mapped[str] = mapped_column(Text, nullable=False)
    rating: Mapped[int] = mapped_column(Integer, nullable=False)

    # Status
    is_approved: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    is_featured: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    # Metadata
    approved_at: Mapped[datetime | None] = mapped_column(nullable=True)
    approved_by: Mapped[UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True,
    )


class Review(Base, UUIDMixin, TimestampMixin):
    """Vehicle review model"""

    __tablename__ = "reviews"

    vehicle_id: Mapped[UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("vehicles.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    user_id: Mapped[UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    # Review content
    title: Mapped[str | None] = mapped_column(String(255), nullable=True)
    content: Mapped[str] = mapped_column(Text, nullable=False)
    rating: Mapped[int] = mapped_column(Integer, nullable=False)

    # Status
    is_approved: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    is_verified_purchase: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    # Metadata
    approved_at: Mapped[datetime | None] = mapped_column(nullable=True)
    approved_by: Mapped[UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True,
    )

    # Helpful votes
    helpful_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    not_helpful_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    # Relationships
    vehicle: Mapped["Vehicle"] = relationship("Vehicle", back_populates="reviews")
    user: Mapped["User"] = relationship(
        "User",
        back_populates="reviews",
        foreign_keys=[user_id],
    )
