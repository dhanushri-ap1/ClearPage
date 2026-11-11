"use client";

import { useEffect, useState } from "react";
import { useApp } from "@/lib/context/AppContext";

export function FocusTools() {
  const { currentDoc } = useApp();
  const [remaining, setRemaining] = useState(180);
  const [duration, setDuration] = useState(180);
  const [endsAt, setEndsAt] = useState<number>();
  const [note, setNote] = useState("");
  const [notes, setNotes] = useState<string[]>([]);
  const [storageReady, setStorageReady] = useState(false);
  const key = "clearpage_focus_notes_" + currentDoc.id;

  useEffect(() => {
    try {
      const value = JSON.parse(localStorage.getItem(key) ?? "[]");
      if (Array.isArray(value)) setNotes(value.filter((entry) => typeof entry === "string"));
    } catch {}
    setStorageReady(true);
  }, [key]);

  useEffect(() => {
    if (!endsAt) return;
    const clock = setInterval(() => {
      const seconds = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
      setRemaining(seconds);
      if (!seconds) setEndsAt(undefined);
    }, 250);
    return () => clearInterval(clock);
  }, [endsAt]);

  function saveNote(event: React.FormEvent) {
    event.preventDefault();
    if (!note.trim()) return;
    const next = [...notes, note.trim()];
    setNotes(next);
    setNote("");
    try { localStorage.setItem(key, JSON.stringify(next)); } catch {}
  }

  return (
    <details className="card reading-tools focus-support">
      <summary>Focus tools</summary>
      <div className="focus-tool-grid">
        <section aria-label="Optional focus timer">
          <h3>Focus timer</h3>
          <label className="form-label my-2">Timer preset<select className="input mt-1" value={duration} disabled={!!endsAt} onChange={(event) => { const seconds = Number(event.target.value); setDuration(seconds); setRemaining(seconds); }}><option value={180}>3-minute focus</option><option value={60}>1-minute break</option></select></label>
          <p className="focus-time" aria-label={Math.floor(remaining / 60) + " minutes and " + remaining % 60 + " seconds"}>
            {Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, "0")}
          </p>
          {remaining === 0 && <p role="status">Timer finished. Continue when you’re ready.</p>}
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn btn-secondary" onClick={() => {
              if (endsAt) {
                setRemaining(Math.max(0, Math.ceil((endsAt - Date.now()) / 1000)));
                setEndsAt(undefined);
              } else {
                const seconds = remaining || duration;
                setRemaining(seconds);
                setEndsAt(Date.now() + seconds * 1000);
              }
            }}>{endsAt ? "Pause" : remaining === duration || !remaining ? (duration === 180 ? "Start 3 minutes" : "Start 1-minute break") : "Resume timer"}</button>
            <button type="button" className="btn btn-secondary" onClick={() => { setEndsAt(undefined); setRemaining(duration); }}>Reset</button>
          </div>
        </section>
        <section aria-label="Notes for later">
          <form onSubmit={saveNote} className="space-y-2">
            <label className="form-label">Note for later
              <input className="input" value={note} onChange={(event) => setNote(event.target.value)} />
            </label>
            <button type="submit" className="btn btn-secondary" disabled={!storageReady || !note.trim()}>Save note</button>
          </form>
          {notes.length > 0 && <ul className="focus-notes">{notes.map((line, index) => <li key={index}>{line}</li>)}</ul>}
        </section>
      </div>
    </details>
  );
}
