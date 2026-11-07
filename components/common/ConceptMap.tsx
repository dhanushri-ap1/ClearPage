"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Network, Volume2 } from "lucide-react";
import type { DocumentTopic, LearningMode } from "@/lib/context/AppContext";
import { useApp } from "@/lib/context/AppContext";
import { PracticeChallenge } from "./PracticeChallenge";
import { useLessonSpeech } from "./useLessonSpeech";

type ConceptMapResult = {
  layout: "sequence" | "branches";
  nodes: { label: string; relationship: string; source_index: number }[];
};

export function ConceptMap({ topic, mode }: { topic: DocumentTopic; mode: LearningMode | "standard" }) {
  const { settings } = useApp();
  const [result, setResult] = useState<ConceptMapResult>();
  const [busy, setBusy] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [selected, setSelected] = useState(0);
  const [open, setOpen] = useState(false);
  const speech = useLessonSpeech();
  const controller = useRef<AbortController | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const id = useId();
  const sequence = result?.layout === "sequence";
  const interactive = mode === "adhd";
  const listening = mode === "low_vision";
  const passages = [...new Set([topic.summary, ...topic.keyConcepts, topic.visualDescription ?? ""].map((part) => part.trim()).filter(Boolean))]
    .slice(0, 7).map((part) => part.slice(0, 1_200));

  const matchPairs = result?.nodes.filter((node, index, nodes) =>
    nodes.findIndex((entry) => entry.source_index === node.source_index || entry.label === node.label) === index)
    .slice(0, 4).map((node) => ({ left: node.label, right: passages[node.source_index] })) ?? [];

  useEffect(() => () => controller.current?.abort(), []);

  async function generate() {
    if (controller.current || !passages.length) return;
    const request = new AbortController();
    controller.current = request;
    setBusy(true);
    setFallback(false);
    setSelected(0);
    try {
      const response = await fetch("/api/concept-map", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: topic.title.slice(0, 200), passages }),
        signal: AbortSignal.any([request.signal, AbortSignal.timeout(55_000)]),
      });
      if (!response.ok) throw new Error("Diagram unavailable");
      setResult(await response.json() as ConceptMapResult);
    } catch {
      if (request.signal.aborted) return;
      setFallback(true);
      setResult({
        layout: "branches",
        nodes: passages.slice(0, 6).map((part, index) => ({
          label: index === 0 ? "Main idea" : part.length <= 55 ? part : `Related idea ${index}`,
          relationship: index === 0 ? "Explains the concept" : "From the lesson",
          source_index: index,
        })),
      });
    } finally {
      if (!request.signal.aborted) {
        controller.current = null;
        setBusy(false);
        requestAnimationFrame(() => heading.current?.focus());
      }
    }
  }

  function describeMap() {
    if (!result) return;
    if (speech.state !== "idle") {
      speech.stop();
      return;
    }
    const description = result.nodes.map((node, index) =>
      `${sequence ? "Step" : "Idea"} ${index + 1}. ${node.label}. ${node.relationship}. ${passages[node.source_index]}`).join(" ");
    speech.play(`${topic.title}. ${description}`, settings.audioSpeed);
  }

  return (
    <details className="card reading-tools map-disclosure" open={open} onToggle={(event) => {
      setOpen(event.currentTarget.open);
      if (!event.currentTarget.open) speech.stop();
    }}>
      <summary><Network size={20} aria-hidden="true" /> Concept map</summary>
      <div className="concept-map" data-map-mode={mode}>
        {!result && <div className="space-y-3">
          <p className="muted">Turn this lesson into a diagram. Generating a map sends the lesson text to Gemini.</p>
          <button type="button" className="btn btn-secondary" disabled={busy || !passages.length} onClick={generate}>Generate concept map</button>
          {busy && <p role="status">Building your map…</p>}
        </div>}
        {result && <>
          <h3 id={id + "-title"} ref={heading} tabIndex={-1} className="map-title">{sequence ? "How the steps connect" : "How the ideas connect"}</h3>
          {fallback && <p role="status">AI diagrams are temporarily unavailable. This map uses the lesson text directly.</p>}
          <div className="map-root">{topic.title}</div>
          {listening && <div className="flex flex-wrap gap-2">
            <button type="button" className="btn btn-primary" onClick={describeMap}><Volume2 size={20} aria-hidden="true" />{speech.state === "idle" ? "Read map aloud" : "Stop map narration"}</button>
            {speech.state !== "idle" && <button type="button" className="btn btn-secondary" onClick={speech.togglePause}>{speech.state === "paused" ? "Resume narration" : "Pause narration"}</button>}
          </div>}
          {speech.error && <p role="status">{speech.error}</p>}
          {interactive && <p className="muted">Select one idea to see its connection.</p>}
          <ol className="map-nodes" aria-labelledby={id + "-title"} data-layout={result.layout}>
            {result.nodes.map((node, index) => (
              <li key={index} className="map-node">
                {interactive ? <button type="button" className="map-node-button" aria-pressed={selected === index} onClick={() => setSelected(index)}>{sequence && <span className="map-step">Step {index + 1}</span>}{node.label}</button> :
                  <h4>{sequence && <span className="map-step">Step {index + 1}</span>}{node.label}</h4>}
                {!interactive && <>
                  <p className="map-relationship">{node.relationship}</p>
                  <p>{passages[node.source_index]}</p>
                </>}
              </li>
            ))}
          </ol>
          {interactive && <div className="map-explanation" aria-live="polite">
            <h4>{result.nodes[selected].label}</h4>
            <p className="map-relationship">{result.nodes[selected].relationship}</p>
            <p>{passages[result.nodes[selected].source_index]}</p>
          </div>}
          {matchPairs.length > 1 && <details className="reading-tools map-game">
            <summary>Play the map match</summary>
            <PracticeChallenge topic={topic} mode={mode} activity={{
              type: "match_pairs",
              question: "Match each map label to its original lesson excerpt.",
              pairs: matchPairs,
              explanation: "You connected each map label to its source in the lesson.",
            }} />
          </details>}
          {fallback && <button type="button" className="btn btn-secondary justify-self-start" disabled={busy} onClick={generate}>{busy ? "Retrying…" : "Retry AI diagram"}</button>}
        </>}
      </div>
    </details>
  );
}
