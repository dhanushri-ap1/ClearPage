from fastapi import APIRouter

from app.api.routes.analytics import router as analytics_router
from app.api.routes.auth import router as auth_router
from app.api.routes.classrooms import router as classrooms_router
from app.api.routes.documents import router as documents_router
from app.api.routes.intelligence import router as intelligence_router
from app.api.routes.progress import router as progress_router
from app.api.routes.quizzes import router as quizzes_router
from app.api.routes.reviews import router as reviews_router
from app.api.routes.students import router as students_router
from app.api.routes.users import router as users_router

api_router = APIRouter(prefix="/api/v1")

api_router.include_router(auth_router)
api_router.include_router(users_router)
api_router.include_router(documents_router)
api_router.include_router(classrooms_router)
api_router.include_router(progress_router)
api_router.include_router(quizzes_router)
api_router.include_router(reviews_router)
api_router.include_router(analytics_router)
api_router.include_router(students_router)
api_router.include_router(intelligence_router)
