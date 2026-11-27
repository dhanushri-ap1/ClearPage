from uuid import uuid4
import pytest
from httpx import AsyncClient

from app.core.dependencies import get_current_student, get_current_teacher, get_current_user
from app.main import app


@pytest.mark.asyncio
async def test_quiz_attempt_scoring_server_side(client: AsyncClient, make_teacher, make_student):
    teacher = await make_teacher()
    student = await make_student()

    # Step 1: Student creates document
    app.dependency_overrides[get_current_user] = lambda: student
    app.dependency_overrides[get_current_student] = lambda: student

    doc_resp = await client.post(
        "/api/v1/documents",
        json={
            "title": "Bio Quiz Doc",
            "original_filename": "bio.pdf",
            "file_type": "pdf",
            "file_size": 2048,
        },
    )
    doc_id = doc_resp.json()["id"]

    # Step 2: Student creates quiz
    q1_id = str(uuid4())
    q2_id = str(uuid4())
    quiz_resp = await client.post(
        "/api/v1/quizzes",
        json={
            "document_id": doc_id,
            "title": "Cells Quiz",
            "description": "Basic cell biology",
            "difficulty": "easy",
            "questions": [
                {
                    "id": q1_id,
                    "prompt": "What is the powerhouse of the cell?",
                    "options": ["Nucleus", "Mitochondria", "Ribosome", "Chloroplast"],
                    "correct_option_index": 1,
                    "explanation": "Mitochondria generates ATP.",
                },
                {
                    "id": q2_id,
                    "prompt": "What surrounds plant cells?",
                    "options": ["Cell wall", "Pellicle", "Capsule", "Cytosol"],
                    "correct_option_index": 0,
                    "explanation": "Plants have a cellulose cell wall.",
                },
            ],
        },
    )
    assert quiz_resp.status_code == 201
    quiz_id = quiz_resp.json()["id"]

    # Step 3: Student fetches quiz (must NOT reveal correct_option_index or explanation)
    fetch_resp = await client.get(f"/api/v1/quizzes/{quiz_id}")
    assert fetch_resp.status_code == 200
    fetch_data = fetch_resp.json()
    assert "correct_option_index" not in fetch_data["questions"][0]
    assert "explanation" not in fetch_data["questions"][0]

    # Step 4: Student submits attempt (Question 1 correct = 1, Question 2 wrong = 2)
    attempt_resp = await client.post(
        f"/api/v1/quizzes/{quiz_id}/attempts",
        json={"selected_answers": {q1_id: 1, q2_id: 2}},
    )
    assert attempt_resp.status_code == 201
    attempt_data = attempt_resp.json()
    assert attempt_data["total_questions"] == 2
    assert attempt_data["correct_count"] == 1
    assert attempt_data["score_percent"] == 50.0
