"""Security utility tests"""

import pytest
from app.core.security import (
    get_password_hash,
    verify_password,
    create_access_token,
    create_refresh_token,
    decode_token,
    create_password_reset_token,
    verify_password_reset_token,
)


def test_password_hash_and_verify():
    """Password hash and verify round-trip works"""
    plain = "SecurePassword123!"
    hashed = get_password_hash(plain)
    assert hashed != plain
    assert verify_password(plain, hashed)
    assert not verify_password("WrongPassword", hashed)


def test_password_hash_different_each_time():
    """Same password produces different hashes (bcrypt salting)"""
    plain = "TestPassword123"
    hash1 = get_password_hash(plain)
    hash2 = get_password_hash(plain)
    assert hash1 != hash2
    # Both verify correctly
    assert verify_password(plain, hash1)
    assert verify_password(plain, hash2)


def test_access_token_creation_and_decode():
    """Access token can be created and decoded"""
    user_id = "test-user-id-123"
    token = create_access_token(subject=user_id)
    assert isinstance(token, str)
    assert len(token) > 0

    payload = decode_token(token)
    assert payload is not None
    assert payload["sub"] == user_id
    assert payload["type"] == "access"


def test_refresh_token_creation_and_decode():
    """Refresh token has correct type claim"""
    token = create_refresh_token(subject="user-456")
    payload = decode_token(token)
    assert payload is not None
    assert payload["type"] == "refresh"


def test_decode_invalid_token_returns_none():
    """Decoding invalid token returns None instead of raising"""
    result = decode_token("invalid.token.here")
    assert result is None


def test_password_reset_token():
    """Password reset token can be created and verified"""
    email = "user@example.com"
    token = create_password_reset_token(email)
    recovered_email = verify_password_reset_token(token)
    assert recovered_email == email


def test_password_reset_token_wrong_type_fails():
    """Access token fails password reset verification"""
    token = create_access_token(subject="user@example.com")
    result = verify_password_reset_token(token)
    assert result is None
