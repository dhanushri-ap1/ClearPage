from uuid import UUID

from fastapi import APIRouter

from app.core.dependencies import CurrentStudent, CurrentTeacher, DbSession
from app.schemas.analytics import ClassroomAnalytics, StudentAnalytics, TeacherAnalytics
from app.services.analytics_service import AnalyticsService

router = APIRouter(prefix="/analytics", tags=["analytics"])


@router.get("/student", response_model=StudentAnalytics)
async def student_analytics(user: CurrentStudent, db: DbSession):
    return await AnalyticsService(db).student(user)


@router.get("/teacher", response_model=TeacherAnalytics)
async def teacher_analytics(user: CurrentTeacher, db: DbSession):
    return await AnalyticsService(db).teacher(user)


@router.get("/classrooms/{classroom_id}", response_model=ClassroomAnalytics)
async def classroom_analytics(classroom_id: UUID, user: CurrentTeacher, db: DbSession):
    return await AnalyticsService(db).classroom(user, classroom_id)
