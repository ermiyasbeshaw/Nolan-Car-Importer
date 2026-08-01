"""Blog CMS service"""

from datetime import datetime
from typing import List, Tuple
from uuid import UUID
from sqlalchemy import select, func, and_, or_
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from app.models.content import BlogPost, BlogCategory, PostStatus
from app.schemas.blog import BlogPostCreate, BlogPostUpdate, BlogCategoryCreate
from app.core.exceptions import NotFoundException, DuplicateException


class BlogService:
    """Blog CMS service"""

    def __init__(self, db: AsyncSession):
        self.db = db

    # --------------- Categories ---------------

    async def create_category(self, data: BlogCategoryCreate) -> BlogCategory:
        """Create blog category"""
        existing = await self.db.execute(
            select(BlogCategory).where(BlogCategory.slug == data.slug)
        )
        if existing.scalar_one_or_none():
            raise DuplicateException("Category with this slug already exists")

        cat = BlogCategory(**data.model_dump())
        self.db.add(cat)
        await self.db.flush()
        await self.db.refresh(cat)
        return cat

    async def list_categories(self) -> List[BlogCategory]:
        """Get all active categories"""
        result = await self.db.execute(
            select(BlogCategory)
            .where(BlogCategory.is_active.is_(True))
            .order_by(BlogCategory.display_order)
        )
        return list(result.scalars().all())

    # --------------- Posts ---------------

    async def create_post(
        self, author_id: UUID, data: BlogPostCreate
    ) -> BlogPost:
        """Create blog post"""
        # Check slug uniqueness
        existing = await self.db.execute(
            select(BlogPost).where(BlogPost.slug == data.slug)
        )
        if existing.scalar_one_or_none():
            raise DuplicateException("Post with this slug already exists")

        # Validate category
        cat = await self.db.get(BlogCategory, data.category_id)
        if not cat:
            raise NotFoundException("Blog category not found")

        post_data = data.model_dump()
        published_at = None
        if data.status == PostStatus.PUBLISHED:
            published_at = datetime.utcnow()

        post = BlogPost(
            **post_data,
            author_id=author_id,
            published_at=published_at,
        )
        self.db.add(post)
        await self.db.flush()
        await self.db.refresh(post)
        return post

    async def get_post(self, post_id: UUID) -> BlogPost:
        """Get post by ID"""
        result = await self.db.execute(
            select(BlogPost)
            .options(selectinload(BlogPost.category))
            .where(BlogPost.id == post_id, BlogPost.deleted_at.is_(None))
        )
        post = result.scalar_one_or_none()
        if not post:
            raise NotFoundException("Post not found")
        return post

    async def get_post_by_slug(self, slug: str) -> BlogPost:
        """Get published post by slug"""
        result = await self.db.execute(
            select(BlogPost)
            .options(selectinload(BlogPost.category))
            .where(
                BlogPost.slug == slug,
                BlogPost.status == PostStatus.PUBLISHED,
                BlogPost.deleted_at.is_(None),
            )
        )
        post = result.scalar_one_or_none()
        if not post:
            raise NotFoundException("Post not found")
        post.views_count += 1
        await self.db.flush()
        return post

    async def list_posts(
        self, page: int, per_page: int,
        status: PostStatus | None = None,
        category_id: UUID | None = None,
        is_featured: bool | None = None,
        search: str | None = None,
        public_only: bool = False,
    ) -> Tuple[List[BlogPost], int]:
        """List blog posts"""
        query = select(BlogPost).options(selectinload(BlogPost.category))
        count_q = select(func.count(BlogPost.id))

        base_filter = [BlogPost.deleted_at.is_(None)]
        if public_only:
            base_filter.append(BlogPost.status == PostStatus.PUBLISHED)
        elif status:
            base_filter.append(BlogPost.status == status)

        if category_id:
            base_filter.append(BlogPost.category_id == category_id)
        if is_featured is not None:
            base_filter.append(BlogPost.is_featured == is_featured)
        if search:
            term = f"%{search}%"
            base_filter.append(or_(BlogPost.title.ilike(term), BlogPost.excerpt.ilike(term)))

        query = query.where(and_(*base_filter))
        count_q = count_q.where(and_(*base_filter))
        query = query.order_by(BlogPost.created_at.desc())
        query = query.offset((page - 1) * per_page).limit(per_page)

        total = (await self.db.execute(count_q)).scalar_one()
        items = list((await self.db.execute(query)).scalars().all())
        return items, total

    async def update_post(self, post_id: UUID, data: BlogPostUpdate) -> BlogPost:
        """Update blog post"""
        post = await self.get_post(post_id)
        update_data = data.model_dump(exclude_unset=True)

        if "status" in update_data:
            if update_data["status"] == PostStatus.PUBLISHED and not post.published_at:
                post.published_at = datetime.utcnow()

        for key, value in update_data.items():
            setattr(post, key, value)

        await self.db.flush()
        return post

    async def delete_post(self, post_id: UUID) -> None:
        """Soft delete blog post"""
        post = await self.get_post(post_id)
        post.soft_delete()
        await self.db.flush()
