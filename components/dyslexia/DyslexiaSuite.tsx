"use client";

import { readingFonts } from "@/components/accessibility/ComfortControls";
import { useLessonSpeech } from "@/components/common/useLessonSpeech";
import { useState } from "react";
import { useApp, type AccessibilitySettings } from "@/lib/context/AppContext";

const glossary: Record<string, [string, string]> = {
  chlorophyll: ["chlo·ro·phyll", "The green pigment that absorbs light for plants."],
  thylakoid: ["thy·la·koid", "A small membrane inside a chloroplast where light reactions happen."],
  stomata: ["sto·ma·ta", "Tiny openings on leaves that let gases pass in and out."],
  photosynthesis: ["pho·to·syn·the·sis", "How plants use sunlight, water, and carbon dioxide to make food."],
};


export function DyslexiaSuite() {
  const { activeTopic: topic, settings, updateSettings } = useApp();
  const [syllables, setSyllables] = useState(false);
  const [line, setLine] = useState(0);
  const [isolate, setIsolate] = useState(false);
  const speech = useLessonSpeech();
  const [definition, setDefinition] = useState<{ word: string; paragraph: number; token: number }>();

  if (!topic) return null;
  const paragraphs = [topic.summary, ...topic.keyConcepts];

  return (
    <section className="dyslexia-reader" aria-label="Read this concept">
      <div className="reader-bar">
        <h2>Read this concept</h2>
        <button type="button" className="btn btn-secondary" aria-pressed={settings.readingRuler}
          onClick={() => { speech.stop(); updateSettings({ readingRuler: !settings.readingRuler }); }}>Reading guide</button>
      </div>

      <details className="card reading-tools">
        <summary>Text settings</summary>
        <div className="reader-settings">
          <label className="form-label">Font
            <select className="input" value={settings.fontFamily} onChange={(e) => updateSettings({ fontFamily: e.target.value as AccessibilitySettings["fontFamily"] })}>
              {readingFonts.map((font) => <option key={font}>{font}</option>)}
            </select>
          </label>
          <label className="form-label">Text size
            <select className="input" value={settings.fontSize} onChange={(e) => updateSettings({ fontSize: Number(e.target.value) })}>
              {[...new Set([...Array.from({ length: 19 }, (_, index) => index + 14), settings.fontSize])].map((size) => <option key={size} value={size}>{size} px</option>)}
            </select>
          </label>
          <label className="form-label">Line spacing
            <select className="input" value={settings.lineSpacing} onChange={(e) => updateSettings({ lineSpacing: Number(e.target.value) })}>
              {[1.6, 1.8, 2, 2.2, 2.4].map((spacing) => <option key={spacing} value={spacing}>{spacing}×</option>)}
            </select>
          </label>
          <label className="form-label">Letter spacing
            <select className="input" value={settings.letterSpacing} onChange={(e) => updateSettings({ letterSpacing: Number(e.target.value) })}>
              {[0, 0.5, 1, 2, 3, 4].map((spacing) => <option key={spacing} value={spacing}>{spacing} px</option>)}
            </select>
          </label>
          <label className="reader-check">
            <input type="checkbox" checked={syllables} onChange={(e) => setSyllables(e.target.checked)} /> Show syllable breaks on glossary words
          </label>
        </div>
      </details>

      {settings.readingRuler && <div className="reader-guide" role="group" aria-label="Reading guide controls">
        <button type="button" className="btn btn-secondary" disabled={line === 0} onClick={() => { speech.stop(); setLine(line - 1); }}>Previous paragraph</button>
        <p role="status">Paragraph {line + 1} of {paragraphs.length}</p>
        <button type="button" className="btn btn-secondary" disabled={line >= paragraphs.length - 1} onClick={() => { speech.stop(); setLine(line + 1); }}>Next paragraph</button>
      </div>}

      {settings.readingRuler && <div className="flex flex-wrap gap-2">
        <button type="button" className="btn btn-secondary" aria-pressed={isolate} onClick={() => setIsolate(!isolate)}>One paragraph at a time</button>
        <button type="button" className="btn btn-secondary" onClick={() => speech.state === "idle" ? speech.play(paragraphs[line], settings.audioSpeed) : speech.stop()}>
          {speech.state === "idle" ? "Read paragraph aloud" : "Stop paragraph audio"}
        </button>
      </div>}
      {speech.error && <p role="status">{speech.error}</p>}
      <div className="reading-measure reader-paragraphs" style={{
        fontSize: "var(--lesson-text-size)",
        lineHeight: "var(--lesson-line-height)",
        letterSpacing: "var(--lesson-letter-spacing)",
        fontFamily: settings.fontFamily === "System" ? "system-ui, sans-serif" : `"${settings.fontFamily}", sans-serif`,
      }}>
        {paragraphs.map((paragraph, index) => (
          <div key={index} hidden={settings.readingRuler && isolate && index !== line} className={settings.readingRuler && index === line ? "guided-line" : undefined}
            aria-current={settings.readingRuler && index === line ? "true" : undefined}>
            <p>{paragraph.split(/([a-zA-Z]+)/).map((part, token) => {
              const word = part.toLowerCase();
              const entry = Object.hasOwn(glossary, word) ? glossary[word] : undefined;
              if (!entry) return part;
              const expanded = definition?.paragraph === index && definition.token === token;
              return <button key={token} type="button" className="glossary-word" aria-expanded={expanded}
                onClick={() => setDefinition(expanded ? undefined : { word, paragraph: index, token })}>{syllables ? entry[0] : part}</button>;
            })}</p>
            {definition?.paragraph === index && <p className="reader-definition" role="status">
              <strong>{definition.word}</strong> · {glossary[definition.word][1]}
            </p>}
          </div>
        ))}
      </div>
    </section>
  );
}
