from typing import Any, Protocol, runtime_checkable
from pydantic import BaseModel


class FigureAnalysis(BaseModel):
    short_caption: str
    detailed_description: str
    key_labels: list[str] = []
    relationships: str
    educational_purpose: str


class GroundedCitation(BaseModel):
    document_id: str
    page_number: int
    passage: str


class GroundedAnswer(BaseModel):
    answer: str
    citations: list[GroundedCitation] = []
    is_sufficient: bool = True
    suggested_follow_ups: list[str] = []


@runtime_checkable
class LLMProvider(Protocol):
    async def generate_text(
        self,
        prompt: str,
        system_instruction: str | None = None,
        temperature: float = 0.2,
        max_tokens: int = 2048,
    ) -> str:
        ...

    async def generate_structured(
        self,
        prompt: str,
        response_model: type[BaseModel],
        system_instruction: str | None = None,
    ) -> BaseModel:
        ...


@runtime_checkable
class VisionProvider(Protocol):
    async def analyze_figure(
        self,
        image_bytes: bytes,
        mime_type: str = "image/png",
        prompt: str | None = None,
    ) -> FigureAnalysis:
        ...


@runtime_checkable
class EmbeddingProvider(Protocol):
    async def embed_text(self, text: str) -> list[float]:
        ...

    async def embed_batch(self, texts: list[str]) -> list[list[float]]:
        ...
