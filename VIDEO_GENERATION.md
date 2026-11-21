# ClearPage — AI Explainer Video Generation Specification

## 1. Overview
The video generation engine allows a student to click **"Turn this into a video"** for any chapter or section. It compiles grounded educational slides, synchronized narration, animated keyword callouts, and SVG illustrations into a complete MP4 explainer video.

---

## 2. Asynchronous Video Generation Pipeline

```
[QUEUED] ──► [GENERATING_SCRIPT] ──► [GENERATING_SCENES] ──► [GENERATING_AUDIO]
                                                                   │
                                                                   ▼
[COMPLETED] ◄── [STORING] ◄── [COMPOSITING / RENDERING] ◄──────────┘
```

1. **`QUEUED`**: Video job initiated with `document_id`, `chapter/section`, `style`, and target `duration` (30s, 1-3m, 3-5m).
2. **`GENERATING_SCRIPT`**: Retrieves relevant chunks and generates a grounded storyboard with 4–8 scenes.
3. **`GENERATING_SCENES`**: Builds visual specifications for each scene:
   - Layout template (Slide, Comparison, Diagram Reveal, Step Flow).
   - On-screen bullet points & keywords.
   - Dynamic SVG educational graphics.
4. **`GENERATING_AUDIO`**: Generates spoken audio track via TTS with sentence-level timestamps for caption sync.
5. **`COMPOSITING / RENDERING`**:
   - Programmatic video rendering via headless HTML5 Canvas / SVG / Remotion or FFmpeg compositing.
   - Overlays animated captions, transition wipes, and synchronized visual highlights.
6. **`COMPLETED`**: Emits web-optimized MP4 with interactive WebVTT subtitles and downloadable transcript.

---

## 3. Video Styles
- **Style A: Narrated Slide Explainer**: Clean, modern typography, key term badges, and diagram callouts.
- **Style B: Animated Concept Flow**: Step-by-step process visualization with animated arrows and connections.
- **Style C: Whiteboard Sketch**: Step-by-step concept reveals on light background with highlighted annotations.
- **Style D: Quick Revision Flash**: Rapid 60-second summary highlighting formulas, terms, and test tips.

---

## 4. Fallback & Reliability
If FFmpeg is not installed on the host machine, the engine generates an interactive Web Presentation / Canvas Player (`.html` / dynamic client player) that plays the video storyboard, slides, synchronized audio narration, and live captions with 100% fidelity directly in the browser!
