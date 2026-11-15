from datetime import datetime
from uuid import UUID, uuid4

from pydantic import Field, field_validator, model_validator

from app.core.enums import QuizDifficulty
from app.schemas.common import ORMModel


class QuizQuestionIn(ORMModel):
    id: UUID | None = None
    prompt: str = Field(min_length=1, max_length=2000)
    options: list[str] = Field(min_length=2, max_length=8)
    correct_option_index: int = Field(ge=0)
    explanation: str = Field(min_length=1, max_length=4000)

    @model_validator(mode="after")
    def index_in_range(self) -> "QuizQuestionIn":
        if self.correct_option_index >= len(self.options):
            raise ValueError("correct_option_index is out of range.")
        return self


class QuizQuestionPublic(ORMModel):
    id: UUID
    prompt: str
    options: list[str]


class QuizQuestionAdmin(QuizQuestionPublic):
    correct_option_index: int
    explanation: str


class QuizCreate(ORMModel):
    document_id: UUID
    title: str = Field(min_length=1, max_length=300)
    description: str | None = Field(default=None, max_length=2000)
    difficulty: QuizDifficulty = QuizDifficulty.EASY
    questions: list[QuizQuestionIn] = Field(min_length=1, max_length=50)


class QuizRead(ORMModel):
    id: UUID
    document_id: UUID
    created_by_id: UUID
    title: str
    description: str | None
    difficulty: str
    questions: list[QuizQuestionPublic]
    created_at: datetime
    updated_at: datetime


class QuizAdminRead(QuizRead):
    questions: list[QuizQuestionAdmin]


class QuizAttemptCreate(ORMModel):
    selected_answers: dict[str, int] = Field(min_length=1)

    @field_validator("selected_answers")
    @classmethod
    def indexes_non_negative(cls, value: dict[str, int]) -> dict[str, int]:
        for key, idx in value.items():
            if idx < 0:
                raise ValueError(f"Invalid option index for question {key}.")
        return value


class QuestionResult(ORMModel):
    question_id: UUID
    selected_index: int | None
    correct_option_index: int
    is_correct: bool
    explanation: str


class QuizAttemptRead(ORMModel):
    id: UUID
    quiz_id: UUID
    student_id: UUID
    selected_answers: dict[str, int]
    score_percent: float
    correct_count: int
    total_questions: int
    created_at: datetime
    results: list[QuestionResult] | None = None


def questions_to_storage(questions: list[QuizQuestionIn]) -> list[dict]:
    stored = []
    for q in questions:
        stored.append(
            {
                "id": str(q.id or uuid4()),
                "prompt": q.prompt,
                "options": q.options,
                "correct_option_index": q.correct_option_index,
                "explanation": q.explanation,
            }
        )
    return stored
