from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.enums import UserRole
from app.core.exceptions import ForbiddenError
from app.models.learning_progress import LearningProgress
from app.models.user import UserProfile
from app.repositories.classroom_repository import ClassroomRepository
from app.repositories.progress_repository import ProgressRepository
from app.schemas.progress import ClassroomProgressSummary, ProgressUpsert
from app.services.access import AccessService
from app.utils.time import utcnow


class ProgressService:
    def __init__(self, db: AsyncSession) -> None:
        self.progress = ProgressRepository(db)
        self.classrooms = ClassroomRepository(db)
        self.access = AccessService(db)

    async def upsert(self, user: UserProfile, payload: ProgressUpsert) -> LearningProgress:
        self.access.require_student(user)
        document = await self.access.get_document_for_viewer(user, payload.document_id)
        if document.owner_id != user.id:
            raise ForbiddenError("You can only record progress on your own documents.")
        existing = await self.progress.get_unique(
            user.id, payload.document_id, payload.topic, payload.learning_mode.value
        )
        now = utcnow()
        if existing:
            existing.completion_percent = payload.completion_percent
            existing.time_spent_seconds += payload.time_spent_seconds
            existing.completed = payload.completed
            existing.last_accessed_at = now
            return existing
        return await self.progress.add(
            LearningProgress(
                student_id=user.id,
                document_id=payload.document_id,
                topic=payload.topic,
                learning_mode=payload.learning_mode.value,
                completion_percent=payload.completion_percent,
                time_spent_seconds=payload.time_spent_seconds,
                completed=payload.completed,
                last_accessed_at=now,
            )
        )

    async def list_mine(self, user: UserProfile) -> list[LearningProgress]:
        self.access.require_student(user)
        return await self.progress.list_for_student(user.id)

    async def list_for_document(self, user: UserProfile, document_id: UUID) -> list[LearningProgress]:
        document = await self.access.get_document_for_viewer(user, document_id)
        if user.role == UserRole.STUDENT:
            return await self.progress.list_for_document(user.id, document.id)
        student_ids = await self.classrooms.student_ids_for_teacher(user.id)
        return await self.progress.list_for_students_document(student_ids, document.id)

    async def list_for_student(self, teacher: UserProfile, student_id: UUID) -> list[LearningProgress]:
        await self.access.teacher_can_access_student(teacher, student_id)
        return await self.progress.list_for_student(student_id)

    async def classroom_summary(self, teacher: UserProfile, classroom_id: UUID) -> ClassroomProgressSummary:
        classroom = await self.classrooms.get(classroom_id)
        if not classroom or classroom.teacher_id != teacher.id:
            raise ForbiddenError("You can only view progress for your own classrooms.")
        enrollments = await self.classrooms.list_active_enrollments(classroom_id)
        student_ids = [e.student_id for e in enrollments]
        avg = await self.progress.average_completion(student_ids)
        with_progress = 0
        for sid in student_ids:
            rows = await self.progress.list_for_student(sid)
            if rows:
                with_progress += 1
        return ClassroomProgressSummary(
            classroom_id=classroom_id,
            student_count=len(student_ids),
            students_with_progress=with_progress,
            average_completion_percent=avg,
        )
