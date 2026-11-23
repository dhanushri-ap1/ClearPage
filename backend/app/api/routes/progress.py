from uuid import UUID

from fastapi import APIRouter, status

from app.core.dependencies import CurrentStudent, CurrentTeacher, CurrentUser, DbSession
from app.schemas.progress import ClassroomProgressSummary, ProgressRead, ProgressUpsert
from app.services.progress_service import ProgressService

router = APIRouter(prefix="/progress", tags=["progress"])


@router.post("", response_model=ProgressRead, status_code=status.HTTP_201_CREATED)
async def record_progress(payload: ProgressUpsert, user: CurrentStudent, db: DbSession):
    return await ProgressService(db).upsert(user, payload)


@router.get("/me", response_model=list[ProgressRead])
async def my_progress(user: CurrentStudent, db: DbSession):
    return await ProgressService(db).list_mine(user)


@router.get("/documents/{document_id}", response_model=list[ProgressRead])
async def document_progress(document_id: UUID, user: CurrentUser, db: DbSession):
    return await ProgressService(db).list_for_document(user, document_id)


@router.get("/students/{student_id}", response_model=list[ProgressRead])
async def student_progress(student_id: UUID, teacher: CurrentTeacher, db: DbSession):
    return await ProgressService(db).list_for_student(teacher, student_id)


@router.get("/classrooms/{classroom_id}", response_model=ClassroomProgressSummary)
async def classroom_progress(classroom_id: UUID, teacher: CurrentTeacher, db: DbSession):
    return await ProgressService(db).classroom_summary(teacher, classroom_id)
