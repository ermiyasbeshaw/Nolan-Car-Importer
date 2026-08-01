"""API v1 router - aggregates all endpoint routers"""

from fastapi import APIRouter
from app.api.v1.endpoints import (
    auth, users, vehicles, brands, reservations,
    import_requests, leads, blog, notifications, analytics, upload,
)

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(users.router, prefix="/users", tags=["Users"])
api_router.include_router(vehicles.router, prefix="/vehicles", tags=["Vehicles"])
api_router.include_router(brands.router, prefix="/brands", tags=["Brands & Models"])
api_router.include_router(reservations.router, prefix="/reservations", tags=["Reservations"])
api_router.include_router(import_requests.router, prefix="/import-requests", tags=["Import Requests"])
api_router.include_router(leads.router, prefix="/leads", tags=["CRM - Leads"])
api_router.include_router(blog.router, prefix="/blog", tags=["Blog"])
api_router.include_router(notifications.router, prefix="/notifications", tags=["Notifications"])
api_router.include_router(analytics.router, prefix="/analytics", tags=["Analytics"])
api_router.include_router(upload.router, prefix="/uploads", tags=["File Upload"])
