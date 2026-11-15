from pathlib import Path

from app.core.enums import ALLOWED_CONTENT_TYPES, ALLOWED_FILE_TYPES, FileType
from app.core.exceptions import ValidationFailedError


def infer_file_type(filename: str, content_type: str | None) -> FileType:
    suffix = Path(filename).suffix.lower().lstrip(".")
    if content_type and content_type in ALLOWED_CONTENT_TYPES:
        guessed = ALLOWED_CONTENT_TYPES[content_type]
        if suffix in {"jpg", "jpeg"} and guessed in {FileType.JPG, FileType.JPEG}:
            return FileType(suffix) if suffix in ALLOWED_FILE_TYPES else guessed
        return guessed
    if suffix in ALLOWED_FILE_TYPES:
        return FileType(suffix)
    raise ValidationFailedError("Unsupported file type. Allowed: PDF, PNG, JPG, JPEG.")


def validate_file_size(size: int, max_bytes: int) -> None:
    if size <= 0:
        raise ValidationFailedError("File is empty.")
    if size > max_bytes:
        raise ValidationFailedError(f"File exceeds the {max_bytes // (1024 * 1024)} MB limit.")
