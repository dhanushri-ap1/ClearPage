import pytest
from httpx import AsyncClient

from app.services.photo_service import (
    PhotoAnalysisResult,
    PhotoAnalysisUnavailable,
    PhotoUnderstandingService,
)


@pytest.mark.asyncio
async def test_voiceover_synthesis_endpoint(client: AsyncClient):
    resp = await client.post(
        "/api/v1/intelligence/speech/voiceover",
        json={"text": "Photosynthesis produces glucose and oxygen.", "slow": True},
    )
    assert resp.status_code == 200
    assert resp.headers["content-type"] == "audio/mpeg"
    assert len(resp.content) > 0


@pytest.mark.asyncio
async def test_photo_analysis_to_points_endpoint(client: AsyncClient, monkeypatch):
    image = b"synthetic test image"
    result = PhotoAnalysisResult(
        main_topic="Friction",
        summary="Friction slows relative motion between surfaces.",
        bullet_points=[{"title": "Rough surfaces", "explanation": "Rough surfaces usually create more friction."}],
        accessibility_mode="dyslexia",
        confidence=0.9,
    )

    async def analyze(self, image_bytes, mime_type, accessibility_mode):
        assert (image_bytes, mime_type, accessibility_mode) == (image, "image/jpeg", "dyslexia")
        return result

    monkeypatch.setattr(PhotoUnderstandingService, "analyze_photo_to_points", analyze)
    resp = await client.post(
        "/api/v1/intelligence/photo/analyze",
        data={"accessibility_mode": "dyslexia"},
        files={"file": ("notes.jpg", image, "image/jpeg")},
    )
    assert resp.status_code == 200
    assert resp.json() == result.model_dump()


@pytest.mark.asyncio
async def test_photo_analysis_reports_unavailable_without_sample_notes(client: AsyncClient, monkeypatch):
    async def unavailable(self, **kwargs):
        raise PhotoAnalysisUnavailable

    monkeypatch.setattr(PhotoUnderstandingService, "analyze_photo_to_points", unavailable)
    resp = await client.post(
        "/api/v1/intelligence/photo/analyze",
        files={"file": ("notes.png", b"synthetic test image", "image/png")},
    )
    assert resp.status_code == 503
    assert "bullet_points" not in resp.json()


@pytest.mark.asyncio
async def test_photo_analysis_rejects_nonimage_upload(client: AsyncClient):
    resp = await client.post(
        "/api/v1/intelligence/photo/analyze",
        files={"file": ("notes.txt", b"plain notes", "text/plain")},
    )
    assert resp.status_code == 415

