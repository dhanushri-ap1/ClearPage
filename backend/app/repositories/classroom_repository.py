from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.enums import EnrollmentStatus
from app.models.classroom import Classroom
from app.models.enrollment import Enrollment


class ClassroomRepository:
    def __init__(self, db: AsyncSession) -> None:
        self.db = db

    async def get(self, classroom_id: UUID) -> Classroom | None:
        return await self.db.get(Classroom, classroom_id)

    async def add(self, classroom: Classroom) -> Classroom:
        self.db.add(classroom)
        await self.db.flush()
        await self.db.refresh(classroom)
        return classroom

    async def delete(self, classroom: Classroom) -> None:
        await self.db.delete(classroom)
        await self.db.flush()

    async def list_for_teacher(self, teacher_id: UUID) -> list[Classroom]:
        result = await self.db.execute(
            select(Classroom).where(Classroom.teacher_id == teacher_id).order_by(Classroom.created_at.desc())
        )
        return list(result.scalars().all())

    async def list_for_student(self, student_id: UUID) -> list[Classroom]:
        result = await self.db.execute(
            select(Classroom)
            .join(Enrollment, Enrollment.classroom_id == Classroom.id)
            .where(
                Enrollment.student_id == student_id,
                Enrollment.status == EnrollmentStatus.ACTIVE.value,
            )
            .order_by(Classroom.created_at.desc())
        )
        return list(result.scalars().all())

    async def count_for_teacher(self, teacher_id: UUID) -> int:
        result = await self.db.execute(
            select(func.count()).select_from(Classroom).where(Classroom.teacher_id == teacher_id)
        )
        return result.scalar_one()

    async def active_student_count(self, classroom_id: UUID) -> int:
        result = await self.db.execute(
            select(func.count())
            .select_from(Enrollment)
            .where(
                Enrollment.classroom_id == classroom_id,
                Enrollment.status == EnrollmentStatus.ACTIVE.value,
            )
        )
        return result.scalar_one()

    async def get_enrollment(self, classroom_id: UUID, student_id: UUID) -> Enrollment | None:
        result = await self.db.execute(
            select(Enrollment).where(
                Enrollment.classroom_id == classroom_id,
                Enrollment.student_id == student_id,
            )
        )
        return result.scalar_one_or_none()

    async def list_active_enrollments(self, classroom_id: UUID) -> list[Enrollment]:
        result = await self.db.execute(
            select(Enrollment).where(
                Enrollment.classroom_id == classroom_id,
                Enrollment.status == EnrollmentStatus.ACTIVE.value,
            )
        )
        return list(result.scalars().all())

    async def add_enrollment(self, enrollment: Enrollment) -> Enrollment:
        self.db.add(enrollment)
        await self.db.flush()
        await self.db.refresh(enrollment)
        return enrollment

    async def teacher_owns_student(self, teacher_id: UUID, student_id: UUID) -> bool:
        result = await self.db.execute(
            select(func.count())
            .select_from(Enrollment)
            .join(Classroom, Classroom.id == Enrollment.classroom_id)
            .where(
                Classroom.teacher_id == teacher_id,
                Enrollment.student_id == student_id,
                Enrollment.status == EnrollmentStatus.ACTIVE.value,
            )
        )
        return result.scalar_one() > 0

    async def student_ids_for_teacher(self, teacher_id: UUID) -> list[UUID]:
        result = await self.db.execute(
            select(Enrollment.student_id)
            .join(Classroom, Classroom.id == Enrollment.classroom_id)
            .where(
                Classroom.teacher_id == teacher_id,
                Enrollment.status == EnrollmentStatus.ACTIVE.value,
            )
            .distinct()
        )
        return list(result.scalars().all())

    async def unique_enrolled_count(self, teacher_id: UUID) -> int:
        result = await self.db.execute(
            select(func.count(func.distinct(Enrollment.student_id)))
            .select_from(Enrollment)
            .join(Classroom, Classroom.id == Enrollment.classroom_id)
            .where(
                Classroom.teacher_id == teacher_id,
                Enrollment.status == EnrollmentStatus.ACTIVE.value,
            )
        )
        return result.scalar_one()
