"""File upload endpoints"""

from uuid import UUID
from fastapi import APIRouter, Depends, UploadFile, File, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.base import get_db
from app.api.deps import get_current_user, require_inventory
from app.models.user import User
from app.models.vehicle import Vehicle, VehicleImage
from app.schemas.user import UserResponse
from app.services.upload_service import UploadService
from app.core.response import success_response, message_response
from app.core.exceptions import NotFoundException, BadRequestException

router = APIRouter()


@router.post("/vehicles/{vehicle_id}/images", status_code=status.HTTP_201_CREATED)
async def upload_vehicle_images(
    vehicle_id: UUID,
    images: list[UploadFile] = File(..., description="Vehicle images (max 10)"),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_inventory),
):
    """Upload vehicle images (up to 10 per call)"""
    if len(images) > 10:
        raise BadRequestException("Maximum 10 images per upload")

    result = await db.execute(
        select(Vehicle).where(Vehicle.id == vehicle_id, Vehicle.deleted_at.is_(None))
    )
    vehicle = result.scalar_one_or_none()
    if not vehicle:
        raise NotFoundException("Vehicle not found")

    upload_svc = UploadService()
    uploaded = []

    # Determine starting display order
    existing_result = await db.execute(
        select(VehicleImage).where(VehicleImage.vehicle_id == vehicle_id)
    )
    existing_count = len(existing_result.scalars().all())

    for i, image in enumerate(images):
        content = await image.read()
        result_data = await upload_svc.upload_vehicle_image(
            content, str(vehicle_id), image.filename or f"image_{i}.jpg"
        )
        is_primary = existing_count == 0 and i == 0
        img = VehicleImage(
            vehicle_id=vehicle_id,
            url=result_data["url"],
            thumbnail_url=result_data["thumbnail_url"],
            public_id=result_data["public_id"],
            display_order=existing_count + i,
            is_primary=is_primary,
        )
        db.add(img)
        uploaded.append(result_data)

    await db.commit()
    return success_response(
        data={"uploaded": len(uploaded), "images": uploaded},
        message=f"{len(uploaded)} image(s) uploaded",
    )


@router.delete("/vehicles/{vehicle_id}/images/{image_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_vehicle_image(
    vehicle_id: UUID,
    image_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_inventory),
):
    """Delete a vehicle image"""
    result = await db.execute(
        select(VehicleImage).where(
            VehicleImage.id == image_id,
            VehicleImage.vehicle_id == vehicle_id,
        )
    )
    img = result.scalar_one_or_none()
    if not img:
        raise NotFoundException("Image not found")

    if img.public_id:
        upload_svc = UploadService()
        await upload_svc.delete_file(img.public_id)

    await db.delete(img)
    await db.commit()


@router.post("/vehicles/{vehicle_id}/images/{image_id}/primary")
async def set_primary_image(
    vehicle_id: UUID,
    image_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_inventory),
):
    """Set an image as the primary vehicle image"""
    # Clear all primary flags for this vehicle
    all_images_result = await db.execute(
        select(VehicleImage).where(VehicleImage.vehicle_id == vehicle_id)
    )
    for img in all_images_result.scalars().all():
        img.is_primary = img.id == image_id

    await db.commit()
    return message_response("Primary image updated")


@router.post("/users/me/avatar")
async def upload_avatar(
    avatar: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Upload current user's avatar"""
    content = await avatar.read()
    upload_svc = UploadService()
    result = await upload_svc.upload_avatar(content, str(current_user.id))

    current_user.avatar_url = result["url"]
    await db.commit()
    await db.refresh(current_user)
    return success_response(
        data={"avatar_url": result["url"]},
        message="Avatar updated",
    )
