"""Authentication endpoint tests"""

import pytest
from httpx import AsyncClient
from app.main import app


@pytest.mark.asyncio
async def test_register_success():
    """Test successful user registration"""
    async with AsyncClient(app=app, base_url="http://test") as client:
        response = await client.post(
            "/api/v1/auth/register",
            json={
                "email": "test@example.com",
                "password": "TestPass123",
                "first_name": "Test",
                "last_name": "User",
                "phone": "+251911234567",
            },
        )
    assert response.status_code == 201
    data = response.json()
    assert data["success"] is True
    assert "data" in data


@pytest.mark.asyncio
async def test_register_invalid_email():
    """Test registration with invalid email"""
    async with AsyncClient(app=app, base_url="http://test") as client:
        response = await client.post(
            "/api/v1/auth/register",
            json={
                "email": "not-an-email",
                "password": "TestPass123",
                "first_name": "Test",
                "last_name": "User",
                "phone": "+251911234567",
            },
        )
    assert response.status_code == 422


@pytest.mark.asyncio
async def test_login_invalid_credentials():
    """Test login with wrong credentials"""
    async with AsyncClient(app=app, base_url="http://test") as client:
        response = await client.post(
            "/api/v1/auth/login",
            json={"email": "nobody@example.com", "password": "WrongPass1"},
        )
    assert response.status_code in [401, 422]


@pytest.mark.asyncio
async def test_health_check():
    """Test health check endpoint"""
    async with AsyncClient(app=app, base_url="http://test") as client:
        response = await client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
