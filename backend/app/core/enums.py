from enum import StrEnum


class UserRole(StrEnum):
    STUDENT = "student"
    TEACHER = "teacher"


class LearningMode(StrEnum):
    DYSLEXIA = "dyslexia"
    ADHD = "adhd"
    LOW_VISION = "low_vision"
    ORIGINAL = "original"


class ProcessingStatus(StrEnum):
    UPLOADED = "uploaded"
    PROCESSING = "processing"
    COMPLETED = "completed"
    FAILED = "failed"


class EnrollmentStatus(StrEnum):
    ACTIVE = "active"
    REMOVED = "removed"


class QuizDifficulty(StrEnum):
    EASY = "easy"
    MEDIUM = "medium"
    HARD = "hard"


class ReviewStatus(StrEnum):
    PENDING = "pending"
    APPROVED = "approved"
    REJECTED = "rejected"
    NEEDS_REVISION = "needs_revision"


class VerificationStatus(StrEnum):
    NOT_CHECKED = "not_checked"
    PASSED = "passed"
    FAILED = "failed"


class FileType(StrEnum):
    PDF = "pdf"
    PNG = "png"
    JPG = "jpg"
    JPEG = "jpeg"


ALLOWED_FILE_TYPES = {FileType.PDF, FileType.PNG, FileType.JPG, FileType.JPEG}
ALLOWED_CONTENT_TYPES = {
    "application/pdf": FileType.PDF,
    "image/png": FileType.PNG,
    "image/jpeg": FileType.JPEG,
    "image/jpg": FileType.JPG,
}
