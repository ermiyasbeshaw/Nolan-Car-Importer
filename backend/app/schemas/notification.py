"""Notification schemas"""

from datetime import datetime
from typing import Optional
from uuid import UUID
from pydantic import BaseModel, Field
from app.models.notification import NotificationType, NotificationChannel


class NotificationCreate(BaseModel):
    """Notification creation schema"""
    user_id: UUID
    title: str = Field(..., min_length=1, max_length=255)
    message: str = Field(..., min_length=1)
    notification_type: NotificationType = NotificationType.INFO
    channel: NotificationChannel = NotificationChannel.IN_APP
    action_url: Optional[str] = Field(None, max_length=500)
    metadata: Optional[dict] = None


class NotificationResponse(BaseModel):
    """Notification response"""
    id: UUID
    title: str
    message: str
    notification_type: NotificationType
    channel: NotificationChannel
    is_read: bool
    read_at: Optional[datetime]
    action_url: Optional[str]
    created_at: datetime

    model_config = {"from_attributes": True}
