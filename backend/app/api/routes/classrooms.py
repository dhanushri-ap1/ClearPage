from uuid import UUID

from fastapi import APIRouter, status

from app.core.dependencies import CurrentTeacher, CurrentUser, DbSession
from app.schemas.classroom import ClassroomCreate, ClassroomDetail, ClassroomRead, ClassroomUpdate, EnrollmentCreate
from app.schemas.user import StudentSummary
from app.services.classroom_service import ClassroomService

router = APIRouter(prefix="/classrooms", tags=["classrooms"])


async def _to_read(service: ClassroomService, classroom) -> ClassroomRead:
    count = await service.student_count(classroom.id)
    return ClassroomRead.model_validate(classroom).model_copy(update={"student_count": count})


@router.post("", response_model=ClassroomRead, status_code=status.HTTP_201_CREATED)
async def create_classroom(payload: ClassroomCreate, teacher: CurrentTeacher, db: DbSession):
    service = ClassroomService(db)
    classroom = await service.create(teacher, payload)
    return await _to_read(service, classroom)


@router.get("", response_model=list[ClassroomRead])
async def list_classrooms(user: CurrentUser, db: DbSession):
    service = ClassroomService(db)
    rooms = await service.list_for_user(user)
    return [await _to_read(service, room) for room in rooms]


@router.get("/{classroom_id}", response_model=ClassroomDetail)
async def get_classroom(classroom_id: UUID, user: CurrentUser, db: DbSession):
    service = ClassroomService(db)
    classroom = await service.get_authorized(user, classroom_id)
    base = await _to_read(service, classroom)
    students: list[StudentSummary] = []
    if user.role == "teacher":
        students = await service.list_students(user, classroom_id)
    return ClassroomDetail(**base.model_dump(), students=students)


@router.patch("/{classroom_id}", response_model=ClassroomRead)
async def update_classroom(
    classroom_id: UUID, payload: ClassroomUpdate, teacher: CurrentTeacher, db: DbSession
):
    service = ClassroomService(db)
    classroom = await service.update(teacher, classroom_id, payload)
    return await _to_read(service, classroom)


@router.delete("/{classroom_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_classroom(classroom_id: UUID, teacher: CurrentTeacher, db: DbSession):
    await ClassroomService(db).delete(teacher, classroom_id)
    return None


@router.get("/{classroom_id}/students", response_model=list[StudentSummary])
async def list_students(classroom_id: UUID, teacher: CurrentTeacher, db: DbSession):
    return await ClassroomService(db).list_students(teacher, classroom_id)


@router.post("/{classroom_id}/students", status_code=status.HTTP_201_CREATED)
async def enroll_student(
    classroom_id: UUID, payload: EnrollmentCreate, teacher: CurrentTeacher, db: DbSession
):
    enrollment = await ClassroomService(db).enroll(teacher, classroom_id, payload)
    return {"id": enrollment.id, "classroom_id": enrollment.classroom_id, "student_id": enrollment.student_id, "status": enrollment.status}


@router.delete("/{classroom_id}/students/{student_id}", status_code=status.HTTP_204_NO_CONTENT)
async def remove_student(classroom_id: UUID, student_id: UUID, teacher: CurrentTeacher, db: DbSession):
    await ClassroomService(db).remove_student(teacher, classroom_id, student_id)
    return None
