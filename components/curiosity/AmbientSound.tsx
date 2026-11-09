"use client";

import { useEffect, useRef, useState } from "react";

export function AmbientSound() {
  const engine = useRef<AudioContext | null>(null);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState("");

  function stop() {
    const current = engine.current;
    engine.current = null;
    if (current && current.state !== "closed") void current.close().catch(() => {});
  }

  useEffect(() => stop, []);

  async function toggle() {
    if (engine.current) {
      stop();
      setPlaying(false);
      return;
    }
    try {
      const audio = new AudioContext();
      engine.current = audio;
      await audio.resume();
      if (engine.current !== audio) return;
      const source = audio.createBufferSource();
      const buffer = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate);
      const data = buffer.getChannelData(0);
      let previous = 0;
      for (let i = 0; i < data.length; i++) {
        previous = (previous + 0.02 * (Math.random() * 2 - 1)) / 1.02;
        data[i] = previous;
      }
      const gain = audio.createGain();
      gain.gain.value = 0.12;
      source.buffer = buffer;
      source.loop = true;
      source.connect(gain).connect(audio.destination);
      source.start();
      setPlaying(true);
      setError("");
    } catch {
      stop();
      setPlaying(false);
      setError("Ambient sound isn’t available on this device.");
    }
  }

  return <div className="curiosity-stack">
    <button type="button" className="btn btn-secondary justify-self-start" onClick={toggle}>{playing ? "Stop ambient sound" : "Play gentle ambient sound"}</button>
    {error && <p role="status">{error}</p>}
  </div>;
}
