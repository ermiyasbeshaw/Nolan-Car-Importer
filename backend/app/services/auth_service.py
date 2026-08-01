"""Authentication service"""

from datetime import datetime
from typing import Optional, Tuple
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from sqlalchemy import select
from app.core.config import settings
from app.core.security import (
    verify_password, get_password_hash, create_access_token,
    create_refresh_token, decode_token,
    create_password_reset_token, verify_password_reset_token,
    create_email_verification_token, verify_email_verification_token,
)
from app.core.exceptions import (
    InvalidCredentialsException, EmailAlreadyExistsException,
    UnauthorizedException, NotFoundException, BadRequestException,
)
from app.models.user import User, Role
from app.repositories.user_repository import UserRepository
from app.schemas.user import UserCreate, TokenResponse


class AuthService:
    """Authentication service"""

    def __init__(self, db: AsyncSession):
        self.db = db
        self.user_repo = UserRepository(db)

    async def register(self, user_data: UserCreate) -> User:
        """Register new user"""
        if await self.user_repo.email_exists(user_data.email):
            raise EmailAlreadyExistsException()

        password_hash = get_password_hash(user_data.password)

        # Get default customer role
        role_result = await self.db.execute(
            select(Role).where(Role.name == "customer")
        )
        customer_role = role_result.scalar_one_or_none()

        user = User(
            email=user_data.email,
            password_hash=password_hash,
            first_name=user_data.first_name,
            last_name=user_data.last_name,
            phone=user_data.phone,
        )
        if customer_role:
            user.roles.append(customer_role)

        self.db.add(user)
        await self.db.flush()
        await self.db.refresh(user)
        return user

    async def login(self, email: str, password: str) -> Tuple[User, TokenResponse]:
        """Authenticate user and return tokens"""
        result = await self.db.execute(
            select(User)
            .options(selectinload(User.roles))
            .where(User.email == email)
        )
        user = result.scalar_one_or_none()

        if not user or not user.password_hash:
            raise InvalidCredentialsException()

        if not verify_password(password, user.password_hash):
            raise InvalidCredentialsException()

        if not user.is_active:
            raise UnauthorizedException("Account is inactive. Contact support.")

        if user.is_deleted:
            raise UnauthorizedException("Account not found.")

        # Update login metadata
        user.last_login = datetime.utcnow()
        user.login_count += 1
        await self.db.flush()

        access_token = create_access_token(
            subject=str(user.id),
            additional_claims={"roles": [r.name for r in user.roles]},
        )
        refresh_token = create_refresh_token(subject=str(user.id))

        tokens = TokenResponse(
            access_token=access_token,
            refresh_token=refresh_token,
        )
        return user, tokens

    async def refresh_tokens(self, refresh_token: str) -> TokenResponse:
        """Refresh access token using refresh token"""
        payload = decode_token(refresh_token)

        if not payload or payload.get("type") != "refresh":
            raise UnauthorizedException("Invalid refresh token")

        user_id = payload.get("sub")
        result = await self.db.execute(
            select(User).options(selectinload(User.roles)).where(User.id == user_id)
        )
        user = result.scalar_one_or_none()

        if not user or not user.is_active:
            raise UnauthorizedException("User not found or inactive")

        access_token = create_access_token(
            subject=str(user.id),
            additional_claims={"roles": [r.name for r in user.roles]},
        )
        new_refresh_token = create_refresh_token(subject=str(user.id))

        return TokenResponse(
            access_token=access_token,
            refresh_token=new_refresh_token,
        )

    async def forgot_password(self, email: str) -> str:
        """Generate password reset token"""
        user = await self.user_repo.get_by_email(email)
        if not user:
            # Don't reveal that email doesn't exist
            return ""

        token = create_password_reset_token(email)
        return token

    async def reset_password(self, token: str, new_password: str) -> None:
        """Reset user password"""
        email = verify_password_reset_token(token)
        if not email:
            raise BadRequestException("Invalid or expired reset token")

        user = await self.user_repo.get_by_email(email)
        if not user:
            raise NotFoundException("User not found")

        user.password_hash = get_password_hash(new_password)
        await self.db.flush()

    async def verify_email(self, token: str) -> None:
        """Verify user email"""
        email = verify_email_verification_token(token)
        if not email:
            raise BadRequestException("Invalid or expired verification token")

        user = await self.user_repo.get_by_email(email)
        if not user:
            raise NotFoundException("User not found")

        user.is_verified = True
        user.email_verified_at = datetime.utcnow()
        await self.db.flush()

    async def google_auth(self, google_id: str, email: str, first_name: str,
                          last_name: str, avatar_url: Optional[str] = None) -> Tuple[User, TokenResponse]:
        """Authenticate with Google OAuth"""
        # Try to find by google_id first
        user = await self.user_repo.get_by_google_id(google_id)

        if not user:
            # Try to find by email
            user = await self.user_repo.get_by_email(email)

        if not user:
            # Create new user
            role_result = await self.db.execute(select(Role).where(Role.name == "customer"))
            customer_role = role_result.scalar_one_or_none()

            user = User(
                email=email,
                google_id=google_id,
                first_name=first_name,
                last_name=last_name,
                avatar_url=avatar_url,
                is_verified=True,
                email_verified_at=datetime.utcnow(),
            )
            if customer_role:
                user.roles.append(customer_role)
            self.db.add(user)
        else:
            # Update google_id and avatar if not set
            if not user.google_id:
                user.google_id = google_id
            if avatar_url and not user.avatar_url:
                user.avatar_url = avatar_url

        user.last_login = datetime.utcnow()
        user.login_count += 1
        await self.db.flush()
        await self.db.refresh(user)

        access_token = create_access_token(
            subject=str(user.id),
            additional_claims={"roles": [r.name for r in user.roles]},
        )
        refresh_token = create_refresh_token(subject=str(user.id))

        tokens = TokenResponse(access_token=access_token, refresh_token=refresh_token)
        return user, tokens
