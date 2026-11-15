from datetime import datetime
from uuid import UUID

from pydantic import Field

from app.core.enums import FileType, ProcessingStatus
from app.schemas.common import ORMModel


class DocumentCreate(ORMModel):
    title: str | None = Field(default=None, max_length=300)
    original_filename: str = Field(min_length=1, max_length=500)
    file_type: FileType
    file_size: int = Field(gt=0, le=20 * 1024 * 1024)


class DocumentUpdate(ORMModel):
    title: str = Field(min_length=1, max_length=300)


class DocumentRead(ORMModel):
    id: UUID
    owner_id: UUID
    title: str
    original_filename: str
    file_type: str
    file_size: int
    storage_path: str | None
    processing_status: ProcessingStatus
    created_at: datetime
    updated_at: datetime
