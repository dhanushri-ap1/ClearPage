import pytest

from app.api.routes import intelligence
from app.services.concept_map import ConceptMapResult, ConceptMapUnavailable


@pytest.mark.asyncio
async def test_concept_map_uses_lesson_excerpts(client, monkeypatch):
    async def generate(lesson):
        assert lesson.title == "Friction"
        assert lesson.passages == ["Bicycle brakes use friction to slow the wheel."]
        return ConceptMapResult(
            layout="branches",
            nodes=[{
                "label": "Bicycle braking",
                "relationship": "An example of friction",
                "source_index": 0,
            }],
        )

    monkeypatch.setattr(intelligence, "generate_concept_map", generate)
    response = await client.post("/api/v1/intelligence/concept-map", json={
        "title": "Friction",
        "passages": ["Bicycle brakes use friction to slow the wheel."],
    })
    assert response.status_code == 200
    assert response.json()["nodes"][0]["source_index"] == 0


@pytest.mark.asyncio
async def test_concept_map_handles_unavailable_provider(client, monkeypatch):
    async def unavailable(_lesson):
        raise ConceptMapUnavailable

    monkeypatch.setattr(intelligence, "generate_concept_map", unavailable)
    response = await client.post("/api/v1/intelligence/concept-map", json={
        "title": "Friction",
        "passages": ["Friction can slow motion."],
    })
    assert response.status_code == 503


@pytest.mark.asyncio
async def test_concept_map_rejects_oversized_excerpt(client):
    response = await client.post("/api/v1/intelligence/concept-map", json={
        "title": "Friction",
        "passages": ["x" * 1201],
    })
    assert response.status_code == 422

