import os
from functools import lru_cache
from app.services.ai.base import LLMProvider, VisionProvider, EmbeddingProvider
from app.services.ai.gemini_provider import GeminiProvider


class AIServiceFactory:
    @staticmethod
    @lru_cache
    def get_llm_provider() -> LLMProvider:
        api_key = os.getenv("GEMINI_API_KEY", "")
        return GeminiProvider(api_key=api_key)

    @staticmethod
    @lru_cache
    def get_vision_provider() -> VisionProvider:
        api_key = os.getenv("GEMINI_API_KEY", "")
        return GeminiProvider(api_key=api_key)

    @staticmethod
    @lru_cache
    def get_embedding_provider() -> EmbeddingProvider:
        api_key = os.getenv("GEMINI_API_KEY", "")
        return GeminiProvider(api_key=api_key)
