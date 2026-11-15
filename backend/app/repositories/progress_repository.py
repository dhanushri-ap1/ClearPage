from datetime import datetime
from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.learning_progress import LearningProgress


class ProgressRepository:
    def __init__(self, db: AsyncSession) -> None:
        self.db = db

    async def get_unique(
        self, student_id: UUID, document_id: UUID, topic: str, learning_mode: str
    ) -> LearningProgress | None:
        result = await self.db.execute(
            select(LearningProgress).where(
                LearningProgress.student_id == student_id,
                LearningProgress.document_id == document_id,
                LearningProgress.topic == topic,
                LearningProgress.learning_mode == learning_mode,
            )
        )
        return result.scalar_one_or_none()

    async def add(self, row: LearningProgress) -> LearningProgress:
        self.db.add(row)
        await self.db.flush()
        await self.db.refresh(row)
        return row

    async def list_for_student(self, student_id: UUID) -> list[LearningProgress]:
        result = await self.db.execute(
            select(LearningProgress)
            .where(LearningProgress.student_id == student_id)
            .order_by(LearningProgress.last_accessed_at.desc())
        )
        return list(result.scalars().all())

    async def list_for_document(self, student_id: UUID, document_id: UUID) -> list[LearningProgress]:
        result = await self.db.execute(
            select(LearningProgress)
            .where(
                LearningProgress.student_id == student_id,
                LearningProgress.document_id == document_id,
            )
            .order_by(LearningProgress.last_accessed_at.desc())
        )
        return list(result.scalars().all())

    async def list_for_students_document(
        self, student_ids: list[UUID], document_id: UUID
    ) -> list[LearningProgress]:
        if not student_ids:
            return []
        result = await self.db.execute(
            select(LearningProgress).where(
                LearningProgress.student_id.in_(student_ids),
                LearningProgress.document_id == document_id,
            )
        )
        return list(result.scalars().all())

    async def completed_topic_count(self, student_id: UUID) -> int:
        result = await self.db.execute(
            select(func.count()).select_from(LearningProgress).where(
                LearningProgress.student_id == student_id,
                LearningProgress.completed.is_(True),
            )
        )
        return result.scalar_one()

    async def total_time(self, student_id: UUID) -> int:
        result = await self.db.execute(
            select(func.coalesce(func.sum(LearningProgress.time_spent_seconds), 0)).where(
                LearningProgress.student_id == student_id
            )
        )
        return int(result.scalar_one())

    async def weekly_time(self, student_id: UUID, since: datetime) -> list[tuple]:
        day = func.date(LearningProgress.last_accessed_at)
        result = await self.db.execute(
            select(day, func.coalesce(func.sum(LearningProgress.time_spent_seconds), 0))
            .where(
                LearningProgress.student_id == student_id,
                LearningProgress.last_accessed_at >= since,
            )
            .group_by(day)
            .order_by(day)
        )
        return list(result.all())

    async def average_completion(self, student_ids: list[UUID]) -> float | None:
        if not student_ids:
            return None
        result = await self.db.execute(
            select(func.avg(LearningProgress.completion_percent)).where(
                LearningProgress.student_id.in_(student_ids)
            )
        )
        value = result.scalar_one()
        return float(value) if value is not None else None

    async def last_access(self, student_id: UUID) -> datetime | None:
        result = await self.db.execute(
            select(func.max(LearningProgress.last_accessed_at)).where(
                LearningProgress.student_id == student_id
            )
        )
        return result.scalar_one()
