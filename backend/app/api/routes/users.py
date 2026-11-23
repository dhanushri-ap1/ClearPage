from fastapi import APIRouter

from app.core.dependencies import CurrentUser, DbSession
from app.schemas.user import ProfileUpdate, UserProfileRead
from app.services.auth_service import AuthService

router = APIRouter(prefix="/users", tags=["users"])


@router.get("/me", response_model=UserProfileRead)
async def get_me(user: CurrentUser):
    return user


@router.patch("/me", response_model=UserProfileRead)
async def update_me(payload: ProfileUpdate, user: CurrentUser, db: DbSession):
    return await AuthService(db).update_profile(user, payload)
