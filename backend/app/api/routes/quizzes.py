from uuid import UUID

from fastapi import APIRouter, Query, status

from app.core.enums import UserRole
from app.core.dependencies import CurrentStudent, CurrentUser, DbSession
from app.schemas.quiz import (
    QuizAdminRead,
    QuizAttemptCreate,
    QuizAttemptRead,
    QuizCreate,
    QuizQuestionAdmin,
    QuizQuestionPublic,
    QuizRead,
)
from app.services.quiz_service import QuizService

router = APIRouter(prefix="/quizzes", tags=["quizzes"])


def _public_quiz(quiz) -> QuizRead:
    questions = [
        QuizQuestionPublic(id=q["id"], prompt=q["prompt"], options=q["options"]) for q in quiz.questions
    ]
    return QuizRead(
        id=quiz.id,
        document_id=quiz.document_id,
        created_by_id=quiz.created_by_id,
        title=quiz.title,
        description=quiz.description,
        difficulty=quiz.difficulty,
        questions=questions,
        created_at=quiz.created_at,
        updated_at=quiz.updated_at,
    )


def _admin_quiz(quiz) -> QuizAdminRead:
    questions = [
        QuizQuestionAdmin(
            id=q["id"],
            prompt=q["prompt"],
            options=q["options"],
            correct_option_index=q["correct_option_index"],
            explanation=q["explanation"],
        )
        for q in quiz.questions
    ]
    return QuizAdminRead(
        id=quiz.id,
        document_id=quiz.document_id,
        created_by_id=quiz.created_by_id,
        title=quiz.title,
        description=quiz.description,
        difficulty=quiz.difficulty,
        questions=questions,
        created_at=quiz.created_at,
        updated_at=quiz.updated_at,
    )


@router.post("", response_model=QuizAdminRead, status_code=status.HTTP_201_CREATED)
async def create_quiz(payload: QuizCreate, user: CurrentUser, db: DbSession):
    quiz = await QuizService(db).create(user, payload)
    return _admin_quiz(quiz)


@router.get("", response_model=list[QuizRead])
async def list_quizzes(user: CurrentUser, db: DbSession, document_id: UUID = Query(...)):
    quizzes = await QuizService(db).list_for_document(user, document_id)
    if user.role == UserRole.TEACHER:
        return [_admin_quiz(q) for q in quizzes]
    return [_public_quiz(q) for q in quizzes]


@router.get("/attempts/me", response_model=list[QuizAttemptRead])
async def my_attempts(user: CurrentStudent, db: DbSession):
    return await QuizService(db).history_me(user)


@router.get("/{quiz_id}")
async def get_quiz(quiz_id: UUID, user: CurrentUser, db: DbSession):
    quiz = await QuizService(db).get(user, quiz_id)
    if user.role == UserRole.TEACHER:
        return _admin_quiz(quiz)
    return _public_quiz(quiz)


@router.post("/{quiz_id}/attempts", response_model=QuizAttemptRead, status_code=status.HTTP_201_CREATED)
async def submit_attempt(
    quiz_id: UUID, payload: QuizAttemptCreate, user: CurrentStudent, db: DbSession
):
    return await QuizService(db).submit_attempt(user, quiz_id, payload)


@router.get("/{quiz_id}/attempts", response_model=list[QuizAttemptRead])
async def list_attempts(quiz_id: UUID, user: CurrentUser, db: DbSession):
    return await QuizService(db).list_attempts(user, quiz_id)
