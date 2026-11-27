import pytest
from httpx import AsyncClient

from app.core.dependencies import get_current_user, get_identity
from app.core.security import AuthIdentity
from app.main import app


@pytest.mark.asyncio
async def test_health_check(client: AsyncClient):
    resp = await client.get("/health")
    assert resp.status_code == 200
    data = resp.json()
    assert data["status"] == "ok"
    assert data["service"] == "clearpage-api"


@pytest.mark.asyncio
async def test_unauthenticated_request(client: AsyncClient):
    resp = await client.get("/api/v1/auth/me")
    assert resp.status_code == 401
    data = resp.json()
    assert data["error"]["code"] == "UNAUTHENTICATED"


@pytest.mark.asyncio
async def test_create_profile_and_get_me(client: AsyncClient, db_session):
    from uuid import uuid4
    uid = uuid4()
    test_identity = AuthIdentity(user_id=uid, email="newstudent@example.com", claims={})

    app.dependency_overrides[get_identity] = lambda: test_identity

    # Create profile
    resp = await client.post(
        "/api/v1/auth/profile",
        json={"name": "New Student", "role": "student", "avatar_url": None},
    )
    assert resp.status_code == 201
    profile = resp.json()
    assert profile["email"] == "newstudent@example.com"
    assert profile["role"] == "student"

    # Profile already exists -> 409 Conflict
    resp_conflict = await client.post(
        "/api/v1/auth/profile",
        json={"name": "New Student", "role": "student", "avatar_url": None},
    )
    assert resp_conflict.status_code == 409


@pytest.mark.asyncio
async def test_user_me_update(client: AsyncClient, make_student):
    student = await make_student()
    app.dependency_overrides[get_current_user] = lambda: student

    resp = await client.get("/api/v1/users/me")
    assert resp.status_code == 200
    assert resp.json()["id"] == str(student.id)

    # Update preferences
    patch_resp = await client.patch(
        "/api/v1/users/me",
        json={"name": "Updated Name", "high_contrast": True, "preferred_learning_mode": "adhd"},
    )
    assert patch_resp.status_code == 200
    updated = patch_resp.json()
    assert updated["name"] == "Updated Name"
    assert updated["high_contrast"] is True
    assert updated["preferred_learning_mode"] == "adhd"
