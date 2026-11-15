from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.enums import ReviewStatus
from app.models.review import ContentReview
from app.utils.pagination import PaginationParams


class ReviewRepository:
    def __init__(self, db: AsyncSession) -> None:
        self.db = db

    async def get(self, review_id: UUID) -> ContentReview | None:
        return await self.db.get(ContentReview, review_id)

    async def add(self, review: ContentReview) -> ContentReview:
        self.db.add(review)
        await self.db.flush()
        await self.db.refresh(review)
        return review

    async def list_for_students(
        self,
        student_ids: list[UUID],
        pagination: PaginationParams,
        status: str | None = None,
    ) -> tuple[list[ContentReview], int]:
        if not student_ids:
            return [], 0
        filters = [ContentReview.student_id.in_(student_ids)]
        if status:
            filters.append(ContentReview.review_status == status)
        total = (
            await self.db.execute(select(func.count()).select_from(ContentReview).where(*filters))
        ).scalar_one()
        result = await self.db.execute(
            select(ContentReview)
            .where(*filters)
            .order_by(ContentReview.created_at.desc())
            .offset(pagination.offset)
            .limit(pagination.page_size)
        )
        return list(result.scalars().all()), total

    async def pending_count(self, student_ids: list[UUID]) -> int:
        if not student_ids:
            return 0
        result = await self.db.execute(
            select(func.count()).select_from(ContentReview).where(
                ContentReview.student_id.in_(student_ids),
                ContentReview.review_status == ReviewStatus.PENDING.value,
            )
        )
        return result.scalar_one()
