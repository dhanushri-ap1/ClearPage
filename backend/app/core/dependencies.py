from typing import Annotated
from uuid import UUID

from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import Settings, get_settings
from app.core.database import get_db
from app.core.enums import UserRole
from app.core.exceptions import ForbiddenError, NotFoundError, UnauthenticatedError
from app.core.security import decode_supabase_token
from app.models.user import UserProfile
from app.repositories.user_repository import UserRepository
from app.services.auth_service import AuthService

bearer_scheme = HTTPBearer(auto_error=False)


async def get_identity(
    creds: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer_scheme)],
    settings: Annotated[Settings, Depends(get_settings)],
):
    if creds is None or creds.scheme.lower() != "bearer":
        raise UnauthenticatedError()
    return decode_supabase_token(creds.credentials, settings)


async def get_current_user(
    identity=Depends(get_identity),
    db: AsyncSession = Depends(get_db),
) -> UserProfile:
    repo = UserRepository(db)
    profile = await repo.get_by_id(identity.user_id)
    if not profile:
        raise NotFoundError("Profile not found. Create one with POST /api/v1/auth/profile.")
    return profile


async def get_current_student(user: UserProfile = Depends(get_current_user)) -> UserProfile:
    if user.role != UserRole.STUDENT:
        raise ForbiddenError("Student access required.")
    return user


async def get_current_teacher(user: UserProfile = Depends(get_current_user)) -> UserProfile:
    if user.role != UserRole.TEACHER:
        raise ForbiddenError("Teacher access required.")
    return user


def get_auth_service(db: AsyncSession = Depends(get_db)) -> AuthService:
    return AuthService(db)


CurrentUser = Annotated[UserProfile, Depends(get_current_user)]
CurrentStudent = Annotated[UserProfile, Depends(get_current_student)]
CurrentTeacher = Annotated[UserProfile, Depends(get_current_teacher)]
DbSession = Annotated[AsyncSession, Depends(get_db)]
