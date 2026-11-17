from sqlalchemy.ext.asyncio import AsyncSession

from app.core.enums import UserRole
from app.core.exceptions import ConflictError, NotFoundError
from app.core.security import AuthIdentity
from app.models.user import UserProfile
from app.repositories.user_repository import UserRepository
from app.schemas.user import ProfileCreate, ProfileUpdate


class AuthService:
    def __init__(self, db: AsyncSession) -> None:
        self.users = UserRepository(db)

    async def get_profile(self, user_id) -> UserProfile:
        profile = await self.users.get_by_id(user_id)
        if not profile:
            raise NotFoundError("Profile not found. Create one with POST /api/v1/auth/profile.")
        return profile

    async def create_profile(self, identity: AuthIdentity, payload: ProfileCreate) -> UserProfile:
        existing = await self.users.get_by_id(identity.user_id)
        if existing:
            raise ConflictError("A profile already exists for this account.")
        by_email = await self.users.get_by_email(identity.email)
        if by_email:
            raise ConflictError("A profile already exists for this email.")
        profile = UserProfile(
            id=identity.user_id,
            email=identity.email,
            name=payload.name.strip(),
            role=payload.role.value if isinstance(payload.role, UserRole) else payload.role,
            avatar_url=payload.avatar_url,
        )
        return await self.users.add(profile)

    async def update_profile(self, profile: UserProfile, payload: ProfileUpdate) -> UserProfile:
        data = payload.model_dump(exclude_unset=True)
        data.pop("role", None)
        data.pop("email", None)
        for key, value in data.items():
            if hasattr(value, "value"):
                value = value.value
            setattr(profile, key, value)
        return profile
