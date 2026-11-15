from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.quiz import Quiz, QuizAttempt


class QuizRepository:
    def __init__(self, db: AsyncSession) -> None:
        self.db = db

    async def get(self, quiz_id: UUID) -> Quiz | None:
        return await self.db.get(Quiz, quiz_id)

    async def add(self, quiz: Quiz) -> Quiz:
        self.db.add(quiz)
        await self.db.flush()
        await self.db.refresh(quiz)
        return quiz

    async def list_for_document(self, document_id: UUID) -> list[Quiz]:
        result = await self.db.execute(
            select(Quiz).where(Quiz.document_id == document_id).order_by(Quiz.created_at.desc())
        )
        return list(result.scalars().all())

    async def add_attempt(self, attempt: QuizAttempt) -> QuizAttempt:
        self.db.add(attempt)
        await self.db.flush()
        await self.db.refresh(attempt)
        return attempt

    async def list_attempts(self, quiz_id: UUID, student_id: UUID | None = None) -> list[QuizAttempt]:
        stmt = select(QuizAttempt).where(QuizAttempt.quiz_id == quiz_id)
        if student_id:
            stmt = stmt.where(QuizAttempt.student_id == student_id)
        stmt = stmt.order_by(QuizAttempt.created_at.desc())
        result = await self.db.execute(stmt)
        return list(result.scalars().all())

    async def list_attempts_for_student(self, student_id: UUID) -> list[QuizAttempt]:
        result = await self.db.execute(
            select(QuizAttempt)
            .where(QuizAttempt.student_id == student_id)
            .order_by(QuizAttempt.created_at.desc())
        )
        return list(result.scalars().all())

    async def list_attempts_for_students(self, student_ids: list[UUID]) -> list[QuizAttempt]:
        if not student_ids:
            return []
        result = await self.db.execute(
            select(QuizAttempt)
            .where(QuizAttempt.student_id.in_(student_ids))
            .order_by(QuizAttempt.created_at.desc())
        )
        return list(result.scalars().all())

    async def student_average(self, student_id: UUID) -> tuple[float | None, int]:
        result = await self.db.execute(
            select(func.avg(QuizAttempt.score_percent), func.count()).where(
                QuizAttempt.student_id == student_id
            )
        )
        avg, count = result.one()
        return (float(avg) if avg is not None else None, int(count))

    async def average_for_students(self, student_ids: list[UUID]) -> float | None:
        if not student_ids:
            return None
        result = await self.db.execute(
            select(func.avg(QuizAttempt.score_percent)).where(QuizAttempt.student_id.in_(student_ids))
        )
        value = result.scalar_one()
        return float(value) if value is not None else None
