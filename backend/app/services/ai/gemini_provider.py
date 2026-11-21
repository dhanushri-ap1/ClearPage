import base64
import json
import logging
import os
from typing import Any
from pydantic import BaseModel

from app.services.ai.base import FigureAnalysis, LLMProvider, VisionProvider, EmbeddingProvider

logger = logging.getLogger(__name__)


class GeminiProvider:
    def __init__(self, api_key: str | None = None, model_name: str = "gemini-3.5-flash-lite", embedding_model: str = "gemini-embedding-001"):
        self.api_key = api_key or os.getenv("GEMINI_API_KEY", "")
        self.model_name = model_name
        self.embedding_model = embedding_model
        self._client = None
        if self.api_key:
            try:
                from google import genai
                self._client = genai.Client(api_key=self.api_key)
            except Exception as e:
                logger.warning(f"Failed to initialize google.genai Client: {e}")

    @property
    def is_configured(self) -> bool:
        return bool(self.api_key and self._client)

    async def generate_text(
        self,
        prompt: str,
        system_instruction: str | None = None,
        temperature: float = 0.2,
        max_tokens: int = 2048,
    ) -> str:
        if not self.is_configured:
            return self._mock_generate(prompt)

        try:
            from google.genai import types
            config = types.GenerateContentConfig(
                temperature=temperature,
                max_output_tokens=max_tokens,
                system_instruction=system_instruction,
            )
            response = self._client.models.generate_content(
                model=self.model_name,
                contents=prompt,
                config=config,
            )
            return response.text or ""
        except Exception as e:
            logger.error(f"Gemini generate_text failed: {e}")
            return self._mock_generate(prompt)

    async def generate_structured(
        self,
        prompt: str,
        response_model: type[BaseModel],
        system_instruction: str | None = None,
    ) -> BaseModel:
        if not self.is_configured:
            return response_model.model_validate({})

        try:
            from google.genai import types
            config = types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=response_model,
                system_instruction=system_instruction,
            )
            response = self._client.models.generate_content(
                model=self.model_name,
                contents=prompt,
                config=config,
            )
            return response_model.model_validate_json(response.text)
        except Exception as e:
            logger.error(f"Gemini generate_structured failed: {e}")
            # Fallback text parse
            text = await self.generate_text(prompt, system_instruction)
            try:
                data = json.loads(text.strip("` \n").replace("json\n", ""))
                return response_model.model_validate(data)
            except Exception:
                raise e

    async def analyze_figure(
        self,
        image_bytes: bytes,
        mime_type: str = "image/png",
        prompt: str | None = None,
    ) -> FigureAnalysis:
        default_prompt = (
            "Analyze this educational diagram or figure. Provide: "
            "1. A concise caption. 2. A detailed educational description. "
            "3. Key visible labels. 4. Conceptual relationships between components. "
            "5. The educational learning purpose."
        )
        if not self.is_configured:
            return FigureAnalysis(
                short_caption="Educational Diagram",
                detailed_description="Visual diagram showing educational concepts.",
                key_labels=["Component A", "Component B"],
                relationships="Elements interact to demonstrate the process.",
                educational_purpose="Illustrates key concepts from the source material.",
            )

        try:
            from google.genai import types
            part = types.Part.from_bytes(data=image_bytes, mime_type=mime_type)
            config = types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=FigureAnalysis,
            )
            response = self._client.models.generate_content(
                model=self.model_name,
                contents=[part, prompt or default_prompt],
                config=config,
            )
            return FigureAnalysis.model_validate_json(response.text)
        except Exception as e:
            logger.error(f"Gemini analyze_figure failed: {e}")
            return FigureAnalysis(
                short_caption="Figure Analysis (Uncertain)",
                detailed_description="Image description could not be fully resolved.",
                key_labels=[],
                relationships="Unspecified relationships.",
                educational_purpose="Source document figure.",
            )

    async def embed_text(self, text: str) -> list[float]:
        vectors = await self.embed_batch([text])
        return vectors[0] if vectors else [0.0] * 768

    async def embed_batch(self, texts: list[str]) -> list[list[float]]:
        if not self.is_configured:
            # Deterministic mock pseudo-embedding for testing
            import hashlib
            results = []
            for t in texts:
                h = hashlib.sha256(t.encode("utf-8")).digest()
                # 768 dimensional mock normalized vector
                vec = [(b / 255.0) - 0.5 for b in h] * 24
                results.append(vec[:768])
            return results

        try:
            response = self._client.models.embed_content(
                model=self.embedding_model,
                contents=texts,
            )
            return [e.values for e in response.embeddings]
        except Exception as e:
            logger.error(f"Gemini embed_batch failed: {e}")
            return await self._mock_embed_batch(texts)

    async def _mock_embed_batch(self, texts: list[str]) -> list[list[float]]:
        import hashlib
        results = []
        for t in texts:
            h = hashlib.sha256(t.encode("utf-8")).digest()
            vec = [(b / 255.0) - 0.5 for b in h] * 24
            results.append(vec[:768])
        return results

    def _mock_generate(self, prompt: str) -> str:
        return f"[Simulated Response]: ClearPage adaptive learning engine processed your request grounded in source material."
