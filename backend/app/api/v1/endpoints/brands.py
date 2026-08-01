"""Brands and models endpoints"""

from uuid import UUID
from fastapi import APIRouter, Depends, status
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.base import get_db
from app.api.deps import require_inventory
from app.models.vehicle import Brand, Model, Category
from app.schemas.vehicle import BrandCreate, BrandUpdate, BrandResponse, ModelResponse, CategoryResponse
from app.core.response import success_response, message_response
from app.core.exceptions import NotFoundException, DuplicateException
from app.models.user import User

router = APIRouter()


@router.get("")
async def list_brands(db: AsyncSession = Depends(get_db)):
    """List all active brands"""
    result = await db.execute(
        select(Brand).where(Brand.is_active.is_(True)).order_by(Brand.display_order, Brand.name)
    )
    brands = result.scalars().all()
    return success_response(data=[BrandResponse.model_validate(b).model_dump() for b in brands])


@router.post("", status_code=status.HTTP_201_CREATED)
async def create_brand(
    data: BrandCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_inventory),
):
    """Create a new brand"""
    existing = await db.execute(select(Brand).where(Brand.slug == data.slug))
    if existing.scalar_one_or_none():
        raise DuplicateException("Brand with this slug already exists")

    brand = Brand(**data.model_dump())
    db.add(brand)
    await db.commit()
    return success_response(
        data=BrandResponse.model_validate(brand).model_dump(),
        message="Brand created",
    )


@router.get("/{brand_id}/models")
async def list_models(brand_id: UUID, db: AsyncSession = Depends(get_db)):
    """List models for a brand"""
    brand = await db.get(Brand, brand_id)
    if not brand:
        raise NotFoundException("Brand not found")

    result = await db.execute(
        select(Model).where(Model.brand_id == brand_id, Model.is_active.is_(True))
        .order_by(Model.name)
    )
    models = result.scalars().all()
    return success_response(data=[ModelResponse.model_validate(m).model_dump() for m in models])


@router.get("/categories")
async def list_categories(db: AsyncSession = Depends(get_db)):
    """List all active categories"""
    result = await db.execute(
        select(Category).where(Category.is_active.is_(True)).order_by(Category.display_order)
    )
    cats = result.scalars().all()
    return success_response(data=[CategoryResponse.model_validate(c).model_dump() for c in cats])
