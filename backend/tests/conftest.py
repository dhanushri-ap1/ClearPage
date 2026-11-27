import asyncio
from typing import AsyncGenerator
from uuid import uuid4

import pytest
import pytest_asyncio
from httpx import ASGITransport, AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from app.core.config import Settings, get_settings
from app.core.database import Base, get_db
from app.core.enums import LearningMode, UserRole
from app.core.security import AuthIdentity
from app.core.dependencies import get_current_user, get_identity
from app.main import app
from app.models.user import UserProfile

TEST_DB_URL = "sqlite+aiosqlite:///:memory:"

test_engine = create_async_engine(TEST_DB_URL, connect_args={"check_same_thread": False})
TestSessionLocal = async_sessionmaker(test_engine, class_=AsyncSession, expire_on_commit=False)


@pytest_asyncio.fixture(scope="session", autouse=True)
async def setup_database():
    async with test_engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield
    async with test_engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
    await test_engine.dispose()


@pytest_asyncio.fixture
async def db_session() -> AsyncGenerator[AsyncSession, None]:
    async with TestSessionLocal() as session:
        yield session
        await session.rollback()


@pytest_asyncio.fixture
async def client(db_session: AsyncSession) -> AsyncGenerator[AsyncClient, None]:
    async def override_get_db():
        yield db_session

    app.dependency_overrides[get_db] = override_get_db
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as c:
        yield c
    app.dependency_overrides.clear()


@pytest.fixture
def make_student(db_session: AsyncSession):
    async def _make(email: str = None, name: str = "Test Student") -> UserProfile:
        uid = uuid4()
        user = UserProfile(
            id=uid,
            email=email or f"student_{uid.hex[:6]}@example.com",
            name=name,
            role=UserRole.STUDENT,
            preferred_learning_mode=LearningMode.DYSLEXIA,
            reading_font="Lexend",
            high_contrast=False,
            read_aloud_enabled=True,
        )
        db_session.add(user)
        await db_session.commit()
        await db_session.refresh(user)
        return user
    return _make


@pytest.fixture
def make_teacher(db_session: AsyncSession):
    async def _make(email: str = None, name: str = "Test Teacher") -> UserProfile:
        uid = uuid4()
        user = UserProfile(
            id=uid,
            email=email or f"teacher_{uid.hex[:6]}@example.com",
            name=name,
            role=UserRole.TEACHER,
            reading_font="Lexend",
            high_contrast=False,
            read_aloud_enabled=True,
        )
        db_session.add(user)
        await db_session.commit()
        await db_session.refresh(user)
        return user
    return _make
