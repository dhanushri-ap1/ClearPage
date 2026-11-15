from datetime import datetime
from uuid import UUID

from pydantic import EmailStr, Field

from app.core.enums import LearningMode, UserRole
from app.schemas.common import ORMModel


class ProfileCreate(ORMModel):
    name: str = Field(min_length=1, max_length=200)
    role: UserRole
    avatar_url: str | None = Field(default=None, max_length=1000)


class ProfileUpdate(ORMModel):
    name: str | None = Field(default=None, min_length=1, max_length=200)
    avatar_url: str | None = Field(default=None, max_length=1000)
    preferred_learning_mode: LearningMode | None = None
    reading_font: str | None = Field(default=None, max_length=50)
    high_contrast: bool | None = None
    read_aloud_enabled: bool | None = None


class UserProfileRead(ORMModel):
    id: UUID
    email: EmailStr
    name: str
    role: UserRole
    avatar_url: str | None
    preferred_learning_mode: LearningMode | None
    reading_font: str
    high_contrast: bool
    read_aloud_enabled: bool
    created_at: datetime
    updated_at: datetime


class StudentSummary(ORMModel):
    id: UUID
    name: str
    email: EmailStr
    avatar_url: str | None = None
    quiz_average_percent: float | None = None
    enrollment_status: str | None = None
