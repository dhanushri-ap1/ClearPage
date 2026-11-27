import pytest
from httpx import AsyncClient

from app.core.dependencies import get_current_student, get_current_user
from app.main import app


@pytest.mark.asyncio
async def test_document_metadata_and_progress(client: AsyncClient, make_student):
    student = await make_student()

    app.dependency_overrides[get_current_user] = lambda: student
    app.dependency_overrides[get_current_student] = lambda: student

    # 1. Create document
    doc_resp = await client.post(
        "/api/v1/documents",
        json={
            "title": "Photosynthesis Notes",
            "original_filename": "photosynthesis.pdf",
            "file_type": "pdf",
            "file_size": 102400,
        },
    )
    assert doc_resp.status_code == 201
    doc_data = doc_resp.json()
    doc_id = doc_data["id"]
    assert doc_data["title"] == "Photosynthesis Notes"
    assert doc_data["processing_status"] == "uploaded"

    # 2. Record learning progress
    prog_resp = await client.post(
        "/api/v1/progress",
        json={
            "document_id": doc_id,
            "topic": "Light reactions",
            "learning_mode": "dyslexia",
            "completion_percent": 85.5,
            "time_spent_seconds": 360,
            "completed": True,
        },
    )
    assert prog_resp.status_code == 201
    prog_data = prog_resp.json()
    assert prog_data["completion_percent"] == 85.5
    assert prog_data["completed"] is True

    # 3. Retrieve student's own progress
    my_prog_resp = await client.get("/api/v1/progress/me")
    assert my_prog_resp.status_code == 200
    assert len(my_prog_resp.json()) >= 1
