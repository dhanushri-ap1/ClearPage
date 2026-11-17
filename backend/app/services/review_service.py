from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.enums import ReviewStatus, UserRole, VerificationStatus
from app.core.exceptions import ForbiddenError, NotFoundError
from app.models.review import ContentReview
from app.models.user import UserProfile
from app.repositories.review_repository import ReviewRepository
from app.schemas.review import ReviewCreate, ReviewDecision, ReviewRead, ReviewUpdate
from app.services.access import AccessService
from app.utils.pagination import PaginationParams


class ReviewService:
    def __init__(self, db: AsyncSession) -> None:
        self.reviews = ReviewRepository(db)
        self.access = AccessService(db)

    async def create(self, teacher: UserProfile, payload: ReviewCreate) -> ContentReview:
        self.access.require_teacher(teacher)
        await self.access.teacher_can_access_student(teacher, payload.student_id)
        document = await self.access.get_document_for_viewer(teacher, payload.document_id)
        if document.owner_id != payload.student_id:
            raise ForbiddenError("Document does not belong to this student.")
        review = ContentReview(
            document_id=document.id,
            student_id=payload.student_id,
            teacher_id=teacher.id,
            original_passage=payload.original_passage,
            adapted_passage=payload.adapted_passage,
            learning_mode=payload.learning_mode.value,
            source_page_ref=payload.source_page_ref,
            verification_status=VerificationStatus.NOT_CHECKED.value,
            review_status=ReviewStatus.PENDING.value,
        )
        return await self.reviews.add(review)

    async def get(self, user: UserProfile, review_id: UUID) -> ContentReview:
        review = await self.reviews.get(review_id)
        if not review:
            raise NotFoundError("Review not found.")
        await self._authorize(user, review)
        return review

    async def list(
        self, user: UserProfile, pagination: PaginationParams, status: str | None = None
    ) -> tuple[list[ContentReview], int]:
        if user.role == UserRole.STUDENT:
            ids = [user.id]
        else:
            ids = await self.access.visible_owner_ids(user)
        return await self.reviews.list_for_students(ids, pagination, status)

    async def update(self, teacher: UserProfile, review_id: UUID, payload: ReviewUpdate) -> ContentReview:
        review = await self.get(teacher, review_id)
        self.access.require_teacher(teacher)
        data = payload.model_dump(exclude_unset=True)
        for key, value in data.items():
            if hasattr(value, "value"):
                value = value.value
            setattr(review, key, value)
        return review

    async def decide(
        self, teacher: UserProfile, review_id: UUID, status: ReviewStatus, payload: ReviewDecision
    ) -> ContentReview:
        review = await self.get(teacher, review_id)
        self.access.require_teacher(teacher)
        review.review_status = status.value
        review.teacher_id = teacher.id
        if payload.teacher_comments is not None:
            review.teacher_comments = payload.teacher_comments
        return review

    def to_read(self, user: UserProfile, review: ContentReview) -> ReviewRead:
        data = ReviewRead.model_validate(review)
        if user.role == UserRole.STUDENT and review.review_status == ReviewStatus.PENDING.value:
            return data.model_copy(update={"adapted_passage": None})
        return data

    async def _authorize(self, user: UserProfile, review: ContentReview) -> None:
        if user.role == UserRole.STUDENT:
            if review.student_id != user.id:
                raise ForbiddenError("You can only view your own review outcomes.")
            return
        await self.access.teacher_can_access_student(user, review.student_id)
