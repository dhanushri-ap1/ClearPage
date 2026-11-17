from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.enums import UserRole
from app.core.exceptions import ForbiddenError, NotFoundError, ValidationFailedError
from app.models.quiz import Quiz, QuizAttempt
from app.models.user import UserProfile
from app.repositories.quiz_repository import QuizRepository
from app.schemas.quiz import (
    QuizAttemptCreate,
    QuizAttemptRead,
    QuizCreate,
    QuestionResult,
    questions_to_storage,
)
from app.services.access import AccessService


class QuizService:
    def __init__(self, db: AsyncSession) -> None:
        self.quizzes = QuizRepository(db)
        self.access = AccessService(db)

    async def create(self, user: UserProfile, payload: QuizCreate) -> Quiz:
        document = await self.access.get_document_for_viewer(user, payload.document_id)
        if user.role == UserRole.STUDENT and document.owner_id != user.id:
            raise ForbiddenError("You cannot create a quiz for this document.")
        quiz = Quiz(
            document_id=document.id,
            created_by_id=user.id,
            title=payload.title.strip(),
            description=payload.description,
            difficulty=payload.difficulty.value,
            questions=questions_to_storage(payload.questions),
        )
        return await self.quizzes.add(quiz)

    async def get(self, user: UserProfile, quiz_id: UUID) -> Quiz:
        quiz = await self.quizzes.get(quiz_id)
        if not quiz:
            raise NotFoundError("Quiz not found.")
        await self.access.get_document_for_viewer(user, quiz.document_id)
        return quiz

    async def list_for_document(self, user: UserProfile, document_id: UUID) -> list[Quiz]:
        await self.access.get_document_for_viewer(user, document_id)
        return await self.quizzes.list_for_document(document_id)

    def score(self, quiz: Quiz, selected: dict[str, int]) -> tuple[int, int, float, list[QuestionResult]]:
        questions = quiz.questions or []
        if not questions:
            raise ValidationFailedError("Quiz has no questions.")
        results: list[QuestionResult] = []
        correct = 0
        for raw in questions:
            qid = str(raw["id"])
            correct_idx = int(raw["correct_option_index"])
            selected_idx = selected.get(qid)
            is_correct = selected_idx is not None and selected_idx == correct_idx
            if is_correct:
                correct += 1
            results.append(
                QuestionResult(
                    question_id=UUID(qid),
                    selected_index=selected_idx,
                    correct_option_index=correct_idx,
                    is_correct=is_correct,
                    explanation=raw.get("explanation", ""),
                )
            )
        total = len(questions)
        percent = round((correct / total) * 100, 2)
        return correct, total, percent, results

    async def submit_attempt(
        self, user: UserProfile, quiz_id: UUID, payload: QuizAttemptCreate
    ) -> QuizAttemptRead:
        self.access.require_student(user)
        quiz = await self.get(user, quiz_id)
        correct, total, percent, results = self.score(quiz, payload.selected_answers)
        attempt = await self.quizzes.add_attempt(
            QuizAttempt(
                quiz_id=quiz.id,
                student_id=user.id,
                selected_answers=payload.selected_answers,
                score_percent=percent,
                correct_count=correct,
                total_questions=total,
            )
        )
        return QuizAttemptRead.model_validate(attempt).model_copy(update={"results": results})

    async def list_attempts(self, user: UserProfile, quiz_id: UUID) -> list[QuizAttempt]:
        quiz = await self.get(user, quiz_id)
        if user.role == UserRole.STUDENT:
            return await self.quizzes.list_attempts(quiz.id, student_id=user.id)
        student_ids = await self.access.visible_owner_ids(user)
        attempts = await self.quizzes.list_attempts(quiz.id)
        return [a for a in attempts if a.student_id in student_ids]

    async def history_me(self, user: UserProfile) -> list[QuizAttempt]:
        self.access.require_student(user)
        return await self.quizzes.list_attempts_for_student(user.id)
