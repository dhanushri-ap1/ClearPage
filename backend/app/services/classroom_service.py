from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.enums import EnrollmentStatus, UserRole
from app.core.exceptions import ConflictError, ForbiddenError, NotFoundError, ValidationFailedError
from app.models.classroom import Classroom
from app.models.enrollment import Enrollment
from app.models.user import UserProfile
from app.repositories.classroom_repository import ClassroomRepository
from app.repositories.quiz_repository import QuizRepository
from app.repositories.user_repository import UserRepository
from app.schemas.classroom import ClassroomCreate, ClassroomUpdate, EnrollmentCreate
from app.schemas.user import StudentSummary
from app.services.access import AccessService


class ClassroomService:
    def __init__(self, db: AsyncSession) -> None:
        self.classrooms = ClassroomRepository(db)
        self.users = UserRepository(db)
        self.quizzes = QuizRepository(db)
        self.access = AccessService(db)

    async def create(self, teacher: UserProfile, payload: ClassroomCreate) -> Classroom:
        self.access.require_teacher(teacher)
        classroom = Classroom(
            teacher_id=teacher.id,
            name=payload.name.strip(),
            description=payload.description,
        )
        return await self.classrooms.add(classroom)

    async def list_for_user(self, user: UserProfile) -> list[Classroom]:
        if user.role == UserRole.TEACHER:
            return await self.classrooms.list_for_teacher(user.id)
        return await self.classrooms.list_for_student(user.id)

    async def get_authorized(self, user: UserProfile, classroom_id: UUID) -> Classroom:
        classroom = await self.classrooms.get(classroom_id)
        if not classroom:
            raise NotFoundError("Classroom not found.")
        if user.role == UserRole.TEACHER:
            if classroom.teacher_id != user.id:
                raise ForbiddenError("You can only access your own classrooms.")
            return classroom
        enrollment = await self.classrooms.get_enrollment(classroom_id, user.id)
        if not enrollment or enrollment.status != EnrollmentStatus.ACTIVE.value:
            raise ForbiddenError("You are not enrolled in this classroom.")
        return classroom

    async def update(self, teacher: UserProfile, classroom_id: UUID, payload: ClassroomUpdate) -> Classroom:
        classroom = await self.get_authorized(teacher, classroom_id)
        self.access.require_teacher(teacher)
        data = payload.model_dump(exclude_unset=True)
        for key, value in data.items():
            setattr(classroom, key, value.strip() if isinstance(value, str) else value)
        return classroom

    async def delete(self, teacher: UserProfile, classroom_id: UUID) -> None:
        classroom = await self.get_authorized(teacher, classroom_id)
        self.access.require_teacher(teacher)
        await self.classrooms.delete(classroom)

    async def student_count(self, classroom_id: UUID) -> int:
        return await self.classrooms.active_student_count(classroom_id)

    async def list_students(self, teacher: UserProfile, classroom_id: UUID) -> list[StudentSummary]:
        classroom = await self.get_authorized(teacher, classroom_id)
        self.access.require_teacher(teacher)
        enrollments = await self.classrooms.list_active_enrollments(classroom.id)
        summaries: list[StudentSummary] = []
        for enrollment in enrollments:
            student = await self.users.get_by_id(enrollment.student_id)
            if not student:
                continue
            avg, _ = await self.quizzes.student_average(student.id)
            summaries.append(
                StudentSummary(
                    id=student.id,
                    name=student.name,
                    email=student.email,
                    avatar_url=student.avatar_url,
                    quiz_average_percent=avg,
                    enrollment_status=enrollment.status,
                )
            )
        return summaries

    async def enroll(self, teacher: UserProfile, classroom_id: UUID, payload: EnrollmentCreate) -> Enrollment:
        classroom = await self.get_authorized(teacher, classroom_id)
        self.access.require_teacher(teacher)
        student = None
        if payload.student_id:
            student = await self.users.get_by_id(payload.student_id)
        elif payload.student_email:
            student = await self.users.get_by_email(payload.student_email.lower())
        if not student:
            raise NotFoundError("Student profile not found.")
        if student.role != UserRole.STUDENT:
            raise ValidationFailedError("Only student accounts can be enrolled.")
        existing = await self.classrooms.get_enrollment(classroom.id, student.id)
        if existing:
            if existing.status == EnrollmentStatus.ACTIVE.value:
                raise ConflictError("Student is already enrolled.")
            existing.status = EnrollmentStatus.ACTIVE.value
            return existing
        return await self.classrooms.add_enrollment(
            Enrollment(
                classroom_id=classroom.id,
                student_id=student.id,
                status=EnrollmentStatus.ACTIVE.value,
            )
        )

    async def remove_student(self, teacher: UserProfile, classroom_id: UUID, student_id: UUID) -> None:
        classroom = await self.get_authorized(teacher, classroom_id)
        self.access.require_teacher(teacher)
        enrollment = await self.classrooms.get_enrollment(classroom.id, student_id)
        if not enrollment or enrollment.status != EnrollmentStatus.ACTIVE.value:
            raise NotFoundError("Enrollment not found.")
        enrollment.status = EnrollmentStatus.REMOVED.value
