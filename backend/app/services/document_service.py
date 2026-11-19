from uuid import UUID, uuid4

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.core.enums import ProcessingStatus
from app.core.exceptions import ValidationFailedError
from app.models.document import Document
from app.models.user import UserProfile
from app.repositories.document_repository import DocumentRepository
from app.schemas.document import DocumentCreate, DocumentUpdate
from app.services.access import AccessService
from app.services.storage import StorageBackend, get_storage
from app.utils.files import infer_file_type, validate_file_size
from app.utils.pagination import PaginationParams


class DocumentService:
    def __init__(self, db: AsyncSession, storage: StorageBackend | None = None) -> None:
        self.docs = DocumentRepository(db)
        self.access = AccessService(db)
        self.storage = storage or get_storage()
        self.settings = get_settings()

    async def create_from_metadata(self, user: UserProfile, payload: DocumentCreate) -> Document:
        self.access.require_student(user)
        validate_file_size(payload.file_size, self.settings.MAX_UPLOAD_BYTES)
        title = (payload.title or payload.original_filename).strip()
        document = Document(
            owner_id=user.id,
            title=title,
            original_filename=payload.original_filename,
            file_type=payload.file_type.value,
            file_size=payload.file_size,
            storage_path=None,
            processing_status=ProcessingStatus.UPLOADED.value,
        )
        return await self.docs.add(document)

    async def create_from_upload(
        self,
        user: UserProfile,
        filename: str,
        content: bytes,
        content_type: str | None,
        title: str | None,
    ) -> Document:
        self.access.require_student(user)
        validate_file_size(len(content), self.settings.MAX_UPLOAD_BYTES)
        file_type = infer_file_type(filename, content_type)
        document_id = uuid4()
        path = await self.storage.store(user.id, document_id, filename, content, content_type or "")
        document = Document(
            id=document_id,
            owner_id=user.id,
            title=(title or filename).strip(),
            original_filename=filename,
            file_type=file_type.value,
            file_size=len(content),
            storage_path=path,
            processing_status=ProcessingStatus.UPLOADED.value,
        )
        return await self.docs.add(document)

    async def list_documents(
        self,
        user: UserProfile,
        pagination: PaginationParams,
        q: str | None = None,
        file_type: str | None = None,
        status: str | None = None,
    ) -> tuple[list[Document], int]:
        owner_ids = await self.access.visible_owner_ids(user)
        return await self.docs.list_for_owners(owner_ids, pagination, q, file_type, status)

    async def get(self, user: UserProfile, document_id: UUID) -> Document:
        return await self.access.get_document_for_viewer(user, document_id)

    async def update(self, user: UserProfile, document_id: UUID, payload: DocumentUpdate) -> Document:
        document = await self.access.require_document_owner(user, document_id)
        document.title = payload.title.strip()
        return document

    async def delete(self, user: UserProfile, document_id: UUID) -> None:
        document = await self.access.require_document_owner(user, document_id)
        if document.storage_path:
            await self.storage.delete(document.storage_path)
        await self.docs.delete(document)

    async def set_processing_status(self, document_id: UUID, status: ProcessingStatus) -> Document:
        """Reserved for the future OCR pipeline. Not called on upload."""
        document = await self.docs.get(document_id)
        if not document:
            raise ValidationFailedError("Document not found.")
        document.processing_status = status.value
        return document
