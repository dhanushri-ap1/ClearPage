from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Query, status

from app.core.enums import ReviewStatus
from app.core.dependencies import CurrentTeacher, CurrentUser, DbSession
from app.schemas.common import Paginated
from app.schemas.review import ReviewCreate, ReviewDecision, ReviewRead, ReviewUpdate
from app.services.review_service import ReviewService
from app.utils.pagination import PaginationParams, pagination_query

router = APIRouter(prefix="/reviews", tags=["reviews"])


@router.post("", response_model=ReviewRead, status_code=status.HTTP_201_CREATED)
async def create_review(payload: ReviewCreate, teacher: CurrentTeacher, db: DbSession):
    service = ReviewService(db)
    review = await service.create(teacher, payload)
    return service.to_read(teacher, review)


@router.get("", response_model=Paginated[ReviewRead])
async def list_reviews(
    user: CurrentUser,
    db: DbSession,
    pagination: Annotated[PaginationParams, pagination_query],
    status_filter: str | None = Query(default=None, alias="status"),
):
    service = ReviewService(db)
    items, total = await service.list(user, pagination, status_filter)
    return Paginated(
        items=[service.to_read(user, item) for item in items],
        page=pagination.page,
        page_size=pagination.page_size,
        total=total,
    )


@router.get("/{review_id}", response_model=ReviewRead)
async def get_review(review_id: UUID, user: CurrentUser, db: DbSession):
    service = ReviewService(db)
    review = await service.get(user, review_id)
    return service.to_read(user, review)


@router.patch("/{review_id}", response_model=ReviewRead)
async def update_review(review_id: UUID, payload: ReviewUpdate, teacher: CurrentTeacher, db: DbSession):
    service = ReviewService(db)
    review = await service.update(teacher, review_id, payload)
    return service.to_read(teacher, review)


@router.post("/{review_id}/approve", response_model=ReviewRead)
async def approve_review(review_id: UUID, teacher: CurrentTeacher, db: DbSession, payload: ReviewDecision | None = None):
    service = ReviewService(db)
    review = await service.decide(teacher, review_id, ReviewStatus.APPROVED, payload or ReviewDecision())
    return service.to_read(teacher, review)


@router.post("/{review_id}/reject", response_model=ReviewRead)
async def reject_review(review_id: UUID, teacher: CurrentTeacher, db: DbSession, payload: ReviewDecision | None = None):
    service = ReviewService(db)
    review = await service.decide(teacher, review_id, ReviewStatus.REJECTED, payload or ReviewDecision())
    return service.to_read(teacher, review)


@router.post("/{review_id}/request-revision", response_model=ReviewRead)
async def request_revision(
    review_id: UUID, teacher: CurrentTeacher, db: DbSession, payload: ReviewDecision | None = None
):
    service = ReviewService(db)
    review = await service.decide(
        teacher, review_id, ReviewStatus.NEEDS_REVISION, payload or ReviewDecision()
    )
    return service.to_read(teacher, review)
