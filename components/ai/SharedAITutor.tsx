"use client";

import React, { useState } from "react";
import { 
  Bot, 
  Send, 
  Sparkles, 
  BookOpen, 
  CheckCircle2, 
  HelpCircle, 
  Zap, 
  Glasses, 
  RotateCcw,
  Volume2
} from "lucide-react";
import { useApp } from "@/lib/context/AppContext";

interface ChatMessage {
  id: string;
  sender: "user" | "tutor";
  text: string;
  sourceCitation?: string;
  modePresentation?: "adhd" | "dyslexia" | "low_vision";
  followUpActions?: string[];
}

export function SharedAITutor() {
  const { currentDoc, activeTopic, settings } = useApp();
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "msg-welcome",
      sender: "tutor",
      text: `Hello Dhanushri! I am your ClearPage Study Companion. I am grounded in your current learning material: "${currentDoc.title}". Ask me any concept, formula, or diagram question, and I will explain it using your active ${settings.mode.replace("_", " ")} learning format!`,
      sourceCitation: `Source: ${currentDoc.fileName} (Pages 1–${currentDoc.pageCount})`,
      followUpActions: [
        "Explain this in 3 bullet points",
        "Give me a real-life analogy",
        "What diagram illustrates this?"
      ]
    }
  ]);

  const handleSend = (textToSend?: string) => {
    const query = (textToSend || input).trim();
    if (!query) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: "user",
      text: query,
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput("");
    setLoading(true);

    setTimeout(() => {
      let responseText = "";
      let citation = `Grounded in ${currentDoc.title}, Ch. ${activeTopic?.chapterNumber || 1}, pp. ${activeTopic?.sourcePageStart || 4}-${activeTopic?.sourcePageEnd || 6}`;
      const queryLower = query.toLowerCase();

      if (queryLower.includes("analogy")) {
        responseText = `Imagine a solar-powered bakery factory: The solar roof panels are Chlorophyll absorbing sunlight. The water pipe brings water from the soil, and an intake fan draws carbon dioxide from the air. The master baker (RuBisCO) mixes them together into delicious cupcakes (Glucose) and vents clean oxygen outside!`;
      } else if (queryLower.includes("bullet") || settings.mode === "dyslexia") {
        responseText = `Here is the structured breakdown:\n\n• Step 1: Sunlight photons hit green chlorophyll pigments inside leaf chloroplasts.\n• Step 2: Energy splits water molecules (H2O), freeing hydrogen electrons and releasing oxygen (O2).\n• Step 3: Carbon dioxide (CO2) from air is bound by enzyme RuBisCO to synthesize energy-rich glucose sugar.`;
      } else if (settings.mode === "low_vision") {
        responseText = `AUDIO SUMMARY:\nPhotosynthesis converts light into chemical energy. On pages ${activeTopic?.sourcePageStart || 4} to ${activeTopic?.sourcePageEnd || 6}, the source defines that green plants utilize solar energy, water, and atmospheric carbon dioxide to form glucose while replenishing atmospheric oxygen.`;
      } else {
        responseText = `According to your uploaded document "${currentDoc.title}":\n\n${activeTopic ? activeTopic.title : "Photosynthesis"} relies on photon absorption by chlorophyll within thylakoid membranes. When light excites electrons, water photolysis supplies replacement electrons, producing ATP and NADPH to fuel carbon fixation in the Calvin cycle.`;
      }

      const tutorReply: ChatMessage = {
        id: `tutor-${Date.now()}`,
        sender: "tutor",
        text: responseText,
        sourceCitation: citation,
        modePresentation: settings.mode,
        followUpActions: [
          "Boredom Button: Tell a story",
          "Explain more simply",
          "Show diagram explanation"
        ]
      };

      setMessages((prev) => [...prev, tutorReply]);
      setLoading(false);
    }, 600);
  };

  return (
    <div className="bg-white rounded-md border border-[#D7DFD9] shadow-none flex flex-col h-[580px] overflow-hidden">
      {/* Tutor Header */}
      <div className="bg-[#F4F6F5] border-b border-[#D7DFD9] px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-md bg-[#234B3A] text-white flex items-center justify-center font-bold">
            <Bot size={20} />
          </div>
          <div>
            <h3 className="font-semibold text-sm text-[#17382C]">
              ClearPage Shared AI Tutor
            </h3>
            <p className="text-[11px] text-[#78857A]">
              Grounded in <strong className="text-[#17382C]">{currentDoc.title}</strong>
            </p>
          </div>
        </div>

        <div className="text-[11px] px-2.5 py-1 rounded-full bg-[#EAF1E9] text-[#234B3A] font-bold">
          {settings.mode.replace("_", " ").toUpperCase()} MODE
        </div>
      </div>

      {/* Message Chat History */}
      <div className="flex-1 p-5 overflow-y-auto space-y-4 bg-[#FCFBF8]">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.sender === "user" ? "items-end" : "items-start"}`}
          >
            <div
              className={`max-w-[85%] rounded-md px-5 py-3.5 text-sm leading-relaxed ${
                msg.sender === "user"
                  ? "bg-[#234B3A] text-white rounded-tr-sm shadow-none"
                  : "bg-white text-[#1B2920] border border-[#D7DFD9] rounded-tl-sm shadow-none"
              }`}
            >
              <div className="whitespace-pre-line font-medium">{msg.text}</div>

              {msg.sourceCitation && (
                <div className="mt-2.5 pt-2 border-t border-black/5 text-[11px] text-[#717E73] flex items-center gap-1.5 font-bold">
                  <BookOpen size={12} className="text-[#234B3A]" />
                  <span>{msg.sourceCitation}</span>
                </div>
              )}
            </div>

            {/* Quick Action Chips */}
            {msg.followUpActions && msg.sender === "tutor" && (
              <div className="flex flex-wrap gap-2 mt-2 ml-1">
                {msg.followUpActions.map((action, i) => (
                  <button
                    key={i}
                    onClick={() => handleSend(action)}
                    className="text-[11px] font-bold px-3 py-1 rounded-full bg-white border border-[#DDD8CD] text-[#234B3A] hover:bg-[#F2F0E8] transition"
                  >
                    {action}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 text-xs text-[#7B887E] bg-white border border-[#E8E4DA] px-4 py-2 rounded-md w-fit">
            <span className="w-2 h-2 rounded-full bg-[#234B3A] animate-ping" />
            <span>Consulting document chunks & generating grounded explanation...</span>
          </div>
        )}
      </div>

      {/* Input Form */}
      <div className="p-4 bg-white border-t border-[#D7DFD9] flex items-center gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          placeholder={`Ask anything about "${activeTopic?.title || currentDoc.title}"...`}
          className="flex-1 px-4 py-3 rounded-md bg-[#F4F6F5] border border-transparent focus:border-[#234B3A] focus:bg-white text-sm outline-none transition"
        />

        <button
          onClick={() => handleSend()}
          disabled={!input.trim()}
          className="w-11 h-11 rounded-md bg-[#234B3A] disabled:opacity-40 text-white flex items-center justify-center transition hover:bg-[#1a382b] shrink-0"
          aria-label="Send message to AI Tutor"
        >
          <Send size={16} />
        </button>
      </div>
    </div>
  );
}
