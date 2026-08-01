"""Standard API response schemas"""

from typing import Any, Generic, Optional, TypeVar
from pydantic import BaseModel, Field

T = TypeVar("T")


class SuccessResponse(BaseModel, Generic[T]):
    """Standard success response"""

    success: bool = Field(default=True, description="Response status")
    data: T = Field(..., description="Response data")
    message: Optional[str] = Field(default=None, description="Optional message")


class ErrorDetail(BaseModel):
    """Error detail model"""

    code: str = Field(..., description="Error code")
    message: str = Field(..., description="Error message")
    details: Optional[dict[str, Any]] = Field(default=None, description="Additional details")


class ErrorResponse(BaseModel):
    """Standard error response"""

    success: bool = Field(default=False, description="Response status")
    error: ErrorDetail = Field(..., description="Error information")


class PaginationMeta(BaseModel):
    """Pagination metadata"""

    total: int = Field(..., description="Total number of items")
    page: int = Field(..., description="Current page number")
    per_page: int = Field(..., description="Items per page")
    total_pages: int = Field(..., description="Total number of pages")


class PaginatedResponse(BaseModel, Generic[T]):
    """Paginated response with items and metadata"""

    success: bool = Field(default=True, description="Response status")
    data: dict[str, Any] = Field(
        ...,
        description="Response data with items and pagination",
    )

    @classmethod
    def create(
        cls,
        items: list[T],
        total: int,
        page: int,
        per_page: int,
    ) -> "PaginatedResponse[T]":
        """
        Create a paginated response
        
        Args:
            items: List of items for current page
            total: Total number of items
            page: Current page number
            per_page: Items per page
            
        Returns:
            PaginatedResponse instance
        """
        total_pages = (total + per_page - 1) // per_page

        return cls(
            data={
                "items": items,
                "total": total,
                "page": page,
                "per_page": per_page,
                "total_pages": total_pages,
            }
        )


class MessageResponse(BaseModel):
    """Simple message response"""

    success: bool = Field(default=True, description="Response status")
    message: str = Field(..., description="Response message")


def success_response(
    data: Any,
    message: Optional[str] = None,
) -> dict[str, Any]:
    """
    Create a success response
    
    Args:
        data: Response data
        message: Optional message
        
    Returns:
        Formatted success response
    """
    response = {
        "success": True,
        "data": data,
    }

    if message:
        response["message"] = message

    return response


def error_response(
    code: str,
    message: str,
    details: Optional[dict[str, Any]] = None,
) -> dict[str, Any]:
    """
    Create an error response
    
    Args:
        code: Error code
        message: Error message
        details: Additional error details
        
    Returns:
        Formatted error response
    """
    return {
        "success": False,
        "error": {
            "code": code,
            "message": message,
            "details": details or {},
        },
    }


def paginated_response(
    items: list[Any],
    total: int,
    page: int,
    per_page: int,
) -> dict[str, Any]:
    """
    Create a paginated response
    
    Args:
        items: List of items
        total: Total number of items
        page: Current page
        per_page: Items per page
        
    Returns:
        Formatted paginated response
    """
    total_pages = (total + per_page - 1) // per_page

    return {
        "success": True,
        "data": {
            "items": items,
            "total": total,
            "page": page,
            "per_page": per_page,
            "total_pages": total_pages,
        },
    }


def message_response(message: str) -> dict[str, Any]:
    """
    Create a simple message response
    
    Args:
        message: Response message
        
    Returns:
        Formatted message response
    """
    return {
        "success": True,
        "message": message,
    }
