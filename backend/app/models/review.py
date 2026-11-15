import uuid

from sqlalchemy import ForeignKey, String, Text, Uuid
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base
from app.core.enums import ReviewStatus, VerificationStatus
from app.models.mixins import TimestampMixin, UUIDPrimaryKeyMixin


class ContentReview(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    __tablename__ = "content_reviews"

    document_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("documents.id", ondelete="CASCADE"), index=True, nullable=False
    )
    student_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("user_profiles.id", ondelete="CASCADE"), index=True, nullable=False
    )
    teacher_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("user_profiles.id", ondelete="SET NULL"), nullable=True
    )
    original_passage: Mapped[str] = mapped_column(Text, nullable=False)
    adapted_passage: Mapped[str] = mapped_column(Text, nullable=False)
    learning_mode: Mapped[str] = mapped_column(String(20), nullable=False)
    source_page_ref: Mapped[str | None] = mapped_column(String(200), nullable=True)
    verification_status: Mapped[str] = mapped_column(
        String(20), default=VerificationStatus.NOT_CHECKED.value, nullable=False
    )
    review_status: Mapped[str] = mapped_column(String(20), default=ReviewStatus.PENDING.value, nullable=False, index=True)
    teacher_comments: Mapped[str | None] = mapped_column(Text, nullable=True)
