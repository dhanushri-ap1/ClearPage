import pytest
from uuid import uuid4
from httpx import AsyncClient

from app.core.dependencies import get_current_student, get_current_user
from app.main import app


@pytest.mark.asyncio
async def test_intelligence_pipeline_flow(client: AsyncClient, make_student):
    student = await make_student()
    app.dependency_overrides[get_current_user] = lambda: student
    app.dependency_overrides[get_current_student] = lambda: student

    # 1. Create a document
    doc_resp = await client.post(
        "/api/v1/documents",
        json={
            "title": "Cellular Biology Notes",
            "original_filename": "cells.pdf",
            "file_type": "pdf",
            "file_size": 4096,
        },
    )
    assert doc_resp.status_code == 201
    doc_id = doc_resp.json()["id"]

    # 2. Process document intelligence pipeline
    proc_resp = await client.post(f"/api/v1/intelligence/documents/{doc_id}/process")
    assert proc_resp.status_code == 200
    proc_data = proc_resp.json()
    assert proc_data["status"] == "COMPLETED"
    assert proc_data["total_chunks"] >= 1

    # 3. Grounded AI Tutor
    tutor_resp = await client.post(
        f"/api/v1/intelligence/documents/{doc_id}/tutor",
        json={"query": "How do cells extract energy?", "learning_mode": "dyslexia"},
    )
    assert tutor_resp.status_code == 200
    tutor_data = tutor_resp.json()
    assert tutor_data["is_grounded"] is True
    assert len(tutor_data["citations"]) >= 1

    # 4. Adaptive Learning Engine (Dyslexia Mode)
    adapt_resp = await client.post(
        f"/api/v1/intelligence/documents/{doc_id}/adapt",
        json={"mode": "dyslexia"},
    )
    assert adapt_resp.status_code == 200
    adapt_data = adapt_resp.json()
    assert adapt_data["dyslexia"] is not None
    assert "bullet_summary" in adapt_data["dyslexia"]
    assert "faithfulness" in adapt_data

    # 5. Explainer Video Storyboard & Generation
    vid_resp = await client.post(
        f"/api/v1/intelligence/documents/{doc_id}/video",
        json={"topic_title": "Cell Energy Systems", "style": "narrated_slides"},
    )
    assert vid_resp.status_code == 200
    vid_data = vid_resp.json()
    assert vid_data["status"] == "COMPLETED"
    assert len(vid_data["scenes"]) >= 1
    assert "svg_illustration" in vid_data["scenes"][0]
