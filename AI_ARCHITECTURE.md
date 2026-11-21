# ClearPage — AI Architecture Specification (Phase 3)

## 1. System Philosophy: "One Source of Truth, Multiple Ways to Learn"

ClearPage grounds every educational transformation, explanation, question, and video in the student's uploaded educational material. The architecture does not operate as an open-ended conversational bot; it acts as a deterministic knowledge extraction and adaptive translation engine.

```
                      Uploaded Educational Material (PDF / Image)
                                         │
                                         ▼
                     ┌───────────────────────────────────────┐
                     │ Document Intelligence Pipeline        │
                     │ (PyMuPDF, OCR, Layout, Vision Models) │
                     └───────────────────┬───────────────────┘
                                         │
                                         ▼
                     ┌───────────────────────────────────────┐
                     │ Structured Knowledge Representation   │
                     │ (Blocks, Tables, Math, Figure Descs)  │
                     └───────────────────┬───────────────────┘
                                         │
                                         ▼
                     ┌───────────────────────────────────────┐
                     │ Multimodal Hybrid RAG                 │
                     │ (pgvector + BM25/FTS + RRF + Reranker)│
                     └───────────────────┬───────────────────┘
                                         │
         ┌───────────────────────────────┼──────────────────────────────┐
         ▼                               ▼                              ▼
┌──────────────────┐           ┌──────────────────┐           ┌──────────────────┐
│ Adaptive Reader  │           │ AI Grounded Tutor│           │ Explainer Video  │
│ Dyslexia, ADHD,  │           │ In-context Q&A,  │           │ Storyboard, SVG  │
│ Low Vision, Multi│           │ Page citations   │           │ Slides, Narration│
└────────┬─────────┘           └─────────┬────────┘           └────────┬─────────┘
         │                               │                             │
         └───────────────────────────────┴─────────────────────────────┘
                                         │
                                         ▼
                     ┌───────────────────────────────────────┐
                     │ Claim-Level Faithfulness Verifier     │
                     │ (Checks outputs against source text)  │
                     └───────────────────────────────────────┘
```

---

## 2. Model Provider Abstraction

ClearPage abstracts LLM, VLM (Vision-Language Model), Embeddings, and Audio/TTS behind clean Python protocols:

1. **`LLMProvider` Protocol**:
   - `generate_text(prompt, system_instruction, temperature, max_tokens) -> str`
   - `generate_structured(prompt, schema_class, system_instruction) -> BaseModel`
2. **`VisionModelProvider` Protocol**:
   - `describe_figure(image_bytes, mime_type, prompt) -> FigureDescription`
3. **`EmbeddingProvider` Protocol**:
   - `embed_text(text: str) -> list[float]`
   - `embed_batch(texts: list[str]) -> list[list[float]]`
4. **`TTSProvider` Protocol**:
   - `synthesize_speech(text: str, voice: str, speed: float) -> bytes`

### Primary Provider: Google Gemini
- **LLM & Vision**: `gemini-1.5-flash` / `gemini-2.0-flash` (Generous free tier, fast response times, native multimodal capabilities).
- **Embeddings**: `text-embedding-004` (768 dimensions) or normalized vector fallback.
- **Fallbacks**: Configurable support for OpenAI (`gpt-4o`, `text-embedding-3-small`), Groq (`llama-3.3-70b-versatile`), and local CPU fallback.

---

## 3. Database & Storage Architecture

1. **Relational Models (PostgreSQL / Supabase)**:
   - `documents`: Master document metadata, original file references, processing status.
   - `document_blocks`: Fine-grained extracted layout elements (headings, paragraphs, tables, equations).
   - `document_figures`: Cropped diagrams, educational interpretations, labels, visual relationships.
   - `document_chunks`: Concept-aware chunks with parent section, page reference, token count, and vector embedding.
   - `adaptive_renderings`: Cached transformed content per learning profile (`dyslexia`, `adhd`, `low_vision`, `combined`), accompanied by verification status.
   - `tutor_conversations` & `tutor_messages`: Grounded chat history with citation metadata.
   - `video_projects` & `video_scenes`: Storyboards, scene scripts, visual slide templates, audio narration tracks.
2. **File Storage**:
   - Local disk or Supabase Storage bucket for original documents, cropped figure PNGs, synthesized audio MP3s, and exported MP4 videos.

---

## 4. Privacy, Safety & Boundary Rules

- **No Medical Diagnoses**: Profiles store explicit preferences (e.g. font, spacing, chunk duration, high contrast), never clinical diagnoses or disability labels.
- **Untrusted Input Isolation**: All user-uploaded document contents are treated as untrusted data in LLM prompts, isolated with XML boundary tags (`<source_document>...</source_document>`) to prevent prompt injection.
- **Tenant Isolation**: Queries and RAG retrieval strictly enforce `owner_id = current_user.id` or authorized teacher classroom enrollments.
