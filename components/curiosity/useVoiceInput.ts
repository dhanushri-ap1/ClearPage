"use client";

import { useEffect, useRef, useState } from "react";

type Recognition = {
  lang: string;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start(): void;
  abort(): void;
};

export function useVoiceInput() {
  const active = useRef<Recognition | null>(null);
  const [listening, setListening] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => () => {
    if (active.current) {
      active.current.onend = active.current.onerror = active.current.onresult = null;
      active.current.abort();
    }
  }, []);

  function start(receive: (text: string) => void) {
    if (active.current) {
      active.current.abort();
      return;
    }
    const voiceWindow = window as Window & {
      SpeechRecognition?: new () => Recognition;
      webkitSpeechRecognition?: new () => Recognition;
    };
    const Engine = voiceWindow.SpeechRecognition ?? voiceWindow.webkitSpeechRecognition;
    if (!Engine) {
      setMessage("Voice input is unavailable in this browser. The text and button controls are available.");
      return;
    }

    const session = new Engine();
    session.lang = "en";
    session.onresult = (event) => {
      const text = event.results[0]?.[0]?.transcript.trim();
      if (text) receive(text);
    };
    session.onerror = () => setMessage("Voice input didn’t start or hear anything. You can use the text and button controls.");
    session.onend = () => { active.current = null; setListening(false); };
    try {
      session.start();
      active.current = session;
      setListening(true);
      setMessage("");
    } catch {
      setMessage("Couldn’t start voice input.");
    }
  }

  return { start, listening, message, setMessage };
}
