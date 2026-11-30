# ClearPage

ClearPage pairs an accessible reading workspace with a guided lesson flow through Learn, Practice, and Next.

## Run locally

Use Node.js 20.9 or later and npm.

```bash
npm install
npm run dev
```

Open [ClearPage](http://localhost:3000). [Study home](http://localhost:3000/student) lets learners continue a lesson, open their library, or scan a page. Sign-in remains demo access.

## Design

- **Learn by doing.** Start with a question, predict an outcome, and uncover the explanation through a small interaction. Each path shares a takeaway, and teach-back gives suggestions without a grade.
- **Stay oriented.** My Map shows the current study material and lets learners jump to a topic. A saved place and short recap help learners return. Parked Thoughts stores notes on the device.
- **Change what feels comfortable.** Use **Comfort** or **Alt+C** for fonts, spacing, themes, motion, narration, and interests. Text labels and explanations accompany visual changes. Audio, ambient sound, and break suggestions require an explicit action.
- **Use voice when available.** Narration uses device voices. Word highlighting depends on the voice emitting word boundaries. Dictation and voice commands use the browser’s speech-recognition service and may be unavailable. All lesson interactions have keyboard and text alternatives. Teach-back uses an on-device phrase check and never sends the explanation to an AI service.

## Add a lesson

See the [authoring guide](content/README.md) and [JSON schema](content/lesson.schema.json). Optional authored lessons in `content/lessons` are available at `/student/curiosity/<id>`.

## Photo scan and AI maps

Run FastAPI alongside Next.js. Set `GEMINI_API_KEY` in `backend/.env`, then run from `backend`.

```bash
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --port 8000
```

Set `CLEARPAGE_API_URL` to the backend URL including `/api/v1` if you use a different port. Scan and AI map generation send the selected photo or lesson excerpt to Gemini when requested. Built-in library lessons run without an API key.

## Checks

```bash
npm run validate:lessons
npm run typecheck
npm run build
npx playwright install chromium
npm run test:e2e
```

Playwright starts a local test server on port 3017, or reuses a running development preview there. Set `CLEARPAGE_BROWSER_CHANNEL=chrome` to use installed Chrome. The suite checks the authored learner screens with axe and runs the main lesson flow using only the keyboard. These checks cover the tested screens and states. Screen-reader and device-specific voice behavior benefit from manual review.
