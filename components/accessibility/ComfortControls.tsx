"use client";

import { useEffect, useId, useState } from "react";
import { useApp, type AccessibilitySettings } from "@/lib/context/AppContext";
import { useLessonSpeech } from "@/components/common/useLessonSpeech";

const interests = ["Football", "Anime", "Cooking", "Space", "Music", "Art", "Games", "Nature", "Technology", "Animals"];
const previewText = "A small change can make a big difference. Try adjusting the text until it feels easy to read.";

export const readingFonts: AccessibilitySettings["fontFamily"][] = ["Atkinson Hyperlegible", "Lexend", "OpenDyslexic", "DM Sans", "System"];

const themes: { id: AccessibilitySettings["themePreset"]; title: string }[] = [
  { id: "off-white", title: "Off-white" },
  { id: "warm-paper", title: "Cream" },
  { id: "pastel", title: "Pastel lavender" },
  { id: "soft-contrast", title: "Soft contrast" },
  { id: "high-contrast", title: "High-contrast light" },
  { id: "contrast-dark", title: "High-contrast dark" },
  { id: "yellow-black", title: "Yellow on black" },
];

export function ComfortControls() {
  const { settings, updateSettings } = useApp();
  const speech = useLessonSpeech();
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const id = useId();
  const theme = settings.themePreset === "clean-light" ? "off-white" : settings.themePreset === "dark-slate" ? "contrast-dark" : settings.themePreset;

  useEffect(() => {
    const engine = window.speechSynthesis;
    if (!engine) return;
    const load = () => setVoices(engine.getVoices());
    load();
    engine.addEventListener("voiceschanged", load);
    return () => engine.removeEventListener("voiceschanged", load);
  }, []);

  return (
    <div className="comfort-controls">
      <div className="comfort-preview" aria-labelledby={id + "-preview"}>
        <p id={id + "-preview"} className="section-label">Live preview</p>
        <p className="comfort-copy">{previewText}</p>
      </div>
      <div className="comfort-fields">
        <label className="form-label">Font
          <select className="input" value={settings.fontFamily} onChange={(event) => updateSettings({ fontFamily: event.target.value as AccessibilitySettings["fontFamily"] })}>
            {readingFonts.map((font) => <option key={font}>{font}</option>)}
          </select>
        </label>
        <label className="form-label">Text size
          <select className="input" value={settings.fontSize} onChange={(event) => updateSettings({ fontSize: Number(event.target.value) })}>
            {[...Array.from({ length: 19 }, (_, index) => index + 14), 36, 40, 48, 56, 64].map((size) => <option key={size} value={size}>{size} px at default zoom</option>)}
          </select>
        </label>
        <label className="form-label">Theme
          <select className="input" value={theme} onChange={(event) => updateSettings({ themePreset: event.target.value as AccessibilitySettings["themePreset"] })}>
            {themes.map(({ id, title }) => <option key={id} value={id}>{title}</option>)}
          </select>
        </label>
        <label className="comfort-check"><input type="checkbox" checked={settings.reducedMotion} onChange={(event) => updateSettings({ reducedMotion: event.target.checked })} /> Reduce motion</label>
      </div>

      <details className="comfort-details">
        <summary>Spacing and reading guide</summary>
        <div className="comfort-fields">
          <label className="form-label">Line spacing
            <select className="input" value={settings.lineSpacing} onChange={(event) => updateSettings({ lineSpacing: Number(event.target.value) })}>
              {[...new Set([1.6, 1.8, 2, settings.lineSpacing])].sort((a, b) => a - b).map((spacing) => <option key={spacing} value={spacing}>{spacing}×</option>)}
            </select>
          </label>
          <label className="form-label">Letter spacing
            <select className="input" value={settings.letterSpacing} onChange={(event) => updateSettings({ letterSpacing: Number(event.target.value) })}>
              {[0, 0.5, 1, 2, 3, 4].map((spacing) => <option key={spacing} value={spacing}>{spacing} px</option>)}
            </select>
          </label>
          <label className="form-label">Word spacing
            <select className="input" value={settings.wordSpacing} onChange={(event) => updateSettings({ wordSpacing: Number(event.target.value) })}>
              {[0, 1, 2, 3, 4, 6].map((spacing) => <option key={spacing} value={spacing}>{spacing} px</option>)}
            </select>
          </label>
          <label className="form-label">Paragraph spacing
            <select className="input" value={settings.paragraphSpacing} onChange={(event) => updateSettings({ paragraphSpacing: Number(event.target.value) })}>
              {[12, 16, 20, 24, 28, 32].map((spacing) => <option key={spacing} value={spacing}>{spacing} px</option>)}
            </select>
          </label>
          <label className="comfort-check"><input type="checkbox" checked={settings.readingRuler} onChange={(event) => updateSettings({ readingRuler: event.target.checked })} /> Reading guide in Dyslexia mode</label>
        </div>
      </details>

      <details className="comfort-details">
        <summary>Audio and magnifier</summary>
        <div className="comfort-fields">
          <label className="form-label">Playback speed
            <select className="input" value={settings.audioSpeed} onChange={(event) => {
              speech.stop();
              updateSettings({ audioSpeed: Number(event.target.value) });
            }}>
              {[0.75, 1, 1.25, 1.5].map((speed) => <option key={speed} value={speed}>{speed}×</option>)}
            </select>
          </label>
          <label className="form-label">Reading voice
            <select className="input" value={voices.some((voice) => voice.voiceURI === settings.audioVoice) ? settings.audioVoice : ""} onChange={(event) => {
              speech.stop();
              updateSettings({ audioVoice: event.target.value });
            }}>
              <option value="">Device default</option>
              {voices.map((voice) => <option value={voice.voiceURI} key={voice.voiceURI}>{voice.name} ({voice.lang})</option>)}
            </select>
          </label>
          <button type="button" className="btn btn-secondary justify-self-start" onClick={() => speech.state === "idle" ? speech.play(previewText, settings.audioSpeed) : speech.stop()}>
            {speech.state === "idle" ? "Play preview" : "Stop preview"}
          </button>
          <label className="comfort-check"><input type="checkbox" checked={settings.magnifierActive} onChange={(event) => updateSettings({ magnifierActive: event.target.checked })} /> Magnifier</label>
          <label className="comfort-check"><input type="checkbox" checked={settings.soundEffects} onChange={(event) => updateSettings({ soundEffects: event.target.checked })} /> Celebration sounds</label>
        </div>
        {speech.error && <p role="status">{speech.error}</p>}
      </details>

      <details className="comfort-details">
        <summary>Interests for examples</summary>
        <fieldset className="comfort-interests" aria-describedby={id + "-interests"}>
          <legend className="sr-only">Interests</legend>
          <p id={id + "-interests"}>Choose 3 to 5 if you like. {settings.interests.length} selected.</p>
          <div className="comfort-fields">
            {interests.map((interest) => {
              const checked = settings.interests.includes(interest);
              return <label className="comfort-check" key={interest}>
                <input type="checkbox" checked={checked} disabled={!checked && settings.interests.length >= 5}
                  onChange={() => updateSettings({ interests: checked ? settings.interests.filter((entry) => entry !== interest) : [...settings.interests, interest] })} />
                {interest}
              </label>;
            })}
          </div>
        </fieldset>
      </details>
    </div>
  );
}
