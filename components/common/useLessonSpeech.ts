"use client";

import { useApp } from "@/lib/context/AppContext";
import { useEffect, useRef, useState } from "react";

const speechStart = "clearpage:lesson-speech";

export function useLessonSpeech() {
  const { settings } = useApp();
  const current = useRef<SpeechSynthesisUtterance | null>(null);
  const [state, setState] = useState<"idle" | "playing" | "paused">("idle");
  const [wordOffset, setWordOffset] = useState(-1);
  const [error, setError] = useState("");

  useEffect(() => {
    function release() {
      current.current = null;
      setWordOffset(-1);
      setState("idle");
    }
    window.addEventListener(speechStart, release);
    return () => {
      window.removeEventListener(speechStart, release);
      if (current.current) {
        current.current = null;
        window.speechSynthesis?.cancel();
      }
    };
  }, []);

  function stop() {
    if (current.current) {
      current.current = null;
      window.speechSynthesis?.cancel();
    }
    setState("idle");
  }

  function play(text: string, rate: number) {
    if (!window.speechSynthesis || typeof SpeechSynthesisUtterance === "undefined") {
      setError("Read aloud is unavailable in this browser.");
      return;
    }
    setError("");
    window.dispatchEvent(new Event(speechStart));
    const engine = window.speechSynthesis;
    engine.cancel();
    engine.resume();
    const speech = new SpeechSynthesisUtterance(text);
    speech.rate = rate;
    speech.voice = engine.getVoices().find((voice) => voice.voiceURI === settings.audioVoice) ?? null;
    current.current = speech;
    speech.onboundary = (event) => { if (current.current === speech && event.name === "word") setWordOffset(event.charIndex); };
    speech.onend = () => {
      if (current.current === speech) stop();
    };
    speech.onerror = () => {
      if (current.current === speech) {
        stop();
        setError("Couldn’t play the audio. You can try again.");
      }
    };
    setState("playing");
    engine.speak(speech);
  }

  function togglePause() {
    if (!current.current) return;
    if (state === "paused") {
      window.speechSynthesis.resume();
      setState("playing");
    } else if (state === "playing") {
      window.speechSynthesis.pause();
      setState("paused");
    }
  }

  return { state, error, wordOffset, play, stop, togglePause };
}
