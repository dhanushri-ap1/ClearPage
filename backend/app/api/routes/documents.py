from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, File, Form, Query, UploadFile, status

from app.core.dependencies import CurrentUser, DbSession
from app.schemas.common import Paginated
from app.schemas.document import DocumentCreate, DocumentRead, DocumentUpdate
from app.services.document_service import DocumentService
from app.utils.pagination import PaginationParams, pagination_query

router = APIRouter(prefix="/documents", tags=["documents"])


@router.post("", response_model=DocumentRead, status_code=status.HTTP_201_CREATED)
async def create_document(payload: DocumentCreate, user: CurrentUser, db: DbSession):
    return await DocumentService(db).create_from_metadata(user, payload)


@router.post("/upload", response_model=DocumentRead, status_code=status.HTTP_201_CREATED)
async def upload_document(
    user: CurrentUser,
    db: DbSession,
    file: UploadFile = File(...),
    title: str | None = Form(default=None),
):
    content = await file.read()
    return await DocumentService(db).create_from_upload(
        user, file.filename or "upload.bin", content, file.content_type, title
    )


@router.get("", response_model=Paginated[DocumentRead])
async def list_documents(
    user: CurrentUser,
    db: DbSession,
    pagination: Annotated[PaginationParams, pagination_query],
    q: str | None = Query(default=None),
    file_type: str | None = Query(default=None),
    status_filter: str | None = Query(default=None, alias="status"),
):
    items, total = await DocumentService(db).list_documents(
        user, pagination, q, file_type, status_filter
    )
    return Paginated(items=items, page=pagination.page, page_size=pagination.page_size, total=total)


@router.get("/{document_id}", response_model=DocumentRead)
async def get_document(document_id: UUID, user: CurrentUser, db: DbSession):
    return await DocumentService(db).get(user, document_id)


@router.patch("/{document_id}", response_model=DocumentRead)
async def update_document(document_id: UUID, payload: DocumentUpdate, user: CurrentUser, db: DbSession):
    return await DocumentService(db).update(user, document_id, payload)


@router.delete("/{document_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_document(document_id: UUID, user: CurrentUser, db: DbSession):
    await DocumentService(db).delete(user, document_id)
    return None
