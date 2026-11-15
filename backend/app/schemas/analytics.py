from datetime import date
from uuid import UUID

from app.schemas.common import ORMModel


class ActivityItem(ORMModel):
    type: str
    title: str
    occurred_at: str


class WeeklyPoint(ORMModel):
    date: date
    study_time_seconds: int


class StudentAnalytics(ORMModel):
    total_documents: int
    topics_completed: int
    study_time_seconds: int
    quiz_average_percent: float | None
    quiz_attempt_count: int
    weekly_activity: list[WeeklyPoint]
    recent_activity: list[ActivityItem]


class AttentionStudent(ORMModel):
    student_id: UUID
    name: str
    reason: str
    quiz_average_percent: float | None = None


class ClassProgressItem(ORMModel):
    classroom_id: UUID
    name: str
    student_count: int
    average_completion_percent: float | None


class TeacherAnalytics(ORMModel):
    classroom_count: int
    enrolled_student_count: int
    pending_reviews: int
    average_quiz_percent: float | None
    students_requiring_attention: list[AttentionStudent]
    class_progress: list[ClassProgressItem]


class ClassroomAnalytics(ORMModel):
    classroom_id: UUID
    name: str
    enrolled_student_count: int
    average_completion_percent: float | None
    average_quiz_percent: float | None
    pending_reviews: int
    students_requiring_attention: list[AttentionStudent]
