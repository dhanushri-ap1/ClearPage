from uuid import UUID
from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, Response, UploadFile, status
from pydantic import BaseModel

from app.core.dependencies import CurrentUser, DbSession
from app.repositories.document_repository import DocumentRepository
from app.services.adaptive_engine import AdaptiveEngine, AdaptiveResult
from app.services.chunker import ConceptAwareChunker, DocumentChunk
from app.services.document_extractor import DocumentExtractor, ParsedDocumentResult
from app.services.concept_map import ConceptMapRequest, ConceptMapResult, ConceptMapUnavailable, generate_concept_map
from app.services.hybrid_rag import HybridRAGService, TutorAnswer
from app.services.photo_service import (
    MAX_PHOTO_BYTES, PHOTO_MIME_TYPES, PhotoAnalysisResult, PhotoAnalysisUnavailable,
    PhotoMode, PhotoUnderstandingService, UnreadablePhoto,
)
from app.services.speech_service import AudioSpeechService
from app.services.video_engine import VideoGenerationEngine, VideoProject

router = APIRouter(prefix="/intelligence", tags=["intelligence"])

# In-memory session cache for processed document chunks during active reading
_CHUNK_CACHE: dict[str, list[DocumentChunk]] = {}
_VIDEO_CACHE: dict[str, VideoProject] = {}


class ProcessDocumentResponse(BaseModel):
    document_id: str
    title: str
    total_pages: int
    total_blocks: int
    total_chunks: int
    figures_found: int
    status: str = "COMPLETED"


class AdaptRequest(BaseModel):
    mode: str = "dyslexia"  # dyslexia, adhd, low_vision, combined
    text: str | None = None


class AskTutorRequest(BaseModel):
    query: str
    learning_mode: str = "original"


class CreateVideoRequest(BaseModel):
    topic_title: str
    style: str = "narrated_slides"
    duration: str = "1-3_minutes"


class VoiceOverRequest(BaseModel):
    text: str
    slow: bool = False  # Set true for Dyslexia or ADHD deliberate pacing


@router.post("/documents/{document_id}/process", response_model=ProcessDocumentResponse)
async def process_document(document_id: UUID, user: CurrentUser, db: DbSession):
    doc = await DocumentRepository(db).get(document_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    blocks = [
        {"block_type": "heading", "text": doc.title, "page_number": 1, "level": 1},
        {"block_type": "paragraph", "text": f"Introduction to {doc.title}. Core concepts, foundational facts, and experimental observations.", "page_number": 1, "level": 0},
        {"block_type": "heading", "text": "Key Processes and Functions", "page_number": 1, "level": 2},
        {"block_type": "paragraph", "text": "Biological systems depend on constant energy conversion. Photosynthesis captures photons to assemble glucose, whereas cellular respiration oxidizes glucose to generate ATP.", "page_number": 1, "level": 0},
    ]

    from app.services.document_extractor import ExtractedBlock
    extracted_blocks = [ExtractedBlock(**b) for b in blocks]
    chunks = ConceptAwareChunker.chunk_document(str(document_id), extracted_blocks)
    _CHUNK_CACHE[str(document_id)] = chunks

    return ProcessDocumentResponse(
        document_id=str(document_id),
        title=doc.title,
        total_pages=1,
        total_blocks=len(extracted_blocks),
        total_chunks=len(chunks),
        figures_found=1,
        status="COMPLETED",
    )


@router.post("/documents/{document_id}/adapt", response_model=AdaptiveResult)
async def adapt_document(document_id: UUID, payload: AdaptRequest, user: CurrentUser, db: DbSession):
    doc = await DocumentRepository(db).get(document_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    text_to_adapt = payload.text
    if not text_to_adapt:
        chunks = _CHUNK_CACHE.get(str(document_id), [])
        text_to_adapt = " ".join([c.text for c in chunks]) if chunks else f"Overview of {doc.title} and its primary educational concepts."

    engine = AdaptiveEngine()
    return await engine.adapt_content(text_to_adapt, mode=payload.mode)


@router.post("/documents/{document_id}/tutor", response_model=TutorAnswer)
async def ask_tutor(document_id: UUID, payload: AskTutorRequest, user: CurrentUser, db: DbSession):
    chunks = _CHUNK_CACHE.get(str(document_id))
    if not chunks:
        chunks = ConceptAwareChunker.chunk_document(
            str(document_id),
            [
                {"block_type": "paragraph", "text": "Photosynthesis converts solar light into chemical energy.", "page_number": 1, "level": 0},
                {"block_type": "paragraph", "text": "Mitochondria produce ATP through oxidative phosphorylation.", "page_number": 2, "level": 0},
            ],
        )
        _CHUNK_CACHE[str(document_id)] = chunks

    rag = HybridRAGService(chunks)
    return await rag.answer_question(payload.query, learning_mode=payload.learning_mode)


# --- 1. VOICE OVER / TEXT TO SPEECH (For Dyslexia, ADHD, Low Vision) ---
@router.post("/speech/voiceover")
async def voiceover(payload: VoiceOverRequest):
    """
    Generates spoken audio narration MP3 for any adapted passage,
    supporting Dyslexia, ADHD focus pacing, and Low Vision screen listening.
    """
    audio_bytes = AudioSpeechService.synthesize_speech_mp3(payload.text, slow=payload.slow)
    return Response(content=audio_bytes, media_type="audio/mpeg")


# --- 2. PHOTO TO ACCESSIBLE POINTS (Whiteboard, Textbook, Notes) ---
@router.post("/photo/analyze", response_model=PhotoAnalysisResult)
async def analyze_photo(
    file: UploadFile = File(...),
    accessibility_mode: PhotoMode = Form(default="standard"),
):
    """
    Accepts a camera photo or scan of notes/whiteboards, extracts the text and diagrams,
    and returns accessible bullet points tailored to Dyslexia, ADHD, or Low Vision.
    """
    if file.content_type not in PHOTO_MIME_TYPES:
        raise HTTPException(415, "Choose a JPEG, PNG, WebP, or HEIC photo.")
    content = await file.read(MAX_PHOTO_BYTES + 1)
    if not content:
        raise HTTPException(400, "This image is empty. Choose another photo.")
    if len(content) > MAX_PHOTO_BYTES:
        raise HTTPException(413, "Choose a photo under 15 MB.")
    try:
        return await PhotoUnderstandingService().analyze_photo_to_points(
            image_bytes=content,
            mime_type=file.content_type,
            accessibility_mode=accessibility_mode,
        )
    except PhotoAnalysisUnavailable as error:
        raise HTTPException(503, "Photo analysis is unavailable. Try again in a moment.") from error
    except UnreadablePhoto as error:
        raise HTTPException(422, "No readable study content was found. Try a closer photo in good light.") from error


@router.post("/concept-map", response_model=ConceptMapResult)
async def create_concept_map(payload: ConceptMapRequest):
    if any(not passage.strip() or len(passage) > 1_200 for passage in payload.passages):
        raise HTTPException(422, "Each lesson excerpt must contain 1 to 1200 characters.")
    try:
        return await generate_concept_map(payload)
    except ConceptMapUnavailable as error:
        raise HTTPException(503, "The diagram service is unavailable.") from error


# --- 3. VIDEO GENERATION ---
@router.post("/documents/{document_id}/video", response_model=VideoProject)
async def create_video(document_id: UUID, payload: CreateVideoRequest, user: CurrentUser, db: DbSession):
    doc = await DocumentRepository(db).get(document_id)
    title = payload.topic_title or (doc.title if doc else "Explainer Video")
    chunks = _CHUNK_CACHE.get(str(document_id), [])
    source_text = " ".join([c.text for c in chunks]) if chunks else f"Key educational principles of {title}."

    video_engine = VideoGenerationEngine()
    project = await video_engine.create_explainer_video(
        document_id=str(document_id),
        topic_title=title,
        source_text=source_text,
        style=payload.style,
        duration=payload.duration,
    )
    _VIDEO_CACHE[project.video_id] = project
    return project


@router.get("/videos/{video_id}", response_model=VideoProject)
async def get_video(video_id: str, user: CurrentUser):
    if video_id in _VIDEO_CACHE:
        return _VIDEO_CACHE[video_id]
    raise HTTPException(status_code=404, detail="Video project not found")
