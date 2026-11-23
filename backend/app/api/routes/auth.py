from fastapi import APIRouter, Depends, status

from app.core.dependencies import CurrentUser, DbSession, get_identity
from app.schemas.user import ProfileCreate, UserProfileRead
from app.services.auth_service import AuthService

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/profile", response_model=UserProfileRead, status_code=status.HTTP_201_CREATED)
async def create_profile(
    payload: ProfileCreate,
    db: DbSession,
    identity=Depends(get_identity),
):
    profile = await AuthService(db).create_profile(identity, payload)
    return profile


@router.get("/me", response_model=UserProfileRead)
async def me(user: CurrentUser):
    return user
