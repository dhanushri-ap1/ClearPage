"use client";

import { Volume2 } from "lucide-react";
import { useApp } from "@/lib/context/AppContext";
import { useLessonSpeech } from "@/components/common/useLessonSpeech";

const syllablesByWord: Record<string, string> = {
  prediction: "pre·dic·tion", sensation: "sen·sa·tion",
  movement: "move·ment", sensory: "sen·so·ry", experiment: "ex·per·i·ment",
  researchers: "re·search·ers", participants: "par·tic·i·pants", consequences: "con·se·quenc·es",
  milliseconds: "mil·li·sec·onds", noticeably: "no·tice·a·bly", stimulation: "stim·u·la·tion",
  predictable: "pre·dict·a·ble", estimate: "es·ti·mate", usually: "u·su·al·ly",
};

export function ReadBlock({ text, syllables, label = "Read aloud" }: { text: string; syllables?: boolean; label?: string }) {
  const { settings } = useApp();
  const speech = useLessonSpeech();

  return (
    <div className="curiosity-read">
      <p className="comfort-copy">
        {[...text.matchAll(/\S+|\s+/g)].map((match) => {
          const value = match[0];
          const offset = match.index ?? 0;
          const active = speech.wordOffset >= offset && speech.wordOffset < offset + value.length && !!value.trim();
          const split = syllables ? value.replace(/[A-Za-z]+/g, (word) => Object.hasOwn(syllablesByWord, word.toLowerCase()) ? syllablesByWord[word.toLowerCase()] : word) : value;
          return <span key={offset} data-spoken={active || undefined}>{split}</span>;
        })}
      </p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn btn-secondary" onClick={() => speech.state === "idle"
          ? speech.play(text, settings.audioSpeed) : speech.togglePause()}>
          <Volume2 size={19} aria-hidden="true" />
          {speech.state === "playing" ? "Pause reading" : speech.state === "paused" ? "Resume reading" : label}
        </button>
        {speech.state !== "idle" && <button type="button" className="btn btn-secondary" onClick={speech.stop}>Stop reading</button>}
      </div>
      {speech.error && <p role="status">{speech.error}</p>}
    </div>
  );
}
