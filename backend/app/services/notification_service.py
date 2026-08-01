"""Notification service"""

from typing import List, Tuple
from uuid import UUID
from datetime import datetime
from sqlalchemy import select, func, and_
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.notification import Notification, NotificationChannel, NotificationType
from app.schemas.notification import NotificationCreate
from app.core.exceptions import NotFoundException


class NotificationService:
    """Notification service"""

    def __init__(self, db: AsyncSession):
        self.db = db

    async def create_notification(self, data: NotificationCreate) -> Notification:
        """Create in-app notification"""
        notif = Notification(**data.model_dump())
        self.db.add(notif)
        await self.db.flush()
        await self.db.refresh(notif)
        return notif

    async def get_user_notifications(
        self, user_id: UUID, page: int = 1, per_page: int = 20,
        unread_only: bool = False,
    ) -> Tuple[List[Notification], int]:
        """Get notifications for a user"""
        query = select(Notification).where(Notification.user_id == user_id)
        count_q = select(func.count(Notification.id)).where(Notification.user_id == user_id)

        if unread_only:
            query = query.where(Notification.is_read.is_(False))
            count_q = count_q.where(Notification.is_read.is_(False))

        query = query.order_by(Notification.created_at.desc())
        query = query.offset((page - 1) * per_page).limit(per_page)

        total = (await self.db.execute(count_q)).scalar_one()
        items = list((await self.db.execute(query)).scalars().all())
        return items, total

    async def mark_as_read(self, notification_id: UUID, user_id: UUID) -> Notification:
        """Mark notification as read"""
        result = await self.db.execute(
            select(Notification).where(
                Notification.id == notification_id,
                Notification.user_id == user_id,
            )
        )
        notif = result.scalar_one_or_none()
        if not notif:
            raise NotFoundException("Notification not found")

        notif.is_read = True
        notif.read_at = datetime.utcnow()
        await self.db.flush()
        return notif

    async def mark_all_read(self, user_id: UUID) -> int:
        """Mark all notifications as read for a user"""
        result = await self.db.execute(
            select(Notification).where(
                Notification.user_id == user_id,
                Notification.is_read.is_(False),
            )
        )
        notifications = result.scalars().all()
        now = datetime.utcnow()
        count = 0
        for notif in notifications:
            notif.is_read = True
            notif.read_at = now
            count += 1
        await self.db.flush()
        return count

    async def get_unread_count(self, user_id: UUID) -> int:
        """Get unread notification count"""
        result = await self.db.execute(
            select(func.count(Notification.id)).where(
                Notification.user_id == user_id,
                Notification.is_read.is_(False),
            )
        )
        return result.scalar_one()
