"""User management service"""

from typing import List, Tuple
from uuid import UUID
from sqlalchemy import select, func, or_
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from app.models.user import User, Role
from app.schemas.user import UserUpdate
from app.core.exceptions import NotFoundException, ForbiddenException
from app.core.security import verify_password, get_password_hash


class UserService:
    """User management service"""

    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_user(self, user_id: UUID) -> User:
        """Get user by ID"""
        result = await self.db.execute(
            select(User)
            .options(selectinload(User.roles))
            .where(User.id == user_id, User.deleted_at.is_(None))
        )
        user = result.scalar_one_or_none()
        if not user:
            raise NotFoundException("User not found")
        return user

    async def update_profile(self, user_id: UUID, data: UserUpdate) -> User:
        """Update user profile"""
        user = await self.get_user(user_id)
        update_data = data.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            setattr(user, key, value)
        await self.db.flush()
        return user

    async def change_password(
        self, user_id: UUID, current_password: str, new_password: str
    ) -> None:
        """Change user password"""
        user = await self.get_user(user_id)

        if not user.password_hash:
            raise ForbiddenException("Cannot change password for OAuth accounts")

        if not verify_password(current_password, user.password_hash):
            raise ForbiddenException("Current password is incorrect")

        user.password_hash = get_password_hash(new_password)
        await self.db.flush()

    async def list_users(
        self, page: int, per_page: int,
        role: str | None = None,
        is_active: bool | None = None,
        search: str | None = None,
    ) -> Tuple[List[User], int]:
        """List users with filters"""
        query = select(User).options(selectinload(User.roles))
        count_q = select(func.count(User.id))

        base = [User.deleted_at.is_(None)]
        if is_active is not None:
            base.append(User.is_active == is_active)
        if search:
            term = f"%{search}%"
            base.append(or_(
                User.first_name.ilike(term),
                User.last_name.ilike(term),
                User.email.ilike(term),
            ))

        from sqlalchemy import and_
        query = query.where(and_(*base))
        count_q = count_q.where(and_(*base))

        query = query.order_by(User.created_at.desc())
        query = query.offset((page - 1) * per_page).limit(per_page)

        total = (await self.db.execute(count_q)).scalar_one()
        items = list((await self.db.execute(query)).scalars().all())
        return items, total

    async def set_active(self, user_id: UUID, is_active: bool) -> User:
        """Activate or deactivate user"""
        user = await self.get_user(user_id)
        user.is_active = is_active
        await self.db.flush()
        return user

    async def assign_role(self, user_id: UUID, role_name: str) -> User:
        """Assign role to user"""
        user = await self.get_user(user_id)

        role_result = await self.db.execute(select(Role).where(Role.name == role_name))
        role = role_result.scalar_one_or_none()
        if not role:
            raise NotFoundException(f"Role '{role_name}' not found")

        if role not in user.roles:
            user.roles.append(role)
            await self.db.flush()
        return user

    async def remove_role(self, user_id: UUID, role_name: str) -> User:
        """Remove role from user"""
        user = await self.get_user(user_id)
        user.roles = [r for r in user.roles if r.name != role_name]
        await self.db.flush()
        return user
