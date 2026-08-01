"""Pydantic schemas for API request/response validation"""

from app.schemas.user import (
    UserCreate, UserUpdate, UserResponse, UserListResponse,
    TokenResponse, RoleResponse, ChangePasswordRequest,
)
from app.schemas.auth import (
    LoginRequest, RegisterRequest, LoginResponse,
    GoogleAuthRequest, ForgotPasswordRequest, ResetPasswordRequest,
)
from app.schemas.vehicle import (
    VehicleCreate, VehicleUpdate, VehicleResponse, VehicleListResponse,
    VehicleFilterParams, BrandCreate, BrandUpdate, BrandResponse,
    ModelResponse, CategoryResponse, VehicleImageResponse, VehicleFeatureResponse,
)
from app.schemas.reservation import (
    ReservationCreate, ReservationStatusUpdate, ReservationResponse,
    ReservationDetailResponse, OrderResponse, PaymentCreate,
    PaymentResponse, InvoiceResponse,
)
from app.schemas.import_request import (
    ImportRequestCreate, ImportRequestUpdate, ImportRequestResponse,
)
from app.schemas.lead import (
    LeadCreate, LeadUpdate, LeadNoteCreate, LeadResponse,
    LeadDetailResponse, LeadNoteResponse,
)
from app.schemas.blog import (
    BlogCategoryCreate, BlogCategoryResponse, BlogPostCreate,
    BlogPostUpdate, BlogPostResponse, BlogPostListResponse,
)
from app.schemas.notification import NotificationCreate, NotificationResponse
from app.schemas.common import PaginationParams, PaginatedResponse, MessageResponse

__all__ = [
    "UserCreate", "UserUpdate", "UserResponse", "UserListResponse",
    "TokenResponse", "RoleResponse", "ChangePasswordRequest",
    "LoginRequest", "RegisterRequest", "LoginResponse",
    "GoogleAuthRequest", "ForgotPasswordRequest", "ResetPasswordRequest",
    "VehicleCreate", "VehicleUpdate", "VehicleResponse", "VehicleListResponse",
    "VehicleFilterParams", "BrandCreate", "BrandUpdate", "BrandResponse",
    "ModelResponse", "CategoryResponse", "VehicleImageResponse",
    "ReservationCreate", "ReservationStatusUpdate", "ReservationResponse",
    "ReservationDetailResponse", "OrderResponse", "PaymentCreate",
    "PaymentResponse", "InvoiceResponse",
    "ImportRequestCreate", "ImportRequestUpdate", "ImportRequestResponse",
    "LeadCreate", "LeadUpdate", "LeadNoteCreate", "LeadResponse",
    "LeadDetailResponse", "LeadNoteResponse",
    "BlogCategoryCreate", "BlogCategoryResponse", "BlogPostCreate",
    "BlogPostUpdate", "BlogPostResponse", "BlogPostListResponse",
    "NotificationCreate", "NotificationResponse",
    "PaginationParams", "PaginatedResponse", "MessageResponse",
]
