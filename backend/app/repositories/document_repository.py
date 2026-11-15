from uuid import UUID

from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.document import Document
from app.utils.pagination import PaginationParams


class DocumentRepository:
    def __init__(self, db: AsyncSession) -> None:
        self.db = db

    async def get(self, document_id: UUID) -> Document | None:
        return await self.db.get(Document, document_id)

    async def add(self, document: Document) -> Document:
        self.db.add(document)
        await self.db.flush()
        await self.db.refresh(document)
        return document

    async def delete(self, document: Document) -> None:
        await self.db.delete(document)
        await self.db.flush()

    async def list_for_owners(
        self,
        owner_ids: list[UUID],
        pagination: PaginationParams,
        q: str | None = None,
        file_type: str | None = None,
        status: str | None = None,
    ) -> tuple[list[Document], int]:
        if not owner_ids:
            return [], 0
        filters = [Document.owner_id.in_(owner_ids)]
        if q:
            like = f"%{q}%"
            filters.append(or_(Document.title.ilike(like), Document.original_filename.ilike(like)))
        if file_type:
            filters.append(Document.file_type == file_type)
        if status:
            filters.append(Document.processing_status == status)
        count_q = select(func.count()).select_from(Document).where(*filters)
        total = (await self.db.execute(count_q)).scalar_one()
        result = await self.db.execute(
            select(Document)
            .where(*filters)
            .order_by(Document.created_at.desc())
            .offset(pagination.offset)
            .limit(pagination.page_size)
        )
        return list(result.scalars().all()), total

    async def count_for_owner(self, owner_id: UUID) -> int:
        result = await self.db.execute(
            select(func.count()).select_from(Document).where(Document.owner_id == owner_id)
        )
        return result.scalar_one()
