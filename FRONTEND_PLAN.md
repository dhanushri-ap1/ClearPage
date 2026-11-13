# ClearPage frontend plan

## Product structure
- Public: landing page, sign in, sign up, role selection.
- Student workspace: overview, library, adaptive reader, focus mode, AI tutor, quizzes, progress.
- Teacher workspace: overview, classes, content review, analytics.
- Shared: navigation shell, responsive sidebar, accessible controls, settings, notifications.

## Design system
- Warm off-white canvas, forest/deep green, sage surfaces, muted butter accent.
- Editorial typography, generous whitespace, subtle borders, restrained radius and shadows.
- Keyboard-visible focus, semantic landmarks, labelled controls, reduced-motion support.

## Implementation
- Next.js App Router + TypeScript + Tailwind.
- Reusable workspace shell and UI primitives.
- Local demo state for interactions; no backend endpoints or false AI/OCR claims.
- Sample photosynthesis material used consistently across reader, focus, and quiz.
