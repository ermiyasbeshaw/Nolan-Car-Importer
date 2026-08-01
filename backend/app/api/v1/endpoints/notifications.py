"""Notification endpoints"""

from uuid import UUID
from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.base import get_db
from app.api.deps import get_current_user
from app.schemas.notification import NotificationResponse
from app.services.notification_service import NotificationService
from app.core.response import success_response, paginated_response, message_response
from app.models.user import User

router = APIRouter()


@router.get("")
async def list_notifications(
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    unread_only: bool = False,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get user notifications"""
    service = NotificationService(db)
    notifications, total = await service.get_user_notifications(
        current_user.id, page, per_page, unread_only
    )
    items = [NotificationResponse.model_validate(n).model_dump() for n in notifications]
    return paginated_response(items, total, page, per_page)


@router.get("/unread-count")
async def get_unread_count(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get unread notification count"""
    service = NotificationService(db)
    count = await service.get_unread_count(current_user.id)
    return success_response(data={"count": count})


@router.patch("/{notification_id}/read")
async def mark_as_read(
    notification_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Mark notification as read"""
    service = NotificationService(db)
    notif = await service.mark_as_read(notification_id, current_user.id)
    await db.commit()
    return success_response(data=NotificationResponse.model_validate(notif).model_dump())


@router.post("/read-all")
async def mark_all_read(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Mark all notifications as read"""
    service = NotificationService(db)
    count = await service.mark_all_read(current_user.id)
    await db.commit()
    return message_response(f"{count} notification(s) marked as read")
