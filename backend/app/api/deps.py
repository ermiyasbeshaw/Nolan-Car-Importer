"""API dependencies"""

from typing import AsyncGenerator
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.base import get_db
from app.core.security import decode_token
from app.core.exceptions import UnauthorizedException, ForbiddenException
from app.models.user import User
from app.repositories.user_repository import UserRepository

# Security scheme
security = HTTPBearer(auto_error=False)


async def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(security),
    db: AsyncSession = Depends(get_db),
) -> User:
    """
    Get current authenticated user
    
    Args:
        credentials: Bearer token credentials
        db: Database session
        
    Returns:
        Current user
        
    Raises:
        UnauthorizedException: If token is invalid or user not found
    """
    if not credentials:
        raise UnauthorizedException("Authentication required")

    token = credentials.credentials
    payload = decode_token(token)

    if not payload:
        raise UnauthorizedException("Invalid token")

    if payload.get("type") != "access":
        raise UnauthorizedException("Invalid token type")

    user_id = payload.get("sub")
    if not user_id:
        raise UnauthorizedException("Invalid token payload")

    user_repo = UserRepository(db)
    user = await user_repo.get_by_id(user_id)

    if not user:
        raise UnauthorizedException("User not found")

    if not user.is_active:
        raise UnauthorizedException("User account is inactive")

    if user.is_deleted:
        raise UnauthorizedException("User account is deleted")

    return user



async def get_current_active_user(
    current_user: User = Depends(get_current_user),
) -> User:
    """
    Get current active user
    
    Args:
        current_user: Current user from token
        
    Returns:
        Current active user
        
    Raises:
        ForbiddenException: If user is not active
    """
    if not current_user.is_active:
        raise ForbiddenException("User account is not active")

    return current_user


def require_role(*roles: str):
    """
    Dependency factory for role-based access control
    
    Args:
        roles: Required roles
        
    Returns:
        Dependency function
    """

    async def role_checker(current_user: User = Depends(get_current_active_user)) -> User:
        """Check if user has required role"""
        if not any(current_user.has_role(role) for role in roles):
            raise ForbiddenException(
                f"Insufficient permissions. Required roles: {', '.join(roles)}"
            )
        return current_user

    return role_checker


def require_permission(*permissions: str):
    """
    Dependency factory for permission-based access control
    
    Args:
        permissions: Required permissions
        
    Returns:
        Dependency function
    """

    async def permission_checker(
        current_user: User = Depends(get_current_active_user)
    ) -> User:
        """Check if user has required permission"""
        if not any(current_user.has_permission(perm) for perm in permissions):
            raise ForbiddenException(
                f"Insufficient permissions. Required: {', '.join(permissions)}"
            )
        return current_user

    return permission_checker


# Role-based dependencies
require_admin = require_role("system_administrator", "general_manager")
require_sales = require_role("sales_agent", "general_manager", "system_administrator")
require_inventory = require_role(
    "inventory_manager", "general_manager", "system_administrator"
)
require_finance = require_role("finance_officer", "general_manager", "system_administrator")
