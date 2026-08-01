"""Common schemas"""

from typing import Generic, TypeVar, List
from pydantic import BaseModel, Field

T = TypeVar("T")


class PaginationParams(BaseModel):
    """Pagination parameters"""

    page: int = Field(default=1, ge=1, description="Page number")
    per_page: int = Field(default=20, ge=1, le=100, description="Items per page")


class PaginatedResponse(BaseModel, Generic[T]):
    """Paginated response schema"""

    items: List[T] = Field(description="List of items")
    total: int = Field(description="Total number of items")
    page: int = Field(description="Current page")
    per_page: int = Field(description="Items per page")
    total_pages: int = Field(description="Total pages")

    class Config:
        from_attributes = True


class MessageResponse(BaseModel):
    """Simple message response"""

    message: str = Field(description="Response message")


class IDResponse(BaseModel):
    """ID response"""

    id: str = Field(description="Resource ID")
