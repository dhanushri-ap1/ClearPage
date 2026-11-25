"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Camera, ImagePlus, Volume2 } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { learningModes } from "@/components/shell";
import { useApp, type LearningMode } from "@/lib/context/AppContext";

type PhotoNotes = {
  main_topic: string;
  summary: string;
  bullet_points: { title: string; explanation: string; key_terms: string[] }[];
  key_diagram_labels: string[];
};

export default function ScanPage() {
  const { settings, addDocument, setMode: setLearningMode } = useApp();
  const resultId = useRef("");
  const [photo, setPhoto] = useState<File>();
  const [preview, setPreview] = useState<string>();
  const [mode, setMode] = useState<LearningMode>();
  const [notes, setNotes] = useState<PhotoNotes>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const camera = useRef<HTMLInputElement>(null);
  const gallery = useRef<HTMLInputElement>(null);
  const resultTitle = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (!photo) return;
    const url = URL.createObjectURL(photo);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  useEffect(() => {
    if (notes) resultTitle.current?.focus();
    return () => { if (notes) window.speechSynthesis?.cancel(); };
  }, [notes]);

  function choose(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;
    setError("");
    if (!file.type.startsWith("image/")) return setError("Choose a photo or image file.");
    if (!file.size || file.size > 15 * 1024 * 1024) return setError("Choose a photo between 1 byte and 15 MB.");
    setPhoto(file);
    setNotes(undefined);
    setSpeaking(false);
  }

  async function analyze() {
    if (!photo || busy) return;
    setBusy(true);
    setError("");
    setNotes(undefined);
    setSpeaking(false);
    const form = new FormData();
    form.append("file", photo);
    form.append("accessibility_mode", mode ?? settings.mode);
    try {
      const response = await fetch("/api/photo/scan", { method: "POST", body: form, signal: AbortSignal.timeout(65_000) });
      const data = await response.json();
      if (!response.ok) throw new Error(typeof data.detail === "string" ? data.detail : "Photo analysis is unavailable. Try again.");
      resultId.current = "scan-" + Date.now().toString(36) + Math.random().toString(36).slice(2);
      setNotes(data as PhotoNotes);
    } catch (cause) {
      setError(cause instanceof Error && cause.name === "Error" ? cause.message : "Couldn’t reach photo analysis. Try again.");
    } finally {
      setBusy(false);
    }
  }

  function saveForStudy() {
    if (!notes || !photo) return;
    const id = resultId.current;
    addDocument({
      id,
      title: notes.main_topic,
      fileName: photo.name,
      fileType: "image",
      fileSize: photo.size,
      pageCount: 1,
      uploadedAt: new Date().toLocaleDateString(),
      processingProgress: 100,
      processingStatus: "ready",
      overview: notes.summary,
      topics: notes.bullet_points.map((point, index) => ({
        id: id + "-" + index,
        chapterNumber: 1,
        topicNumber: index + 1,
        title: point.title,
        summary: point.explanation,
        keyConcepts: point.key_terms,
        estimatedMinutes: 1,
        status: "ready",
        sourcePageStart: 1,
        sourcePageEnd: 1,
      })),
    });
    if (mode && mode !== settings.mode) setLearningMode(mode);
  }

  function readNotes() {
    if (!notes || !window.speechSynthesis) return setError("Read aloud is unavailable in this browser.");
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const labels = notes.key_diagram_labels;
    const text = [notes.main_topic, notes.summary,
      ...notes.bullet_points.map((point) => `${point.title}. ${point.explanation}`),
      labels.length ? `Diagram labels: ${labels.join(", ")}` : ""].join(". ");
    const speech = new SpeechSynthesisUtterance(text);
    speech.rate = settings.audioSpeed;
    speech.voice = window.speechSynthesis.getVoices().find((voice) => voice.voiceURI === settings.audioVoice) ?? null;
    speech.onend = speech.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(speech);
    setSpeaking(true);
  }

  return (
    <AppShell>
      <div className="lesson-page">
        <header className="lesson-heading"><Link className="text-link justify-self-start" href="/student/library">Back to library</Link><h1 className="page-title">Scan a page</h1></header>
        <section className="card scan-panel" aria-label="Choose a photo">
          <p>Take a photo of a page, your notes, or a whiteboard. Keep the text in focus and use good light.</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn btn-primary" disabled={busy} onClick={() => camera.current?.click()}>
              <Camera size={20} aria-hidden="true" /> Take photo
            </button>
            <button type="button" className="btn btn-secondary" disabled={busy} onClick={() => gallery.current?.click()}>
              <ImagePlus size={20} aria-hidden="true" /> Choose image
            </button>
          </div>
          <input ref={camera} type="file" accept="image/*" capture="environment" hidden onChange={choose} />
          <input ref={gallery} type="file" accept="image/*" hidden onChange={choose} />
          {photo && <>
            <figure className="scan-preview">
              {preview && <img src={preview} alt="Selected study photo" onError={() => setPreview(undefined)} />}
              <figcaption className="muted break-words">{photo.name}</figcaption>
            </figure>
            <label className="form-label">Explanation format
              <select className="input" value={mode ?? settings.mode} disabled={busy} onChange={(event) => setMode(event.target.value as LearningMode)}>
                {learningModes.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
              </select>
            </label>
            <p className="muted text-sm">Simplifying sends the selected photo to Google Gemini for analysis.</p>
            <button type="button" className="btn btn-primary justify-self-start" disabled={busy} onClick={analyze}>
              {busy ? "Simplifying…" : "Simplify this photo"}
            </button>
          </>}
          {busy && <p role="status">Reading the photo and preparing your explanation.</p>}
          {error && <p role="alert" className="scan-error">{error}</p>}
        </section>
        {notes && <section className="card scan-panel" aria-labelledby="scan-topic">
          <header className="list-heading">
            <h2 id="scan-topic" ref={resultTitle} tabIndex={-1}>{notes.main_topic}</h2>
            <button type="button" className="btn btn-secondary" onClick={readNotes}>
              <Volume2 size={19} aria-hidden="true" /> {speaking ? "Stop reading" : "Read aloud"}
            </button>
          </header>
          <div className="reading-measure lesson-reading comfort-copy">
            <p>{notes.summary}</p>
            <h3>Key ideas</h3>
            <ol className="scan-points">
              {notes.bullet_points.map((point, index) => <li key={index}>
                <h4>{point.title}</h4><p>{point.explanation}</p>
                {point.key_terms.length > 0 && <p className="muted">Key terms · {point.key_terms.join(", ")}</p>}
              </li>)}
            </ol>
            {notes.key_diagram_labels.length > 0 && <p><strong>Diagram labels</strong> · {notes.key_diagram_labels.join(", ")}</p>}
          </div>
          <div className="lesson-next">
            <p>Keep these notes in your library and study each idea as a short lesson.</p>
            <Link className="btn btn-primary justify-self-start" href="/student/reader" onClick={saveForStudy}>Save and study</Link>
          </div>
        </section>}
      </div>
    </AppShell>
  );
}
