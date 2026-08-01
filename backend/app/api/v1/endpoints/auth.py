"""Authentication endpoints"""

from fastapi import APIRouter, Depends, BackgroundTasks, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.base import get_db
from app.api.deps import get_current_user
from app.schemas.auth import (
    LoginRequest, RegisterRequest, LoginResponse,
    GoogleAuthRequest, ForgotPasswordRequest, ResetPasswordRequest,
)
from app.schemas.user import UserResponse, TokenResponse
from app.services.auth_service import AuthService
from app.core.response import success_response, message_response
from app.models.user import User

router = APIRouter()


@router.post("/register", status_code=status.HTTP_201_CREATED)
async def register(
    data: RegisterRequest,
    db: AsyncSession = Depends(get_db),
):
    """Register a new user account"""
    service = AuthService(db)
    user = await service.register(data)
    await db.commit()
    return success_response(
        data=UserResponse.model_validate(user).model_dump(),
        message="Registration successful. Please verify your email.",
    )


@router.post("/login")
async def login(
    data: LoginRequest,
    db: AsyncSession = Depends(get_db),
):
    """Login with email and password"""
    service = AuthService(db)
    user, tokens = await service.login(data.email, data.password)
    await db.commit()
    return success_response(
        data={
            "user": UserResponse.model_validate(user).model_dump(),
            "access_token": tokens.access_token,
            "refresh_token": tokens.refresh_token,
            "token_type": tokens.token_type,
        }
    )


@router.post("/refresh")
async def refresh_tokens(
    data: TokenResponse,
    db: AsyncSession = Depends(get_db),
):
    """Refresh access token"""
    service = AuthService(db)
    tokens = await service.refresh_tokens(data.refresh_token)
    await db.commit()
    return success_response(data=tokens.model_dump())


@router.post("/google")
async def google_auth(
    data: GoogleAuthRequest,
    db: AsyncSession = Depends(get_db),
):
    """Authenticate with Google OAuth token"""
    import httpx
    async with httpx.AsyncClient() as client:
        resp = await client.get(
            f"https://oauth2.googleapis.com/tokeninfo?id_token={data.token}"
        )
        if resp.status_code != 200:
            from app.core.exceptions import UnauthorizedException
            raise UnauthorizedException("Invalid Google token")
        info = resp.json()

    service = AuthService(db)
    user, tokens = await service.google_auth(
        google_id=info["sub"],
        email=info["email"],
        first_name=info.get("given_name", ""),
        last_name=info.get("family_name", ""),
        avatar_url=info.get("picture"),
    )
    await db.commit()
    return success_response(
        data={
            "user": UserResponse.model_validate(user).model_dump(),
            "access_token": tokens.access_token,
            "refresh_token": tokens.refresh_token,
            "token_type": tokens.token_type,
        }
    )


@router.post("/forgot-password")
async def forgot_password(
    data: ForgotPasswordRequest,
    db: AsyncSession = Depends(get_db),
):
    """Request password reset email"""
    service = AuthService(db)
    await service.forgot_password(data.email)
    await db.commit()
    return message_response(
        "If an account with this email exists, a password reset link has been sent."
    )


@router.post("/reset-password")
async def reset_password(
    data: ResetPasswordRequest,
    db: AsyncSession = Depends(get_db),
):
    """Reset password using reset token"""
    service = AuthService(db)
    await service.reset_password(data.token, data.password)
    await db.commit()
    return message_response("Password has been reset successfully.")


@router.get("/me")
async def get_current_user_info(
    current_user: User = Depends(get_current_user),
):
    """Get current user information"""
    return success_response(data=UserResponse.model_validate(current_user).model_dump())
