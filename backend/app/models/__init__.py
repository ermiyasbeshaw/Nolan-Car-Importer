"""SQLAlchemy models"""

from app.models.user import User, Role, Permission, UserRole
from app.models.vehicle import (
    Vehicle,
    VehicleImage,
    VehicleVideo,
    VehicleDocument,
    VehicleFeature,
    Brand,
    Model,
    Category,
)
from app.models.reservation import Reservation, Order, Payment, Invoice
from app.models.import_request import ImportRequest
from app.models.lead import Lead, LeadNote
from app.models.content import BlogPost, BlogCategory, Testimonial, Review
from app.models.notification import Notification
from app.models.audit import AuditLog
from app.models.setting import Setting
from app.models.analytics import AnalyticsEvent

__all__ = [
    "User",
    "Role",
    "Permission",
    "UserRole",
    "Vehicle",
    "VehicleImage",
    "VehicleVideo",
    "VehicleDocument",
    "VehicleFeature",
    "Brand",
    "Model",
    "Category",
    "Reservation",
    "Order",
    "Payment",
    "Invoice",
    "ImportRequest",
    "Lead",
    "LeadNote",
    "BlogPost",
    "BlogCategory",
    "Testimonial",
    "Review",
    "Notification",
    "AuditLog",
    "Setting",
    "AnalyticsEvent",
]
