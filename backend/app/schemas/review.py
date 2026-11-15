from datetime import datetime
from uuid import UUID

from pydantic import Field

from app.core.enums import LearningMode, ReviewStatus, VerificationStatus
from app.schemas.common import ORMModel


class ReviewCreate(ORMModel):
    document_id: UUID
    student_id: UUID
    original_passage: str = Field(min_length=1)
    adapted_passage: str = Field(min_length=1)
    learning_mode: LearningMode
    source_page_ref: str | None = Field(default=None, max_length=200)


class ReviewUpdate(ORMModel):
    adapted_passage: str | None = Field(default=None, min_length=1)
    teacher_comments: str | None = None
    verification_status: VerificationStatus | None = None


class ReviewDecision(ORMModel):
    teacher_comments: str | None = None


class ReviewRead(ORMModel):
    id: UUID
    document_id: UUID
    student_id: UUID
    teacher_id: UUID | None
    original_passage: str
    adapted_passage: str | None
    learning_mode: str
    source_page_ref: str | None
    verification_status: str
    review_status: str
    teacher_comments: str | None
    created_at: datetime
    updated_at: datetime
