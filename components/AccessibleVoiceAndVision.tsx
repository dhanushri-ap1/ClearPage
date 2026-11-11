"use client";

import React, { useState, useRef } from "react";
import { Volume2, VolumeX, Mic, MicOff, Camera, Upload, Sparkles, CheckCircle2 } from "lucide-react";

interface AccessibleVoiceAndVisionProps {
  initialText?: string;
  mode?: "dyslexia" | "adhd" | "low_vision" | "standard";
}

export function AccessibleVoiceAndVision({
  initialText = "Photosynthesis is the process by which green plants transform light energy into chemical energy.",
  mode = "standard",
}: AccessibleVoiceAndVisionProps) {
  // Voiceover state
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Photo analysis state
  const [isAnalyzingPhoto, setIsAnalyzingPhoto] = useState(false);
  const [photoPoints, setPhotoPoints] = useState<Array<{ title: string; explanation: string; key_terms: string[] }> | null>(null);
  const [photoError, setPhotoError] = useState("");
  const [photoTopic, setPhotoTopic] = useState<string | null>(null);

  // Mic voice query state
  const [isRecording, setIsRecording] = useState(false);
  const [spokenTranscript, setSpokenTranscript] = useState("");
  const [tutorAnswer, setTutorAnswer] = useState<string | null>(null);
  const [isAskingTutor, setIsAskingTutor] = useState(false);

  // 1. Play Voiceover
  const handlePlayVoiceover = async (textToRead: string) => {
    if (isPlaying && audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
      return;
    }

    try {
      setIsPlaying(true);
      const res = await fetch("http://localhost:8000/api/v1/intelligence/speech/voiceover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: textToRead,
          slow: mode === "dyslexia" || mode === "adhd", // slower pace for comprehension
        }),
      });

      if (!res.ok) throw new Error("Voiceover synthesis failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      setAudioUrl(url);

      if (audioRef.current) {
        audioRef.current.src = url;
        audioRef.current.play();
        audioRef.current.onended = () => setIsPlaying(false);
      }
    } catch (err) {
      console.error(err);
      setIsPlaying(false);
      // Native browser speech synthesis fallback
      if ("speechSynthesis" in window) {
        const utterance = new SpeechSynthesisUtterance(textToRead);
        utterance.rate = mode === "dyslexia" ? 0.85 : 1.0;
        utterance.onend = () => setIsPlaying(false);
        window.speechSynthesis.speak(utterance);
      }
    }
  };

  // 2. Photo Upload & Point Extraction
  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsAnalyzingPhoto(true);
      setPhotoError("");
      setPhotoPoints(null);
      const formData = new FormData();
      formData.append("file", file);
      formData.append("accessibility_mode", mode);

      const res = await fetch("/api/photo/scan", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(typeof data.detail === "string" ? data.detail : "Photo analysis failed.");
      setPhotoTopic(data.main_topic);
      setPhotoPoints(data.bullet_points);
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : "Photo analysis failed.");
    } finally {
      setIsAnalyzingPhoto(false);
    }
  };

  // 3. Microphone Speech Recognition
  const toggleMic = () => {
    if (isRecording) {
      setIsRecording(false);
      return;
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in this browser. You can type your question.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;

    recognition.onstart = () => setIsRecording(true);
    recognition.onresult = async (event: any) => {
      const speechToText = event.results[0][0].transcript;
      setSpokenTranscript(speechToText);
      setIsRecording(false);
      await askAIQuestion(speechToText);
    };
    recognition.onerror = () => setIsRecording(false);
    recognition.onend = () => setIsRecording(false);

    recognition.start();
  };

  const askAIQuestion = async (query: string) => {
    try {
      setIsAskingTutor(true);
      const res = await fetch("http://localhost:8000/api/v1/intelligence/documents/00000000-0000-0000-0000-000000000000/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: query,
          learning_mode: mode,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setTutorAnswer(data.answer);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsAskingTutor(false);
    }
  };

  return (
    <div className={`p-6 rounded-md border space-y-6 ${
      mode === "low_vision"
        ? "bg-black text-yellow-300 border-yellow-400 text-xl"
        : "bg-white text-slate-800 border-slate-200"
    }`}>
      {/* Hidden audio player element */}
      <audio ref={audioRef} />

      {/* --- TOP BAR: VOICE OVER CONTROLS --- */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-200/50">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-md bg-blue-50 text-blue-600">
            <Volume2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold text-base">Listen & Ask (Voice Assist)</h3>
            <p className="text-xs text-slate-500">
              {mode === "dyslexia" && "Slower pacing with phonological decoding"}
              {mode === "adhd" && "Focused audio chunks with active checkpoints"}
              {mode === "low_vision" && "High-contrast read aloud & visual descriptions"}
              {mode === "standard" && "Natural text-to-speech audio voiceover"}
            </p>
          </div>
        </div>

        <button
          onClick={() => handlePlayVoiceover(initialText)}
          className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition ${
            isPlaying
              ? "bg-rose-50 text-rose-600 border border-rose-200"
              : "bg-blue-600 text-white hover:bg-blue-700 shadow-none"
          }`}
        >
          {isPlaying ? (
            <>
              <VolumeX className="w-4 h-4" /> Stop Voiceover
            </>
          ) : (
            <>
              <Volume2 className="w-4 h-4" /> Play Voiceover
            </>
          )}
        </button>
      </div>

      {/* --- SECTION 1: PHOTO TO POINTS (CAMERA/UPLOAD) --- */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold flex items-center gap-2">
            <Camera className="w-4 h-4 text-indigo-500" />
            Photo of Textbook, Whiteboard or Notes
          </span>
          <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-medium transition">
            <Upload className="w-3.5 h-3.5" />
            <span>{isAnalyzingPhoto ? "Analyzing..." : "Take / Upload Photo"}</span>
            <input
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={handlePhotoUpload}
              disabled={isAnalyzingPhoto}
            />
          </label>
        </div>

        {photoError && <p role="alert" className="scan-error">{photoError}</p>}
        {/* Display extracted points from photo */}
        {photoPoints && (
          <div className="p-4 rounded-md bg-indigo-50/50 border border-indigo-100 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm text-indigo-900">{photoTopic || "Notes Extracted"}</span>
              <button
                onClick={() =>
                  handlePlayVoiceover(
                    photoPoints.map((p) => `${p.title}. ${p.explanation}`).join(" ")
                  )
                }
                className="text-xs text-indigo-600 hover:underline flex items-center gap-1"
              >
                <Volume2 className="w-3.5 h-3.5" /> Listen to Points
              </button>
            </div>
            <div className="space-y-2">
              {photoPoints.map((pt, idx) => (
                <div key={idx} className="flex items-start gap-2.5 text-xs text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-slate-900">{pt.title}: </strong>
                    {pt.explanation}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* --- SECTION 2: ASK IN MIC (VOICE Q&A) --- */}
      <div className="pt-2 border-t border-slate-200/50 space-y-3">
        <span className="text-sm font-semibold flex items-center gap-2">
          <Mic className="w-4 h-4 text-blue-500" />
          Ask a Question Using Your Microphone
        </span>

        <div className="flex items-center gap-3">
          <button
            onClick={toggleMic}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-md text-sm font-medium transition ${
              isRecording
                ? "bg-red-500 text-white "
                : "bg-slate-100 hover:bg-slate-200 text-slate-700"
            }`}
          >
            {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            {isRecording ? "Listening... Speak now" : "Click to Speak"}
          </button>
          {spokenTranscript && (
            <span className="text-xs text-slate-500 italic truncate max-w-xs">
              "{spokenTranscript}"
            </span>
          )}
        </div>

        {/* AI Tutor Answer visible for users */}
        {isAskingTutor && (
          <div className="text-xs text-blue-600 flex items-center gap-1.5 ">
            <Sparkles className="w-3.5 h-3.5" /> Analyzing and formulating grounded answer...
          </div>
        )}

        {tutorAnswer && (
          <div className="p-4 rounded-md bg-blue-50/60 border border-blue-100 text-xs text-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-blue-900">AI Tutor Explanation:</span>
              <button
                onClick={() => handlePlayVoiceover(tutorAnswer)}
                className="text-blue-700 hover:underline flex items-center gap-1 text-[11px]"
              >
                <Volume2 className="w-3.5 h-3.5" /> Listen
              </button>
            </div>
            <p className="leading-relaxed">{tutorAnswer}</p>
          </div>
        )}
      </div>
    </div>
  );
}
