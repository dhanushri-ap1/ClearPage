from __future__ import annotations

from abc import ABC, abstractmethod
from pathlib import Path
from uuid import UUID

from app.core.config import Settings, get_settings


class StorageBackend(ABC):
    """Interface for later Supabase Storage integration."""

    @abstractmethod
    async def store(
        self,
        owner_id: UUID,
        document_id: UUID,
        filename: str,
        content: bytes,
        content_type: str,
    ) -> str:
        raise NotImplementedError

    @abstractmethod
    async def delete(self, storage_path: str) -> None:
        raise NotImplementedError


class LocalStorageBackend(StorageBackend):
    def __init__(self, root: str) -> None:
        self.root = Path(root)
        self.root.mkdir(parents=True, exist_ok=True)

    async def store(
        self,
        owner_id: UUID,
        document_id: UUID,
        filename: str,
        content: bytes,
        content_type: str,
    ) -> str:
        relative = Path(str(owner_id)) / str(document_id) / filename
        dest = self.root / relative
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_bytes(content)
        return str(relative).replace("\\", "/")

    async def delete(self, storage_path: str) -> None:
        path = self.root / storage_path
        if path.exists() and path.is_file():
            path.unlink()


class NullStorageBackend(StorageBackend):
    """Metadata-only uploads: no bytes persisted."""

    async def store(
        self,
        owner_id: UUID,
        document_id: UUID,
        filename: str,
        content: bytes,
        content_type: str,
    ) -> str:
        return f"pending/{owner_id}/{document_id}/{filename}"

    async def delete(self, storage_path: str) -> None:
        return None


def get_storage(settings: Settings | None = None) -> StorageBackend:
    settings = settings or get_settings()
    return LocalStorageBackend(settings.DEV_STORAGE_DIR)
