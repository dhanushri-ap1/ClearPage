from datetime import timedelta
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.models.user import UserProfile
from app.repositories.classroom_repository import ClassroomRepository
from app.repositories.document_repository import DocumentRepository
from app.repositories.progress_repository import ProgressRepository
from app.repositories.quiz_repository import QuizRepository
from app.repositories.review_repository import ReviewRepository
from app.repositories.user_repository import UserRepository
from app.schemas.analytics import (
    ActivityItem,
    AttentionStudent,
    ClassProgressItem,
    ClassroomAnalytics,
    StudentAnalytics,
    TeacherAnalytics,
    WeeklyPoint,
)
from app.services.access import AccessService
from app.utils.time import utcnow


class AnalyticsService:
    def __init__(self, db: AsyncSession) -> None:
        self.access = AccessService(db)
        self.docs = DocumentRepository(db)
        self.progress = ProgressRepository(db)
        self.quizzes = QuizRepository(db)
        self.reviews = ReviewRepository(db)
        self.classrooms = ClassroomRepository(db)
        self.users = UserRepository(db)

    async def student(self, user: UserProfile) -> StudentAnalytics:
        self.access.require_student(user)
        total_docs = await self.docs.count_for_owner(user.id)
        topics_completed = await self.progress.completed_topic_count(user.id)
        study_time = await self.progress.total_time(user.id)
        quiz_avg, quiz_count = await self.quizzes.student_average(user.id)
        since = utcnow() - timedelta(days=6)
        weekly_rows = await self.progress.weekly_time(user.id, since)
        by_day = {str(day): int(seconds) for day, seconds in weekly_rows}
        weekly = []
        for i in range(6, -1, -1):
            d = (utcnow() - timedelta(days=i)).date()
            weekly.append(WeeklyPoint(date=d, study_time_seconds=by_day.get(str(d), 0)))
        recent: list[ActivityItem] = []
        for row in (await self.progress.list_for_student(user.id))[:5]:
            recent.append(
                ActivityItem(
                    type="progress",
                    title=row.topic,
                    occurred_at=row.last_accessed_at.isoformat(),
                )
            )
        for attempt in (await self.quizzes.list_attempts_for_student(user.id))[:5]:
            recent.append(
                ActivityItem(
                    type="quiz",
                    title=f"Quiz score {attempt.score_percent}%",
                    occurred_at=attempt.created_at.isoformat(),
                )
            )
        recent.sort(key=lambda x: x.occurred_at, reverse=True)
        return StudentAnalytics(
            total_documents=total_docs,
            topics_completed=topics_completed,
            study_time_seconds=study_time,
            quiz_average_percent=quiz_avg,
            quiz_attempt_count=quiz_count,
            weekly_activity=weekly,
            recent_activity=recent[:10],
        )

    async def teacher(self, user: UserProfile) -> TeacherAnalytics:
        self.access.require_teacher(user)
        classes = await self.classrooms.list_for_teacher(user.id)
        student_ids = await self.classrooms.student_ids_for_teacher(user.id)
        pending = await self.reviews.pending_count(student_ids)
        quiz_avg = await self.quizzes.average_for_students(student_ids)
        class_progress = []
        for classroom in classes:
            enrollments = await self.classrooms.list_active_enrollments(classroom.id)
            ids = [e.student_id for e in enrollments]
            avg = await self.progress.average_completion(ids)
            class_progress.append(
                ClassProgressItem(
                    classroom_id=classroom.id,
                    name=classroom.name,
                    student_count=len(ids),
                    average_completion_percent=avg,
                )
            )
        attention = await self._attention(student_ids)
        return TeacherAnalytics(
            classroom_count=len(classes),
            enrolled_student_count=len(student_ids),
            pending_reviews=pending,
            average_quiz_percent=quiz_avg,
            students_requiring_attention=attention,
            class_progress=class_progress,
        )

    async def classroom(self, user: UserProfile, classroom_id: UUID) -> ClassroomAnalytics:
        self.access.require_teacher(user)
        classroom = await self.classrooms.get(classroom_id)
        if not classroom or classroom.teacher_id != user.id:
            from app.core.exceptions import ForbiddenError

            raise ForbiddenError("You can only view analytics for your own classrooms.")
        enrollments = await self.classrooms.list_active_enrollments(classroom.id)
        ids = [e.student_id for e in enrollments]
        return ClassroomAnalytics(
            classroom_id=classroom.id,
            name=classroom.name,
            enrolled_student_count=len(ids),
            average_completion_percent=await self.progress.average_completion(ids),
            average_quiz_percent=await self.quizzes.average_for_students(ids),
            pending_reviews=await self.reviews.pending_count(ids),
            students_requiring_attention=await self._attention(ids),
        )

    async def _attention(self, student_ids: list[UUID]) -> list[AttentionStudent]:
        flagged: list[AttentionStudent] = []
        cutoff = utcnow() - timedelta(days=14)
        for sid in student_ids:
            profile = await self.users.get_by_id(sid)
            if not profile:
                continue
            avg, count = await self.quizzes.student_average(sid)
            last = await self.progress.last_access(sid)
            if count > 0 and avg is not None and avg < 70:
                flagged.append(
                    AttentionStudent(
                        student_id=sid,
                        name=profile.name,
                        reason="Quiz average below 70%",
                        quiz_average_percent=avg,
                    )
                )
            elif last is None or last < cutoff:
                flagged.append(
                    AttentionStudent(
                        student_id=sid,
                        name=profile.name,
                        reason="No recent learning activity",
                        quiz_average_percent=avg,
                    )
                )
        return flagged
