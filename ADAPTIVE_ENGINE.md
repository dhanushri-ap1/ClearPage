# ClearPage — Adaptive Learning Engine Specification

## 1. Product Philosophy: Three Distinct Cognitive Experiences

ClearPage rejects simple cosmetic CSS changes. The system transforms the original text into three distinct cognitive learning modes tailored to student accessibility preferences:

---

## 2. The Three Modes

### 2.1 Dyslexia Mode: Decode & Understand
- **Objective**: Eliminate reading fatigue, facilitate phonological decoding, and clarify dense syntax without lowering academic rigor.
- **Transformation Rules**:
  - Break long compound sentences into concise declarative statements.
  - Retain core technical vocabulary (e.g. *mitochondria*, *aerobic respiration*), but provide inline simplified definitions in brackets or tooltips.
  - Structure steps into sequential bullet points.
- **UI & Presentation**:
  - Lexend or OpenDyslexic font options.
  - Generous line-height (`1.8`), character spacing (`0.05em`), and word spacing.
  - Soft off-white or cream reading background (`#FAF8F5`).
  - Reading ruler / line-focus highlight.
  - Audio TTS with synchronous sentence/word highlighting.
  - Document-level interactive glossary.

### 2.2 ADHD Mode: Focus & Maintain Momentum
- **Objective**: Prevent cognitive overload, sustain dopamine/engagement, and prevent losing track in long chapters.
- **Transformation Rules & Core Feature Suite**:
  - **1. Smart Focus Timer**: Configurable 5, 10, 15, or 20-minute sessions. Flexible breaks (3-5 min) and gentle reminder prompts without rigid, punitive timer lockouts.
  - **7. AI Study Companion (Body Doubling)**: Virtual study partner ("Alex") studying alongside the learner. Assists task initiation, stays present, and provides gentle, real-time encouragement.
  - **8. Brain Dump**: Quick-capture system for voice or text to offload random thoughts, questions, or distracting errands and safely park them for post-session review.
  - **9. Visual Progress Tracker**: Concepts mapped as an interconnected visual map/island progression rather than demotivating, overwhelming linear checklists.
  - **10. Smart Memory Revival**: Spaced retrieval mechanism prioritizing concepts the student hasn't mastered yet through low-pressure micro-quizzes.
  - **11. Boredom Game**: Tiny, delightful 30-second reflex reset game accessible on the side to restore neural dopamine when encountering mental blocks.
  - **12. Explain It Differently**: Instant multi-angle conceptual reframing:
    - *Explain like I'm 10* (real-world kitchen analogy)
    - *Real-life example* (solar panels charging home batteries)
    - *Story mode* (Sunny the Photon's 93-million-mile voyage)
    - *Visual diagram / flow* (equations and input/output catalysts)
    - *Kinetic animation description*
  - **13. Hyperfocus Mode**: Distraction-free immersion removing unnecessary navigation, hiding notifications, keeping only the active concept visible, and offering gentle non-blocking check-ins without timer stops.
  - **14. Teach It Back**: Feynman technique module where students explain concepts in voice or text. The AI evaluates:
    - What they understood
    - What they missed
    - What they misunderstood
    - Targeted micro-explanations
- **UI & Presentation**:
  - Single-task distraction-free view (all other sections dimmed or hidden).
  - Visual progress map and micro-milestone checkmarks.
  - Cross-accessible in Adaptive Reader, Dyslexia Studio, and standalone ADHD Space (`/student/focus`).

### 2.3 Low-Vision Mode: Perceive & Navigate
- **Objective**: Maximum perceivability through high-contrast visual formatting and structured nonvisual alternatives.
- **Transformation Rules**:
  - Convert tabular data and visual flowcharts into verbal, step-by-step descriptive text.
  - Spell out abbreviations.
  - Provide complete, rich verbal interpretations of charts and figures (not just "Diagram of cell", but "A cross-section showing the outer lipid bilayer with protein channels...").
- **UI & Presentation**:
  - High-contrast themes (Yellow on Black, White on Dark Blue, Black on White).
  - Large scalable typography (18px - 32px).
  - Complete ARIA semantics, skip-links, and keyboard-first navigation.
  - One-click screen read-aloud with hotkeys.

---

## 3. Combinable Learning Profiles

Students can combine any combination of preferences:
- **Dyslexia + ADHD**: Simplified sentences, inline vocabulary, 3–5 minute focus modules, and immediate active recall.
- **ADHD + Low Vision**: Single-task focus chunks presented in high-contrast large type with audio narration.
- **All Three**: Simplified vocabulary, high contrast, 3-minute chunks, and rich audio/diagram descriptions.

Preferences are stored as independent boolean flags and scalar values in `user_profiles` and `learner_preferences`.
