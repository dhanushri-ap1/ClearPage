# ClearPage API Contract — v1

Base URL: `{API_ORIGIN}/api/v1`  
Frontend env: `NEXT_PUBLIC_API_URL` (example: `http://localhost:8000/api/v1`)

Interactive docs: `http://localhost:8000/docs`

## Conventions

### Auth

```
Authorization: Bearer <supabase_access_token>
```

Role is taken from `user_profiles.role`, never from request bodies after profile creation.

### Pagination

Query: `page` (1-based, default 1), `page_size` (default 20, max 100)

```json
{
  "items": [],
  "page": 1,
  "page_size": 20,
  "total": 0
}
```

### Errors

HTTP status + body:

```json
{
  "error": {
    "code": "FORBIDDEN",
    "message": "You do not have access to this resource."
  }
}
```

Common codes: `UNAUTHENTICATED`, `FORBIDDEN`, `NOT_FOUND`, `VALIDATION_ERROR`, `CONFLICT`, `PROFILE_NOT_FOUND`.

### Identifiers and timestamps

UUIDs as strings. Timestamps ISO-8601 UTC.

---

## Health (unauthenticated)

### `GET /health`  (also `GET /health` on app root, not under `/api/v1`)

`GET /` and `GET /health` are mounted on the application root.

```json
{ "status": "ok", "service": "clearpage-api", "environment": "development" }
```

---

## Auth & users

### `POST /api/v1/auth/profile`

Create the application profile **once** after Supabase signup. Role cannot be changed later.

**Body**

```json
{
  "name": "Dhanushri",
  "role": "student",
  "avatar_url": null
}
```

**201** `UserProfile`  
**409** profile already exists

### `GET /api/v1/auth/me`  
### `GET /api/v1/users/me`

**200** `UserProfile`

```json
{
  "id": "uuid",
  "email": "you@example.com",
  "name": "Dhanushri",
  "role": "student",
  "avatar_url": null,
  "preferred_learning_mode": "dyslexia",
  "reading_font": "Lexend",
  "high_contrast": false,
  "read_aloud_enabled": true,
  "created_at": "2026-11-23T12:00:00Z",
  "updated_at": "2026-11-23T12:00:00Z"
}
```

### `PATCH /api/v1/users/me`

Updatable: `name`, `avatar_url`, `preferred_learning_mode`, `reading_font`, `high_contrast`, `read_aloud_enabled`.  
**Not** updatable: `role`, `email`, `id`.

`preferred_learning_mode`: `dyslexia` | `adhd` | `low_vision` | `original` | `null`  
This is an accessibility preference, not a medical diagnosis.

---

## Documents

Allowed types: `pdf`, `png`, `jpg`, `jpeg`. Max size 20 MB.

Processing statuses: `uploaded` | `processing` | `completed` | `failed`.  
Uploads are stored as `uploaded`. OCR is not run.

### `POST /api/v1/documents`

`multipart/form-data`: `title` (optional), `file` (required).

Or JSON metadata-only (no bytes; `storage_path` null):

```json
{
  "title": "Introduction to Photosynthesis",
  "original_filename": "photosynthesis.pdf",
  "file_type": "pdf",
  "file_size": 204800
}
```

**201** `Document`

### `GET /api/v1/documents`

Query: `q`, `file_type`, `status`, `page`, `page_size`  
Students: own documents. Teachers: documents owned by students in their classes.

### `GET /api/v1/documents/{document_id}`

### `PATCH /api/v1/documents/{document_id}`

```json
{ "title": "New title" }
```

Owners only.

### `DELETE /api/v1/documents/{document_id}`

Owners only. **204**

---

## Classrooms

### `POST /api/v1/classrooms` — teacher

```json
{ "name": "Year 8 · Biology", "description": "Photosynthesis · Cell structure" }
```

### `GET /api/v1/classrooms`

Teachers: classes they own. Students: classes they are actively enrolled in.

### `GET /api/v1/classrooms/{classroom_id}`

Includes `student_count` for authorized callers.

### `PATCH /api/v1/classrooms/{classroom_id}` — owning teacher

### `DELETE /api/v1/classrooms/{classroom_id}` — owning teacher, **204**

### `GET /api/v1/classrooms/{classroom_id}/students` — owning teacher

Student list with limited fields + optional quiz average.

### `POST /api/v1/classrooms/{classroom_id}/students` — owning teacher

```json
{ "student_email": "aarav@example.com" }
```

or `{ "student_id": "uuid" }`

### `DELETE /api/v1/classrooms/{classroom_id}/students/{student_id}` — owning teacher, **204**

Marks enrollment `removed`. Students cannot enroll themselves.

---

## Progress

Learning modes: `dyslexia` | `adhd` | `low_vision` | `original`

### `POST /api/v1/progress`

Upsert by (student, document, topic, learning_mode). Student is always the authenticated student.

```json
{
  "document_id": "uuid",
  "topic": "The role of sunlight",
  "learning_mode": "dyslexia",
  "completion_percent": 42,
  "time_spent_seconds": 120,
  "completed": false
}
```

### `GET /api/v1/progress/me`

### `GET /api/v1/progress/documents/{document_id}`

Own progress, or teacher if the document owner is in their class.

### `GET /api/v1/progress/students/{student_id}` — teacher, enrolled students only

### `GET /api/v1/progress/classrooms/{classroom_id}` — owning teacher

Summary: average completion, student count with progress.

---

## Quizzes

Question object (create / teacher read):

```json
{
  "id": "uuid",
  "prompt": "What is the main purpose of photosynthesis?",
  "options": ["To help plants absorb minerals", "To convert light energy into chemical energy", "To release carbon dioxide", "To absorb oxygen from the air"],
  "correct_option_index": 1,
  "explanation": "Photosynthesis captures light energy and stores it in glucose."
}
```

Student fetch **omits** `correct_option_index` and `explanation`.

### `POST /api/v1/quizzes`

Document owner or teacher authorized for that document.

```json
{
  "document_id": "uuid",
  "title": "Photosynthesis recall",
  "description": "A few low-pressure questions",
  "difficulty": "easy",
  "questions": []
}
```

Difficulty: `easy` | `medium` | `hard`

### `GET /api/v1/quizzes?document_id=`

### `GET /api/v1/quizzes/{quiz_id}`

### `POST /api/v1/quizzes/{quiz_id}/attempts`

```json
{
  "selected_answers": { "<question_id>": 1 }
}
```

Values are option indexes. **Do not send a score.**  
**201** includes `score_percent`, `correct_count`, `total_questions`, `results[]` with correctness + explanation.

### `GET /api/v1/quizzes/{quiz_id}/attempts`

Student: own attempts. Teacher: attempts by students in their classes.

### `GET /api/v1/quizzes/attempts/me`

Student quiz history.

---

## Reviews

Statuses: `pending` | `approved` | `rejected` | `needs_revision`  
Verification: `not_checked` | `passed` | `failed` (stored only; never auto-set)

### `POST /api/v1/reviews` — teacher (register content for review; no AI generation)

```json
{
  "document_id": "uuid",
  "student_id": "uuid",
  "original_passage": "...",
  "adapted_passage": "...",
  "learning_mode": "dyslexia",
  "source_page_ref": "Chapter 4, page 62"
}
```

Created as `pending` / `not_checked`.

### `GET /api/v1/reviews`

Teacher: reviews for enrolled students. Query `status`.  
Student: own reviews. Pending items hide `adapted_passage` until a decision is recorded (students still see status). After approve/reject/revision they see adapted text + comments.

### `GET /api/v1/reviews/{review_id}`

### `PATCH /api/v1/reviews/{review_id}` — teacher

```json
{
  "adapted_passage": "...",
  "teacher_comments": "...",
  "verification_status": "not_checked"
}
```

Teachers may store a verification result from a future checker; the API will not invent one.

### `POST /api/v1/reviews/{review_id}/approve`  
### `POST /api/v1/reviews/{review_id}/reject`  
### `POST /api/v1/reviews/{review_id}/request-revision`

Optional body: `{ "teacher_comments": "..." }`

---

## Analytics

All values are aggregates of real rows. Empty datasets return zeros and empty lists.

### `GET /api/v1/analytics/student` — student

```json
{
  "total_documents": 0,
  "topics_completed": 0,
  "study_time_seconds": 0,
  "quiz_average_percent": null,
  "quiz_attempt_count": 0,
  "weekly_activity": [{ "date": "2026-11-17", "study_time_seconds": 0 }],
  "recent_activity": []
}
```

### `GET /api/v1/analytics/teacher` — teacher

```json
{
  "classroom_count": 0,
  "enrolled_student_count": 0,
  "pending_reviews": 0,
  "average_quiz_percent": null,
  "students_requiring_attention": [],
  "class_progress": []
}
```

Attention heuristic (not a diagnosis): enrolled student with quiz average &lt; 70, or no progress in 14 days while enrolled.

### `GET /api/v1/analytics/classrooms/{classroom_id}` — owning teacher

Class-level documents-in-use, average progress, quiz average, students requiring attention.

---

## Frontend mapping (mock UI → API)

| UI | Keep mock until wired | API |
| --- | --- | --- |
| Sign in / sign up | `components/auth.tsx` demo | Supabase Auth + `POST /auth/profile` |
| Student dashboard stats | `workspace.tsx` Student `/student` | `GET /analytics/student` |
| Library | mock `materials` | `GET/POST /documents` |
| Reader / focus progress | local state | `POST /progress` |
| Quiz check | client-side string match | `POST /quizzes/{id}/attempts` |
| Student progress page | mock numbers | `GET /analytics/student`, `GET /progress/me` |
| Teacher dashboard | mock 128 students | `GET /analytics/teacher` |
| Classes | mock Year 8… | `/classrooms` |
| Review centre | local `status` state | `/reviews` |
| Settings | local session | `PATCH /users/me` |
| AI tutor | demo messages | **not in this phase** |

Client code: `lib/api/` (does not replace mock data until a later wiring pass).

---

## CORS

`FRONTEND_URL` (and typical localhost Next ports) are allowed origins. Credentials allowed. Authorization header allowed.
