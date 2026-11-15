from datetime import datetime
from uuid import UUID

from pydantic import Field, model_validator

from app.schemas.common import ORMModel
from app.schemas.user import StudentSummary


class ClassroomCreate(ORMModel):
    name: str = Field(min_length=1, max_length=200)
    description: str | None = Field(default=None, max_length=2000)


class ClassroomUpdate(ORMModel):
    name: str | None = Field(default=None, min_length=1, max_length=200)
    description: str | None = Field(default=None, max_length=2000)


class ClassroomRead(ORMModel):
    id: UUID
    teacher_id: UUID
    name: str
    description: str | None
    student_count: int = 0
    created_at: datetime
    updated_at: datetime


class ClassroomDetail(ClassroomRead):
    students: list[StudentSummary] = Field(default_factory=list)


class EnrollmentCreate(ORMModel):
    student_id: UUID | None = None
    student_email: str | None = None

    @model_validator(mode="after")
    def require_identifier(self) -> "EnrollmentCreate":
        if not self.student_id and not self.student_email:
            raise ValueError("Provide student_id or student_email.")
        return self
