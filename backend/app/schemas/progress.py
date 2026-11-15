from datetime import datetime
from uuid import UUID

from pydantic import Field

from app.core.enums import LearningMode
from app.schemas.common import ORMModel


class ProgressUpsert(ORMModel):
    document_id: UUID
    topic: str = Field(min_length=1, max_length=300)
    learning_mode: LearningMode = LearningMode.ORIGINAL
    completion_percent: float = Field(ge=0, le=100)
    time_spent_seconds: int = Field(ge=0, default=0)
    completed: bool = False


class ProgressRead(ORMModel):
    id: UUID
    student_id: UUID
    document_id: UUID
    topic: str
    learning_mode: str
    completion_percent: float
    time_spent_seconds: int
    completed: bool
    last_accessed_at: datetime


class ClassroomProgressSummary(ORMModel):
    classroom_id: UUID
    student_count: int
    students_with_progress: int
    average_completion_percent: float | None
