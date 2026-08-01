"""User repository"""

from typing import Optional
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.user import User, Role
from app.repositories.base_repository import BaseRepository


class UserRepository(BaseRepository[User]):
    """Repository for user operations"""

    def __init__(self, db: AsyncSession):
        """Initialize user repository"""
        super().__init__(User, db)

    async def get_by_email(self, email: str) -> Optional[User]:
        """
        Get user by email
        
        Args:
            email: User email
            
        Returns:
            User instance or None
        """
        result = await self.db.execute(
            select(self.model).where(self.model.email == email)
        )
        return result.scalar_one_or_none()

    async def get_by_google_id(self, google_id: str) -> Optional[User]:
        """
        Get user by Google ID
        
        Args:
            google_id: Google OAuth ID
            
        Returns:
            User instance or None
        """
        result = await self.db.execute(
            select(self.model).where(self.model.google_id == google_id)
        )
        return result.scalar_one_or_none()

    async def email_exists(self, email: str) -> bool:
        """
        Check if email exists
        
        Args:
            email: Email to check
            
        Returns:
            True if exists, False otherwise
        """
        user = await self.get_by_email(email)
        return user is not None
