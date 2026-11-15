import uuid
from datetime import datetime

from sqlalchemy import Boolean, DateTime, Float, ForeignKey, Integer, String, UniqueConstraint, Uuid, func
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base
from app.core.enums import LearningMode
from app.models.mixins import UUIDPrimaryKeyMixin


class LearningProgress(UUIDPrimaryKeyMixin, Base):
    __tablename__ = "learning_progress"
    __table_args__ = (
        UniqueConstraint(
            "student_id",
            "document_id",
            "topic",
            "learning_mode",
            name="uq_progress_student_doc_topic_mode",
        ),
    )

    student_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("user_profiles.id", ondelete="CASCADE"), index=True, nullable=False
    )
    document_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("documents.id", ondelete="CASCADE"), index=True, nullable=False
    )
    topic: Mapped[str] = mapped_column(String(300), nullable=False)
    learning_mode: Mapped[str] = mapped_column(String(20), default=LearningMode.ORIGINAL.value, nullable=False)
    completion_percent: Mapped[float] = mapped_column(Float, default=0, nullable=False)
    time_spent_seconds: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    completed: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    last_accessed_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
