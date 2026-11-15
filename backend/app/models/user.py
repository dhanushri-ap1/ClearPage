import uuid

from sqlalchemy import Boolean, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.core.enums import LearningMode, UserRole
from app.models.mixins import TimestampMixin, UUIDPrimaryKeyMixin


class UserProfile(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    __tablename__ = "user_profiles"

    email: Mapped[str] = mapped_column(String(320), unique=True, index=True, nullable=False)
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    role: Mapped[UserRole] = mapped_column(String(20), nullable=False)
    avatar_url: Mapped[str | None] = mapped_column(String(1000), nullable=True)
    preferred_learning_mode: Mapped[LearningMode | None] = mapped_column(String(20), nullable=True)
    reading_font: Mapped[str] = mapped_column(String(50), default="Lexend", nullable=False)
    high_contrast: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    read_aloud_enabled: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    documents: Mapped[list["Document"]] = relationship(back_populates="owner")  # noqa: F821
