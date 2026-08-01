"""Custom exceptions for the application"""

from typing import Any, Optional


class AppException(Exception):
    """Base exception class for application errors"""

    def __init__(
        self,
        message: str,
        code: str = "APP_ERROR",
        status_code: int = 500,
        details: Optional[dict[str, Any]] = None,
    ):
        self.message = message
        self.code = code
        self.status_code = status_code
        self.details = details or {}
        super().__init__(self.message)


class NotFoundException(AppException):
    """Resource not found exception"""

    def __init__(self, message: str = "Resource not found", details: Optional[dict] = None):
        super().__init__(
            message=message,
            code="NOT_FOUND",
            status_code=404,
            details=details,
        )


class UnauthorizedException(AppException):
    """Unauthorized access exception"""

    def __init__(self, message: str = "Unauthorized", details: Optional[dict] = None):
        super().__init__(
            message=message,
            code="UNAUTHORIZED",
            status_code=401,
            details=details,
        )


class ForbiddenException(AppException):
    """Forbidden access exception"""

    def __init__(
        self, message: str = "Insufficient permissions", details: Optional[dict] = None
    ):
        super().__init__(
            message=message,
            code="FORBIDDEN",
            status_code=403,
            details=details,
        )


class ValidationException(AppException):
    """Validation error exception"""

    def __init__(self, message: str = "Validation error", details: Optional[dict] = None):
        super().__init__(
            message=message,
            code="VALIDATION_ERROR",
            status_code=422,
            details=details,
        )


class DuplicateException(AppException):
    """Duplicate resource exception"""

    def __init__(self, message: str = "Resource already exists", details: Optional[dict] = None):
        super().__init__(
            message=message,
            code="DUPLICATE_ERROR",
            status_code=409,
            details=details,
        )


class BadRequestException(AppException):
    """Bad request exception"""

    def __init__(self, message: str = "Bad request", details: Optional[dict] = None):
        super().__init__(
            message=message,
            code="BAD_REQUEST",
            status_code=400,
            details=details,
        )


class RateLimitException(AppException):
    """Rate limit exceeded exception"""

    def __init__(
        self, message: str = "Rate limit exceeded", details: Optional[dict] = None
    ):
        super().__init__(
            message=message,
            code="RATE_LIMIT_EXCEEDED",
            status_code=429,
            details=details,
        )


class ServiceUnavailableException(AppException):
    """Service unavailable exception"""

    def __init__(
        self, message: str = "Service temporarily unavailable", details: Optional[dict] = None
    ):
        super().__init__(
            message=message,
            code="SERVICE_UNAVAILABLE",
            status_code=503,
            details=details,
        )


class InvalidCredentialsException(UnauthorizedException):
    """Invalid credentials exception"""

    def __init__(self, message: str = "Invalid email or password"):
        super().__init__(
            message=message,
            details={"code": "INVALID_CREDENTIALS"},
        )


class EmailAlreadyExistsException(DuplicateException):
    """Email already exists exception"""

    def __init__(self, message: str = "Email address already registered"):
        super().__init__(
            message=message,
            details={"field": "email"},
        )


class TokenExpiredException(UnauthorizedException):
    """Token expired exception"""

    def __init__(self, message: str = "Token has expired"):
        super().__init__(
            message=message,
            details={"code": "TOKEN_EXPIRED"},
        )


class InvalidTokenException(UnauthorizedException):
    """Invalid token exception"""

    def __init__(self, message: str = "Invalid token"):
        super().__init__(
            message=message,
            details={"code": "INVALID_TOKEN"},
        )
