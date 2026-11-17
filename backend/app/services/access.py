from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.enums import UserRole
from app.core.exceptions import ForbiddenError, NotFoundError
from app.models.document import Document
from app.models.user import UserProfile
from app.repositories.classroom_repository import ClassroomRepository
from app.repositories.document_repository import DocumentRepository


class AccessService:
    def __init__(self, db: AsyncSession) -> None:
        self.classrooms = ClassroomRepository(db)
        self.documents = DocumentRepository(db)

    def require_teacher(self, user: UserProfile) -> None:
        if user.role != UserRole.TEACHER:
            raise ForbiddenError("Teacher access required.")

    def require_student(self, user: UserProfile) -> None:
        if user.role != UserRole.STUDENT:
            raise ForbiddenError("Student access required.")

    async def teacher_can_access_student(self, teacher: UserProfile, student_id: UUID) -> None:
        self.require_teacher(teacher)
        if not await self.classrooms.teacher_owns_student(teacher.id, student_id):
            raise ForbiddenError("This student is not in your classes.")

    async def visible_owner_ids(self, user: UserProfile) -> list[UUID]:
        if user.role == UserRole.STUDENT:
            return [user.id]
        ids = await self.classrooms.student_ids_for_teacher(user.id)
        return ids

    async def get_document_for_viewer(self, user: UserProfile, document_id: UUID) -> Document:
        document = await self.documents.get(document_id)
        if not document:
            raise NotFoundError("Document not found.")
        if user.role == UserRole.STUDENT:
            if document.owner_id != user.id:
                raise ForbiddenError("You can only access your own documents.")
            return document
        if document.owner_id == user.id:
            return document
        await self.teacher_can_access_student(user, document.owner_id)
        return document

    async def require_document_owner(self, user: UserProfile, document_id: UUID) -> Document:
        document = await self.documents.get(document_id)
        if not document:
            raise NotFoundError("Document not found.")
        if document.owner_id != user.id:
            raise ForbiddenError("Only the document owner can change this document.")
        return document
