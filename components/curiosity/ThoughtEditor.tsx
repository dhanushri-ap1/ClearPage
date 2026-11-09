"use client";

import { useEffect, useId, useState } from "react";
import { notesKey, readThoughts } from "@/lib/curiosity";
import { useVoiceInput } from "./useVoiceInput";

export function ThoughtEditor({ showSaved = false }: { showSaved?: boolean }) {
  const [draft, setDraft] = useState("");
  const [notes, setNotes] = useState<string[]>([]);
  const [notice, setNotice] = useState("");
  const voice = useVoiceInput();
  const id = useId();
  useEffect(() => setNotes(readThoughts()), []);

  function save(event: React.FormEvent) {
    event.preventDefault();
    if (!draft.trim()) return;
    const next = [...readThoughts(), draft.trim()];
    try {
      localStorage.setItem(notesKey, JSON.stringify(next));
      setNotes(next);
      setDraft("");
      setNotice("Thought parked. You can get back to it later.");
    } catch {
      setNotice("Couldn’t save this thought on this device. Your text is still here.");
    }
  }

  return (
    <div className="curiosity-stack">
      <form onSubmit={save} className="curiosity-stack">
        <label className="form-label" htmlFor={id}>Thought to keep for later</label>
        <textarea id={id} className="input" rows={3} maxLength={1000} value={draft} onChange={(event) => setDraft(event.target.value)} />
        <p className="muted">Voice input uses your browser’s speech service.</p>
        <div className="flex flex-wrap gap-2">
          <button type="submit" className="btn btn-primary" disabled={!draft.trim()}>Park thought</button>
          <button type="button" className="btn btn-secondary" onClick={() => voice.start((text) => setDraft((previous) => (previous ? previous + " " + text : text).slice(0, 1000)))}>
            {voice.listening ? "Stop voice input" : "Dictate thought"}
          </button>
        </div>
      </form>
      {voice.message && <p role="status">{voice.message}</p>}
      {notice && <p role="status">{notice}</p>}
      {showSaved && (notes.length ? <ul className="curiosity-notes">{notes.map((note, index) => <li key={index}>{note}</li>)}</ul> : <p className="muted">Your parked thoughts will appear here.</p>)}
    </div>
  );
}
