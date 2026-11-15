from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.user import UserProfile


class UserRepository:
    def __init__(self, db: AsyncSession) -> None:
        self.db = db

    async def get_by_id(self, user_id: UUID) -> UserProfile | None:
        return await self.db.get(UserProfile, user_id)

    async def get_by_email(self, email: str) -> UserProfile | None:
        result = await self.db.execute(select(UserProfile).where(UserProfile.email == email.lower()))
        return result.scalar_one_or_none()

    async def add(self, profile: UserProfile) -> UserProfile:
        self.db.add(profile)
        await self.db.flush()
        await self.db.refresh(profile)
        return profile
