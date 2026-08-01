"""Blog CMS endpoints"""

from typing import Optional
from uuid import UUID
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.base import get_db
from app.api.deps import get_current_user, require_role
from app.models.content import PostStatus
from app.schemas.blog import (
    BlogCategoryCreate, BlogCategoryResponse,
    BlogPostCreate, BlogPostUpdate, BlogPostResponse, BlogPostListResponse,
)
from app.services.blog_service import BlogService
from app.core.response import success_response, paginated_response, message_response
from app.models.user import User

# Only marketing managers and admins can manage blog
require_editor = require_role("marketing_manager", "general_manager", "system_administrator")

router = APIRouter()


# ---- Categories ----

@router.get("/categories")
async def list_categories(db: AsyncSession = Depends(get_db)):
    """List blog categories (public)"""
    service = BlogService(db)
    cats = await service.list_categories()
    return success_response(data=[BlogCategoryResponse.model_validate(c).model_dump() for c in cats])


@router.post("/categories", status_code=status.HTTP_201_CREATED)
async def create_category(
    data: BlogCategoryCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_editor),
):
    """Create blog category"""
    service = BlogService(db)
    cat = await service.create_category(data)
    await db.commit()
    return success_response(data=BlogCategoryResponse.model_validate(cat).model_dump())


# ---- Posts ----

@router.get("/posts")
async def list_posts(
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    category_id: Optional[UUID] = None,
    is_featured: Optional[bool] = None,
    search: Optional[str] = Query(None, max_length=200),
    db: AsyncSession = Depends(get_db),
):
    """List published blog posts (public)"""
    service = BlogService(db)
    posts, total = await service.list_posts(
        page, per_page, category_id=category_id,
        is_featured=is_featured, search=search, public_only=True,
    )
    items = [BlogPostListResponse.model_validate(p).model_dump() for p in posts]
    return paginated_response(items, total, page, per_page)


@router.get("/posts/admin")
async def list_posts_admin(
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    status_filter: Optional[PostStatus] = Query(None, alias="status"),
    category_id: Optional[UUID] = None,
    search: Optional[str] = Query(None, max_length=200),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_editor),
):
    """List all posts with all statuses (admin/editor)"""
    service = BlogService(db)
    posts, total = await service.list_posts(
        page, per_page, status=status_filter,
        category_id=category_id, search=search,
    )
    items = [BlogPostListResponse.model_validate(p).model_dump() for p in posts]
    return paginated_response(items, total, page, per_page)


@router.post("/posts", status_code=status.HTTP_201_CREATED)
async def create_post(
    data: BlogPostCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_editor),
):
    """Create blog post"""
    service = BlogService(db)
    post = await service.create_post(current_user.id, data)
    await db.commit()
    return success_response(
        data=BlogPostResponse.model_validate(post).model_dump(),
        message="Post created",
    )


@router.get("/posts/{slug}")
async def get_post(slug: str, db: AsyncSession = Depends(get_db)):
    """Get published blog post by slug (public)"""
    service = BlogService(db)
    post = await service.get_post_by_slug(slug)
    await db.commit()
    return success_response(data=BlogPostResponse.model_validate(post).model_dump())


@router.put("/posts/{post_id}")
async def update_post(
    post_id: UUID,
    data: BlogPostUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_editor),
):
    """Update blog post"""
    service = BlogService(db)
    post = await service.update_post(post_id, data)
    await db.commit()
    return success_response(
        data=BlogPostResponse.model_validate(post).model_dump(),
        message="Post updated",
    )


@router.delete("/posts/{post_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_post(
    post_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_editor),
):
    """Delete blog post"""
    service = BlogService(db)
    await service.delete_post(post_id)
    await db.commit()
