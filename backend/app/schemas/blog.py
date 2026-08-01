"""Blog schemas"""

from datetime import datetime
from typing import Optional, List
from uuid import UUID
from pydantic import BaseModel, Field
from app.models.content import PostStatus


class BlogCategoryCreate(BaseModel):
    """Blog category creation"""
    name: str = Field(..., min_length=1, max_length=100)
    slug: str = Field(..., min_length=1, max_length=100)
    description: Optional[str] = None
    display_order: int = 0


class BlogCategoryResponse(BaseModel):
    """Blog category response"""
    id: UUID
    name: str
    slug: str
    description: Optional[str]
    is_active: bool
    display_order: int

    model_config = {"from_attributes": True}


class BlogPostCreate(BaseModel):
    """Blog post creation schema"""
    title: str = Field(..., min_length=1, max_length=255)
    slug: str = Field(..., min_length=1, max_length=255)
    content: str = Field(..., min_length=1)
    excerpt: Optional[str] = None
    category_id: UUID
    featured_image: Optional[str] = None
    featured_image_alt: Optional[str] = Field(None, max_length=255)
    seo_title: Optional[str] = Field(None, max_length=255)
    seo_description: Optional[str] = None
    tags: Optional[str] = Field(None, max_length=500)
    status: PostStatus = PostStatus.DRAFT
    is_featured: bool = False


class BlogPostUpdate(BaseModel):
    """Blog post update schema"""
    title: Optional[str] = Field(None, min_length=1, max_length=255)
    content: Optional[str] = Field(None, min_length=1)
    excerpt: Optional[str] = None
    category_id: Optional[UUID] = None
    featured_image: Optional[str] = None
    seo_title: Optional[str] = Field(None, max_length=255)
    seo_description: Optional[str] = None
    tags: Optional[str] = Field(None, max_length=500)
    status: Optional[PostStatus] = None
    is_featured: Optional[bool] = None


class BlogPostResponse(BaseModel):
    """Blog post response"""
    id: UUID
    title: str
    slug: str
    excerpt: Optional[str]
    content: str
    category: BlogCategoryResponse
    featured_image: Optional[str]
    seo_title: Optional[str]
    seo_description: Optional[str]
    tags: Optional[str]
    status: PostStatus
    is_featured: bool
    views_count: int
    read_time: Optional[int]
    published_at: Optional[datetime]
    created_at: datetime

    model_config = {"from_attributes": True}


class BlogPostListResponse(BaseModel):
    """Blog post list item"""
    id: UUID
    title: str
    slug: str
    excerpt: Optional[str]
    category: BlogCategoryResponse
    featured_image: Optional[str]
    status: PostStatus
    is_featured: bool
    views_count: int
    published_at: Optional[datetime]
    created_at: datetime

    model_config = {"from_attributes": True}
