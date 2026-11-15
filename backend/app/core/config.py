from functools import lru_cache
from typing import Literal

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    DATABASE_URL: str = "postgresql+asyncpg://postgres:postgres@localhost:5432/postgres"
    SUPABASE_URL: str = ""
    SUPABASE_ANON_KEY: str = ""
    SUPABASE_JWT_SECRET: str = "change-me-in-development-only"
    SUPABASE_JWT_AUDIENCE: str = "authenticated"
    GEMINI_API_KEY: str = ""
    GEMINI_PHOTO_MODEL: str = "gemini-3.5-flash-lite"
    FRONTEND_URL: str = "http://localhost:3000"
    ENVIRONMENT: Literal["development", "test", "production"] = "development"
    API_TITLE: str = "ClearPage API"
    AUTH_DEV_BYPASS: bool = False
    DEV_STORAGE_DIR: str = "./storage"
    MAX_UPLOAD_BYTES: int = Field(default=20 * 1024 * 1024)

    @field_validator("DATABASE_URL")
    @classmethod
    def ensure_async_postgres(cls, value: str) -> str:
        if value.startswith("postgresql://"):
            return value.replace("postgresql://", "postgresql+asyncpg://", 1)
        if value.startswith("postgres://"):
            return value.replace("postgres://", "postgresql+asyncpg://", 1)
        return value

    @property
    def is_production(self) -> bool:
        return self.ENVIRONMENT == "production"

    @property
    def is_development(self) -> bool:
        return self.ENVIRONMENT == "development"

    @property
    def dev_bypass_enabled(self) -> bool:
        return bool(self.AUTH_DEV_BYPASS) and self.ENVIRONMENT == "development"

    @property
    def cors_origins(self) -> list[str]:
        origins = {
            self.FRONTEND_URL.rstrip("/"),
            "http://localhost:3000",
            "http://127.0.0.1:3000",
        }
        return [o for o in origins if o]


@lru_cache
def get_settings() -> Settings:
    return Settings()
