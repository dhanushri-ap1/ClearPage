# ClearPage Backend Plan — Phase 2

## Frontend inspection summary

The Next.js app is a **demo UI** with local mock data. It does not yet call a backend.

### Routes

| Route | Role | Backend needs |
| --- | --- | --- |
| `/`, `/signin`, `/signup`, `/forgot-password` | Public | Supabase Auth lives in the frontend; backend verifies JWTs and hosts profiles |
| `/student` | Student | Analytics, recent document, weekly study time |
| `/student/library` | Student | Document list, search, filter, upload metadata |
| `/student/reader`, `/focus` | Student | Document detail, learning mode, progress |
| `/student/quiz` | Student | Quizzes and scored attempts |
| `/student/progress` | Student | Progress + analytics |
| `/student/tutor` | Student | **Deferred** (AI tutor) |
| `/teacher` | Teacher | Teacher analytics |
| `/teacher/classes` | Teacher | Classrooms, enrollments, student summaries |
| `/teacher/review` | Teacher | Content review workflow |
| `/teacher/analytics` | Teacher | Classroom analytics |
| `/settings` | Both | Profile + accessibility preferences |

### Frontend types / mock shapes

There are no shared TypeScript domain types. Mock objects imply:

- **Document:** name, type (`PDF` / `Image`), date, status (`Ready` / `Processing`), progress
- **Learning mode:** Original, Dyslexia, ADHD, Low vision
- **Review:** original vs adapted passage, status (Pending / Approved / Rejected / Needs revision), teacher comments, verification placeholder
- **User:** name, email, role (`student` \| `teacher`)
- **Classroom:** name, student count, topic summary, progress
- **Quiz:** prompt, options, explanation, score calculated locally today (must move server-side)

Auth currently routes by a client-selected role and stores nothing. **The backend never trusts a role from the client.**

### Intentionally not implemented in this phase

OCR, embeddings, RAG, LLM adaptation, TTS, faithfulness checking, AI tutor.

---

## Architecture

```
Next.js  ──Bearer JWT──►  FastAPI (/api/v1)
                              │
                    verify Supabase JWT
                              │
                    SQLAlchemy (async) ──► Supabase PostgreSQL
```

Layering:

1. **Routers** — HTTP, auth dependencies, status codes  
2. **Schemas** — Pydantic v2 request/response  
3. **Services** — authorization + business rules  
4. **Repositories** — persistence  
5. **Models** — SQLAlchemy 2.0 mappings  

Future OCR / RAG / TTS plug in as extra **services** behind protocols (e.g. `StorageBackend`, `DocumentProcessor`) without changing ownership or RBAC.

### Package layout

All code lives in `/backend`. Frontend gains a thin, unused-by-default client under `lib/api/` so mock UI stays intact.

---

## Database design (Supabase PostgreSQL)

Application tables (not `auth.users`):

### `user_profiles`

| Column | Type | Notes |
| --- | --- | --- |
| id | UUID PK | Same as Supabase Auth `sub` |
| email | CITEXT unique | From verified token |
| name | VARCHAR | |
| role | ENUM | `student` \| `teacher` — set only at profile creation |
| avatar_url | VARCHAR nullable | |
| preferred_learning_mode | ENUM nullable | Accessibility preference, **not** a diagnosis |
| reading_font | VARCHAR | |
| high_contrast | BOOLEAN | |
| read_aloud_enabled | BOOLEAN | |
| created_at / updated_at | TIMESTAMPTZ | |

### `documents`

id, owner_id FK, title, original_filename, file_type, file_size, storage_path nullable, processing_status (`uploaded`/`processing`/`completed`/`failed`), created_at, updated_at.

Status `completed` is reserved for a future OCR pipeline. Uploads stay `uploaded` unless explicitly updated by a processor.

### `classrooms`

id, teacher_id FK, name, description, created_at, updated_at.

### `enrollments`

id, classroom_id, student_id, status (`active`/`removed`), created_at, unique (classroom_id, student_id).

Students cannot self-enroll. Teachers enroll by student email or id.

### `learning_progress`

id, student_id, document_id, topic, learning_mode, completion_percent, time_spent_seconds, completed, last_accessed_at, unique (student_id, document_id, topic, learning_mode).

### `quizzes`

id, document_id, created_by_id, title, description, difficulty, questions JSON (prompt, options, correct_option_index, explanation).

### `quiz_attempts`

id, quiz_id, student_id, selected_answers JSON, score_percent, correct_count, total_questions, created_at.

Score is **always** computed on the server.

### `content_reviews`

id, document_id, student_id, teacher_id nullable, original_passage, adapted_passage, learning_mode, source_page_ref, verification_status (`not_checked`/`passed`/`failed`), review_status (`pending`/`approved`/`rejected`/`needs_revision`), teacher_comments, created_at, updated_at.

Verification is stored, never invented.

---

## Authorization matrix

| Resource | Student | Teacher |
| --- | --- | --- |
| Own profile | R/W (not role) | R/W (not role) |
| Other student PII | No | Only students enrolled in their classes |
| Documents | Own only | Owners enrolled in their classes |
| Classrooms | Enrolled, read-only | Own classrooms CRUD + enroll |
| Progress | Own | Enrolled students |
| Quizzes | Accessible docs; no answer key until after submit | Accessible class docs; full key |
| Reviews | Own outcomes + teacher feedback | Enrolled students' content |
| Analytics student | Self | No |
| Analytics teacher / class | No | Own classes |

---

## Implementation sequence

1. Config, database session, error handling, health  
2. Models + Alembic  
3. Supabase JWT auth + RBAC dependencies  
4. Users / profiles  
5. Documents + storage protocol  
6. Classrooms + enrollments  
7. Progress  
8. Quizzes + server-side scoring  
9. Reviews  
10. Analytics  
11. Tests  
12. Frontend API client + CORS  

---

## Local vs production auth

- Production: `Authorization: Bearer <supabase_access_token>` verified with `SUPABASE_JWT_SECRET`.  
- Tests: FastAPI dependency overrides; no live Supabase.  
- Optional `AUTH_DEV_BYPASS` is **ignored unless** `ENVIRONMENT=development`.
