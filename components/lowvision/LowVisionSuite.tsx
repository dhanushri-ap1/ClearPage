"use client";

import { useState } from "react";
import { Contrast, Volume2, ZoomIn } from "lucide-react";
import { useApp } from "@/lib/context/AppContext";
import { useLessonSpeech } from "@/components/common/useLessonSpeech";

export function LowVisionSuite() {
  const { activeTopic: topic, settings, updateSettings } = useApp();
  const [part, setPart] = useState("summary");
  const speech = useLessonSpeech();

  if (!topic) return null;
  const sections = [
    { id: "summary", label: "Main idea", text: topic.summary },
    ...(topic.keyConcepts.length ? [{ id: "key-ideas", label: "Key ideas", text: topic.keyConcepts.join(". ") }] : []),
    ...(topic.visualDescription ? [{ id: "source-visual", label: "Original visual description", text: topic.visualDescription }] : []),
  ];
  const section = sections.find(({ id }) => id === part) ?? sections[0];
  const contrast = settings.themePreset === "high-contrast";

  return (
    <section className="card scan-panel low-vision-lesson" aria-label="Listen and read">
      <h2 className="text-xl font-semibold">Listen to this concept</h2>
      <label className="form-label">
        Section to hear
        <select className="input mt-1" value={section.id} onChange={(event) => {
          speech.stop();
          setPart(event.target.value);
        }}>
          {sections.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
        </select>
      </label>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn btn-primary" onClick={() => speech.state === "idle"
          ? speech.play(`${topic.title}. ${section.label}. ${section.text}`, settings.audioSpeed)
          : speech.togglePause()}>
          <Volume2 size={20} aria-hidden="true" /> {speech.state === "paused" ? "Resume audio" : speech.state === "playing" ? "Pause audio" : "Read aloud"}
        </button>
        {speech.state !== "idle" && <button type="button" className="btn btn-secondary" onClick={speech.stop}>Stop audio</button>}
      </div>
      {speech.error && <p role="status">{speech.error}</p>}
      <div className="reading-measure lesson-reading comfort-copy">
        <p>{section.text}</p>
      </div>

      <details className="reading-tools">
        <summary>Listening and display options</summary>
        <div className="flex flex-wrap items-end gap-3 pt-2">
          <label className="form-label">Playback speed
            <select className="input" value={settings.audioSpeed} onChange={(event) => {
              speech.stop();
              updateSettings({ audioSpeed: Number(event.target.value) });
            }}>
              {[0.75, 1, 1.25, 1.5].map((speed) => <option key={speed} value={speed}>{speed}×</option>)}
            </select>
          </label>
          <button type="button" className="btn btn-secondary" aria-pressed={contrast}
            onClick={() => updateSettings({ themePreset: contrast ? "clean-light" : "high-contrast" })}>
            <Contrast size={20} aria-hidden="true" /> High contrast
          </button>
          <button type="button" className="btn btn-secondary" aria-pressed={settings.magnifierActive}
            onClick={() => updateSettings({ magnifierActive: !settings.magnifierActive })}>
            <ZoomIn size={20} aria-hidden="true" /> Magnifier
          </button>
        </div>
      </details>
    </section>
  );
}
