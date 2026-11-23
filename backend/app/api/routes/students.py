from uuid import UUID

from fastapi import APIRouter

from app.core.dependencies import CurrentTeacher, DbSession
from app.repositories.user_repository import UserRepository
from app.schemas.progress import ProgressRead
from app.schemas.user import StudentSummary
from app.services.access import AccessService
from app.services.progress_service import ProgressService

router = APIRouter(prefix="/students", tags=["students"])


@router.get("/{student_id}", response_model=StudentSummary)
async def get_student(student_id: UUID, teacher: CurrentTeacher, db: DbSession):
    await AccessService(db).teacher_can_access_student(teacher, student_id)
    student = await UserRepository(db).get_by_id(student_id)
    return StudentSummary(
        id=student.id,
        name=student.name,
        email=student.email,
        avatar_url=student.avatar_url,
    )


@router.get("/{student_id}/progress", response_model=list[ProgressRead])
async def get_student_progress(student_id: UUID, teacher: CurrentTeacher, db: DbSession):
    return await ProgressService(db).list_for_student(teacher, student_id)
