"""User endpoints"""

from typing import Optional
from uuid import UUID
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.base import get_db
from app.api.deps import get_current_user, require_admin
from app.schemas.user import UserUpdate, UserResponse, UserListResponse, ChangePasswordRequest
from app.services.user_service import UserService
from app.core.response import success_response, paginated_response, message_response
from app.models.user import User

router = APIRouter()


@router.get("/me")
async def get_profile(current_user: User = Depends(get_current_user)):
    """Get current user profile"""
    return success_response(data=UserResponse.model_validate(current_user).model_dump())


@router.put("/me")
async def update_profile(
    data: UserUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Update current user profile"""
    service = UserService(db)
    user = await service.update_profile(current_user.id, data)
    await db.commit()
    return success_response(
        data=UserResponse.model_validate(user).model_dump(),
        message="Profile updated successfully",
    )


@router.put("/me/password")
async def change_password(
    data: ChangePasswordRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Change current user password"""
    service = UserService(db)
    await service.change_password(current_user.id, data.current_password, data.new_password)
    await db.commit()
    return message_response("Password changed successfully")


@router.get("")
async def list_users(
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    role: Optional[str] = None,
    is_active: Optional[bool] = None,
    search: Optional[str] = Query(None, max_length=200),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    """List all users (admin only)"""
    service = UserService(db)
    users, total = await service.list_users(page, per_page, role, is_active, search)
    items = [UserListResponse.model_validate(u).model_dump() for u in users]
    return paginated_response(items, total, page, per_page)


@router.get("/{user_id}")
async def get_user(
    user_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    """Get user by ID (admin only)"""
    service = UserService(db)
    user = await service.get_user(user_id)
    return success_response(data=UserResponse.model_validate(user).model_dump())


@router.patch("/{user_id}/status")
async def set_user_status(
    user_id: UUID,
    is_active: bool,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    """Activate or deactivate a user"""
    service = UserService(db)
    user = await service.set_active(user_id, is_active)
    await db.commit()
    action = "activated" if is_active else "deactivated"
    return message_response(f"User {action} successfully")


@router.post("/{user_id}/roles/{role_name}")
async def assign_role(
    user_id: UUID,
    role_name: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    """Assign role to user"""
    service = UserService(db)
    user = await service.assign_role(user_id, role_name)
    await db.commit()
    return success_response(
        data=UserResponse.model_validate(user).model_dump(),
        message=f"Role '{role_name}' assigned",
    )


@router.delete("/{user_id}/roles/{role_name}")
async def remove_role(
    user_id: UUID,
    role_name: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    """Remove role from user"""
    service = UserService(db)
    user = await service.remove_role(user_id, role_name)
    await db.commit()
    return message_response(f"Role '{role_name}' removed")
