"use client";
import React, { useState, useEffect } from "react";
import { 
  Timer, Coffee, Sparkles, BookOpen, Check, X, 
  RotateCcw, Play, Pause, Mic, Lightbulb, Compass, 
  RefreshCw, Smile, ArrowRight, ShieldCheck, Flame, 
  Layers, Gamepad2, Volume2, ChevronRight, PenLine, Heart
} from "lucide-react";

interface BrainDumpItem {
  id: string;
  type: "thought" | "distraction" | "question";
  text: string;
  time: string;
}

interface VisualNode {
  id: string;
  title: string;
  status: "done" | "active" | "next" | "later";
  tag: string;
}

const INITIAL_NODES: VisualNode[] = [
  { id: "1", title: "Sunlight & Chlorophyll", status: "done", tag: "Warmup" },
  { id: "2", title: "Water & CO2 Intake", status: "done", tag: "Step 1" },
  { id: "3", title: "Making Glucose Sugar", status: "active", tag: "Current" },
  { id: "4", title: "Oxygen Release", status: "next", tag: "Next up" },
  { id: "5", title: "Supporting Life on Earth", status: "later", tag: "Wrap-up" }
];

export function ADHDSuite({
  currentConcept = "3. Making Glucose Sugar & Releasing Clean Oxygen",
  currentSummary = "Leaves take in water through their roots and carbon dioxide from the air. Using sunlight trapped by green chlorophyll, they mix them together to produce sweet glucose fuel and breathe out oxygen.",
  onStepComplete
}: {
  currentConcept?: string;
  currentSummary?: string;
  onStepComplete?: (stepName: string) => void;
}) {
  // Navigation tabs (3 organic spaces: Focus, Understanding, Quick Reset)
  const [activeSpace, setActiveSpace] = useState<"focus" | "understand" | "reset">("focus");

  // 1. Smart Timer
  const [secondsLeft, setSecondsLeft] = useState<number>(10 * 60);
  const [selectedMinutes, setSelectedMinutes] = useState<number>(10);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [onBreak, setOnBreak] = useState<boolean>(false);
  const [gentleNote, setGentleNote] = useState<string>("");

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isRunning) {
      timer = setInterval(() => {
        setSecondsLeft((s) => {
          if (s <= 1) {
            setIsRunning(false);
            if (!onBreak) {
              setGentleNote("Nice sprint! Feel free to stretch, drink some water, or stay in flow if you're feeling good.");
            } else {
              setGentleNote("Break's done. Ready for another gentle sprint?");
            }
            return 0;
          }
          if (s === Math.floor((selectedMinutes * 60) / 2)) {
            setGentleNote("Halfway mark — you're doing great, no rush.");
            setTimeout(() => setGentleNote(""), 4500);
          }
          return s - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isRunning, onBreak, selectedMinutes]);

  const setTimerPreset = (mins: number) => {
    setSelectedMinutes(mins);
    setSecondsLeft(mins * 60);
    setIsRunning(false);
    setOnBreak(false);
    setGentleNote("");
  };

  const startFlexibleBreak = () => {
    setOnBreak(true);
    setSelectedMinutes(5);
    setSecondsLeft(5 * 60);
    setIsRunning(true);
    setGentleNote("Break started. Look away from the screen for a minute if you like.");
  };

  // 7. Companion (Alex)
  const [companionStatus, setCompanionStatus] = useState<string>("reading quietly beside you");
  const [companionLogs, setCompanionLogs] = useState<string[]>([
    "Alex opened Chapter 1 biology notes.",
    "Alex: 'Take your time getting started. I'm right here reviewing too.'"
  ]);
  const [companionInput, setCompanionInput] = useState("");

  // 8. Brain Dump
  const [dumpList, setDumpList] = useState<BrainDumpItem[]>([
    { id: "1", type: "distraction", text: "Look up sneakers sale later", time: "just now" },
    { id: "2", type: "question", text: "Do deep-sea plants also use chlorophyll?", time: "3m ago" }
  ]);
  const [dumpText, setDumpText] = useState("");
  const [dumpKind, setDumpKind] = useState<"distraction" | "question" | "thought">("distraction");

  const saveDumpItem = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!dumpText.trim()) return;
    setDumpList([{ id: Date.now().toString(), type: dumpKind, text: dumpText.trim(), time: "just now" }, ...dumpList]);
    setDumpText("");
  };

  // 9. Visual Map
  const [nodes, setNodes] = useState<VisualNode[]>(INITIAL_NODES);

  // 10. Memory Revival
  const [revivalSelected, setRevivalSelected] = useState<number | null>(null);
  const [revivalChecked, setRevivalChecked] = useState(false);

  // 11. Boredom Reset Game
  const [gameScore, setGameScore] = useState(0);
  const [bubbleTarget, setBubbleTarget] = useState(1);

  const tapBubble = (idx: number) => {
    if (idx === bubbleTarget) {
      setGameScore((s) => s + 1);
      setBubbleTarget(Math.floor(Math.random() * 4));
    }
  };

  // 12. Explain It Differently
  const [explainStyle, setExplainStyle] = useState<"ten" | "real" | "story" | "diagram" | "animation">("ten");
  const EXPLANATIONS = {
    ten: {
      title: "Like I'm 10",
      icon: "🌱",
      text: "Think of a leaf like a tiny tree-kitchen. The green pigment (chlorophyll) catches sunshine like an oven catches heat. It mixes water from roots and air from small leaf openings, and bakes sweet energy cookies (glucose) for the tree to grow tall!"
    },
    real: {
      title: "Real-Life Example",
      icon: "☀️",
      text: "Like solar panels charging a portable battery pack: during bright hours, the tree collects solar photons and charges chemical energy packs (glucose). That way, even in cold darkness, the plant still has power to live."
    },
    story: {
      title: "A Story Journey",
      icon: "📖",
      text: "A ray of sunlight leaves the morning sky, gliding straight toward an oak branch. Inside the leaf cells, green chlorophyll catches the light, splits a cool drop of water, and crafts sweet plant nectar while sending fresh oxygen back out for us to breathe."
    },
    diagram: {
      title: "Step-by-Step Flow",
      icon: "📐",
      text: "Sunlight (Light Energy) + Water (H₂O) + Carbon Dioxide (CO₂) ➔ [ Green Chloroplast ] ➔ Glucose Sugar (C₆H₁₂O₆) + Fresh Oxygen (O₂)"
    },
    animation: {
      title: "Action Scene",
      icon: "🎬",
      text: "Sunlight beams down ➔ Leaf pores gently open ➔ Water molecules separate ➔ Sugar energy locks into place ➔ Clean oxygen drifts up into the clouds."
    }
  };

  // 13. Hyperfocus Mode
  const [inHyperfocus, setInHyperfocus] = useState(false);

  // 14. Teach It Back
  const [myExplanation, setMyExplanation] = useState("");
  const [teachFeedback, setTeachFeedback] = useState<{
    good: string;
    missing: string;
    clarity: string;
  } | null>(null);

  const checkTeachItBack = () => {
    if (!myExplanation.trim()) return;
    const lower = myExplanation.toLowerCase();
    setTeachFeedback({
      good: lower.includes("sun") || lower.includes("light")
        ? "You clearly connected sunlight as the natural energy source that powers the whole process."
        : "You captured the main purpose of nourishing the plant.",
      missing: lower.includes("co2") || lower.includes("carbon") || lower.includes("water")
        ? "Don't forget how oxygen is gently sent back into the air as a gift to animals and humans."
        : "Remember to mention the raw ingredients: water from soil roots and carbon dioxide from air.",
      clarity: "Great natural phrasing! It sounds genuine and easy to explain to anyone."
    });
  };

  // --- HYPERFOCUS (CALM IMMERSIVE FULL-PAGE VIEW) ---
  if (inHyperfocus) {
    return (
      <div className="fixed inset-0 z-50 bg-[#F6F5EE] text-[#242923] p-6 md:p-14 overflow-y-auto flex flex-col justify-between">
        <div className="max-w-2xl mx-auto w-full">
          <div className="flex items-center justify-between pb-6 border-b border-[#D7DFD9] mb-8">
            <div className="flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#234B3A]"></span>
              <span className="text-xs font-semibold tracking-wider uppercase text-[#737970]">
                Calm Focus · No Distractions
              </span>
            </div>
            <button
              onClick={() => setInHyperfocus(false)}
              className="text-xs font-medium px-3.5 py-1.5 rounded-lg border border-[#DDE1D9] hover:bg-white transition"
            >
              Exit Focus Space
            </button>
          </div>

          <div className="bg-white p-8 md:p-10 rounded-md border border-[#D7DFD9] shadow-none mb-6">
            <span className="text-xs font-bold text-[#234B3A] uppercase tracking-wider block mb-2">
              Current Concept
            </span>
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-[#242923] mb-4">
              {currentConcept}
            </h2>
            <p className="text-base leading-relaxed text-[#4A524A] font-reading">
              {currentSummary}
            </p>
          </div>

          <div className="bg-[#FAFBF9] border border-[#D7DFD9] p-5 rounded-md flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Coffee size={18} className="text-[#234B3A]"/>
              <span className="text-xs text-[#737970]">
                Take your time. No timers will lock you out when you are in flow.
              </span>
            </div>
            <button
              onClick={() => {
                setDumpList(l => [{ id: Date.now().toString(), type: "thought", text: "Thought noted during quiet study", time: "just now" }, ...l]);
              }}
              className="text-xs text-[#234B3A] font-semibold underline hover:text-[#17382C]"
            >
              Quick thought note
            </button>
          </div>
        </div>

        <div className="max-w-2xl mx-auto w-full pt-8 text-center text-xs text-[#9A9F97]">
          Press "Exit Focus Space" anytime to return to your notebook desk.
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* --- DESK HEADER --- */}
      <div className="bg-[#FAF9F5] border border-[#D7DFD9] rounded-md p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="w-2 h-2 rounded-full bg-[#234B3A]"></span>
            <span className="text-[11px] font-bold text-[#737970] uppercase tracking-wider">
              Student Focus Desk
            </span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-[#242923]">
            {currentConcept}
          </h2>
          <p className="text-xs md:text-sm text-[#737970] mt-1 max-w-xl leading-relaxed">
            Short flexible sprints, gentle body doubling, and relaxed explanations built to keep your mind calm and moving forward.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setInHyperfocus(true)}
            className="btn btn-primary text-xs shadow-none px-4 py-2.5 rounded-md"
          >
            <Flame size={14}/> Enter Quiet Focus
          </button>
        </div>
      </div>

      {/* --- WORKSPACE NAVIGATION PILLS --- */}
      <div className="flex flex-wrap gap-2 border-b border-[#D7DFD9] pb-3">
        {[
          { id: "focus", label: "Focus & Desk Companion", icon: Timer, count: `${Math.floor(secondsLeft/60)}m` },
          { id: "understand", label: "Explanations & Teach Back", icon: BookOpen },
          { id: "reset", label: "Quick Rest & Memory", icon: Sparkles }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeSpace === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSpace(tab.id as any)}
              className={`px-4 py-2 rounded-md text-xs font-semibold flex items-center gap-2 transition ${
                isActive 
                  ? "bg-[#234B3A] text-white shadow-none" 
                  : "bg-white border border-[#D7DFD9] text-[#555C54] hover:bg-[#F6F7F3]"
              }`}
            >
              <Icon size={14}/>
              <span>{tab.label}</span>
              {tab.count && (
                <span className={`text-[10px] px-1.5 py-0.5 rounded-md ${
                  isActive ? "bg-white/20 text-white" : "bg-[#EDF0EA] text-[#737970]"
                }`}>
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ============================================================== */}
      {/* 1. FOCUS & DESK COMPANION (TIMER + BODY DOUBLING + BRAIN DUMP) */}
      {/* ============================================================== */}
      {activeSpace === "focus" && (
        <div className="grid lg:grid-cols-[1fr_340px] gap-6 items-start">
          
          {/* Main Focus Column */}
          <div className="space-y-6">
            
            {/* Smart Timer Card */}
            <div className="card p-6 md:p-8 bg-white border border-[#D7DFD9] rounded-md">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-4 border-b border-[#F0F2EC]">
                <div>
                  <h3 className="text-base font-bold text-[#242923]">Gentle Study Sprint</h3>
                  <p className="text-xs text-[#737970]">Pick a length that feels approachable. No forced stopping.</p>
                </div>
                <div className="flex items-center gap-1.5 bg-[#F6F7F3] p-1 rounded-md">
                  {[5, 10, 15, 20].map((m) => (
                    <button
                      key={m}
                      onClick={() => setTimerPreset(m)}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                        selectedMinutes === m && !onBreak
                          ? "bg-white text-[#234B3A] shadow-none font-bold"
                          : "text-[#737970] hover:text-[#242923]"
                      }`}
                    >
                      {m} min
                    </button>
                  ))}
                </div>
              </div>

              {/* Display & Actions */}
              <div className="text-center py-4">
                <div className="text-6xl md:text-7xl font-bold tracking-tight text-[#242923] font-mono tabular-nums mb-2">
                  {String(Math.floor(secondsLeft / 60)).padStart(2, "0")}:{String(secondsLeft % 60).padStart(2, "0")}
                </div>
                <span className="text-xs text-[#737970]">
                  {onBreak ? "Flexible Rest Period" : "Current Study Session"}
                </span>

                {gentleNote && (
                  <div className="mt-4 p-3 bg-[#FAF8EE] border border-[#EFE5C3] text-[#735F20] text-xs rounded-md max-w-md mx-auto">
                    {gentleNote}
                  </div>
                )}

                <div className="flex justify-center items-center gap-3 mt-6">
                  <button
                    onClick={() => setIsRunning(!isRunning)}
                    className="btn btn-primary text-xs px-6 py-2.5 rounded-md flex items-center gap-2"
                  >
                    {isRunning ? <Pause size={15}/> : <Play size={15}/>}
                    {isRunning ? "Pause Sprint" : "Begin Session"}
                  </button>
                  <button
                    onClick={startFlexibleBreak}
                    className="btn btn-secondary text-xs px-4 py-2.5 rounded-md flex items-center gap-1.5"
                  >
                    <Coffee size={14}/> Take 5m Break
                  </button>
                  <button
                    onClick={() => setTimerPreset(10)}
                    className="btn btn-secondary text-xs px-3 py-2.5 rounded-md text-[#737970]"
                    title="Reset timer"
                  >
                    <RotateCcw size={14}/>
                  </button>
                </div>
              </div>

              {/* Concept reminder at the bottom of the timer */}
              <div className="mt-6 pt-5 border-t border-[#F0F2EC] bg-[#FAF9F5] p-4 rounded-md text-xs text-[#555C54] leading-relaxed">
                <span className="font-bold text-[#234B3A] block mb-1">Focus Note:</span>
                {currentSummary}
              </div>
            </div>

            {/* Visual Roadmap Progression */}
            <div className="card p-6 bg-white border border-[#D7DFD9] rounded-md">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-sm font-bold text-[#242923]">Visual Progress Map</h3>
                  <p className="text-xs text-[#737970]">See where you are without a massive, exhausting checklist.</p>
                </div>
                <span className="text-xs font-semibold text-[#234B3A] bg-[#EAF1E9] px-2.5 py-1 rounded-full">
                  Step 3 of 5
                </span>
              </div>

              <div className="grid sm:grid-cols-5 gap-2.5 pt-2">
                {nodes.map((node, i) => {
                  const isDone = node.status === "done";
                  const isActive = node.status === "active";
                  return (
                    <div
                      key={node.id}
                      className={`p-3.5 rounded-md border text-xs transition flex flex-col justify-between ${
                        isActive 
                          ? "bg-[#FAFBF9] border-[#234B3A] font-semibold text-[#234B3A] shadow-none"
                          : isDone 
                          ? "bg-[#F7F9F6] border-[#DCE8DC] text-[#4A524A]" 
                          : "bg-white border-[#D7DFD9] text-[#9A9F97]"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[10px] uppercase font-bold text-[#737970]">{node.tag}</span>
                        {isDone && <Check size={12} className="text-[#234B3A]"/>}
                      </div>
                      <div className="line-clamp-2 text-xs">{node.title}</div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>

          {/* Right Sidebar: Companion + Brain Dump */}
          <div className="space-y-6">
            
            {/* AI Study Companion (Body Doubling) */}
            <div className="card p-5 bg-white border border-[#D7DFD9] rounded-md">
              <div className="flex items-center gap-3 pb-3 border-b border-[#F0F2EC]">
                <div className="w-10 h-10 rounded-full bg-[#EAF1E9] text-[#234B3A] flex items-center justify-center font-bold text-sm">
                  A
                </div>
                <div>
                  <h4 className="text-xs font-bold text-[#242923]">Alex · Study Partner</h4>
                  <p className="text-[11px] text-[#737970] flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#234B3A]"></span> {companionStatus}
                  </p>
                </div>
              </div>

              <div className="space-y-2 mt-4 text-xs">
                {companionLogs.map((log, i) => (
                  <div key={i} className="p-3 rounded-md bg-[#FAF9F5] border border-[#F0F2EC] text-[#555C54]">
                    {log}
                  </div>
                ))}
              </div>

              <div className="mt-4 pt-3 border-t border-[#F0F2EC] flex gap-2">
                <input
                  type="text"
                  placeholder="Tell Alex what you're tackling..."
                  value={companionInput}
                  onChange={(e) => setCompanionInput(e.target.value)}
                  className="input text-xs py-2 px-3"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && companionInput.trim()) {
                      setCompanionLogs(l => [
                        `You: "${companionInput}"`,
                        `Alex: "Sounds great. Let's do this paragraph together!"`,
                        ...l
                      ]);
                      setCompanionInput("");
                    }
                  }}
                />
                <button
                  onClick={() => {
                    if (!companionInput.trim()) return;
                    setCompanionLogs(l => [
                      `You: "${companionInput}"`,
                      `Alex: "Sounds great. Let's do this paragraph together!"`,
                      ...l
                    ]);
                    setCompanionInput("");
                  }}
                  className="btn btn-secondary text-xs px-3"
                >
                  Send
                </button>
              </div>
            </div>

            {/* Brain Dump Note Card */}
            <div className="card p-5 bg-white border border-[#D7DFD9] rounded-md">
              <div className="flex items-center justify-between mb-3 pb-2 border-b border-[#F0F2EC]">
                <div>
                  <h4 className="text-xs font-bold text-[#242923]">Brain Dump</h4>
                  <p className="text-[11px] text-[#737970]">Park distractions to check later.</p>
                </div>
                <div className="flex gap-1">
                  {(["distraction", "question", "thought"] as const).map(k => (
                    <button
                      key={k}
                      onClick={() => setDumpKind(k)}
                      className={`text-[10px] px-2 py-0.5 rounded capitalize ${
                        dumpKind === k ? "bg-[#234B3A] text-white font-semibold" : "text-[#737970] hover:bg-[#F0F2EC]"
                      }`}
                    >
                      {k}
                    </button>
                  ))}
                </div>
              </div>

              <form onSubmit={saveDumpItem} className="flex gap-2 mb-3">
                <input
                  type="text"
                  placeholder="Record an errant thought..."
                  value={dumpText}
                  onChange={(e) => setDumpText(e.target.value)}
                  className="input text-xs py-2 px-3"
                />
                <button type="submit" className="btn btn-primary text-xs px-3">
                  Park
                </button>
              </form>

              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                {dumpList.map(item => (
                  <div key={item.id} className="p-2.5 rounded-lg bg-[#FAF9F5] border border-[#F0F2EC] flex items-center justify-between text-xs">
                    <span className="text-[#333932] truncate max-w-[200px]">{item.text}</span>
                    <button 
                      onClick={() => setDumpList(l => l.filter(x => x.id !== item.id))}
                      className="text-[#9A9F97] hover:text-[#242923] ml-2"
                    >
                      <X size={12}/>
                    </button>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>
      )}

      {/* ============================================================== */}
      {/* 2. EXPLANATIONS & TEACH IT BACK                                */}
      {/* ============================================================== */}
      {activeSpace === "understand" && (
        <div className="grid lg:grid-cols-2 gap-6 items-start">
          
          {/* Explain It Differently */}
          <div className="card p-6 md:p-8 bg-white border border-[#D7DFD9] rounded-md">
            <div className="mb-5 pb-3 border-b border-[#F0F2EC]">
              <h3 className="text-base font-bold text-[#242923]">Explain It Differently</h3>
              <p className="text-xs text-[#737970]">
                If a concept feels dry or confusing, switch perspective to find what clicks.
              </p>
            </div>

            {/* Explanation Selector Buttons */}
            <div className="flex flex-wrap gap-1.5 mb-5">
              {(["ten", "real", "story", "diagram", "animation"] as const).map(style => (
                <button
                  key={style}
                  onClick={() => setExplainStyle(style)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
                    explainStyle === style
                      ? "bg-[#234B3A] text-white shadow-none"
                      : "bg-[#F6F7F3] text-[#555C54] hover:bg-[#EBECE6]"
                  }`}
                >
                  {EXPLANATIONS[style].icon} {EXPLANATIONS[style].title}
                </button>
              ))}
            </div>

            {/* Rendered Explanation */}
            <div className="p-5 rounded-md bg-[#FAF9F5] border border-[#D7DFD9]">
              <span className="text-[11px] font-bold text-[#234B3A] uppercase tracking-wider block mb-2">
                Style: {EXPLANATIONS[explainStyle].title}
              </span>
              <p className="text-xs md:text-sm leading-relaxed text-[#333932] font-reading">
                {EXPLANATIONS[explainStyle].text}
              </p>
            </div>
          </div>

          {/* Teach It Back (Feynman Technique) */}
          <div className="card p-6 md:p-8 bg-white border border-[#D7DFD9] rounded-md">
            <div className="mb-4 pb-3 border-b border-[#F0F2EC]">
              <h3 className="text-base font-bold text-[#242923]">Teach It Back</h3>
              <p className="text-xs text-[#737970]">
                Explain this concept in your own natural words. We'll show you what you mastered and any small gaps.
              </p>
            </div>

            <textarea
              rows={4}
              value={myExplanation}
              onChange={(e) => setMyExplanation(e.target.value)}
              placeholder="e.g. Green leaves trap sunlight and combine it with water and air to bake sugar food for the plant, leaving behind clean oxygen..."
              className="w-full p-3.5 rounded-md border border-[#DDE1D9] text-xs md:text-sm focus:outline-none focus:border-[#73927B] mb-3"
            />

            <div className="flex justify-between items-center mb-4">
              <button
                type="button"
                onClick={() => setMyExplanation("Leaves use their green chlorophyll to capture light energy, mixing water and carbon dioxide to make food and oxygen.")}
                className="text-[11px] text-[#737970] hover:underline"
              >
                Insert sample text
              </button>
              <button
                onClick={checkTeachItBack}
                disabled={!myExplanation.trim()}
                className="btn btn-primary text-xs"
              >
                Review My Understanding
              </button>
            </div>

            {teachFeedback && (
              <div className="space-y-3 pt-4 border-t border-[#F0F2EC]">
                <div className="p-3 bg-[#F2F7F2] border border-[#DCE8DC] rounded-md text-xs text-[#2A5237]">
                  <strong>What you grasped clearly:</strong> {teachFeedback.good}
                </div>
                <div className="p-3 bg-[#FAF7F0] border border-[#EFE5C3] rounded-md text-xs text-[#6B571E]">
                  <strong>Piece to keep in mind:</strong> {teachFeedback.missing}
                </div>
              </div>
            )}
          </div>

        </div>
      )}

      {/* ============================================================== */}
      {/* 3. QUICK REST & MEMORY (BOREDOM GAME + MEMORY REVIVAL)         */}
      {/* ============================================================== */}
      {activeSpace === "reset" && (
        <div className="grid lg:grid-cols-2 gap-6 items-start">
          
          {/* Smart Memory Revival */}
          <div className="card p-6 md:p-8 bg-white border border-[#D7DFD9] rounded-md">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#F0F2EC]">
              <div>
                <h3 className="text-base font-bold text-[#242923]">Memory Spark</h3>
                <p className="text-xs text-[#737970]">A quick refresher on an earlier topic before moving forward.</p>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FAF2D9] text-[#786326]">
                Target: Stomata
              </span>
            </div>

            <div className="bg-[#FAF9F5] p-5 rounded-md border border-[#D7DFD9] mb-4">
              <div className="text-xs font-bold text-[#737970] uppercase mb-1.5">Quick Recall</div>
              <p className="text-xs md:text-sm font-semibold text-[#242923] mb-4">
                What microscopic pores on leaves let in carbon dioxide from the surrounding air?
              </p>

              <div className="space-y-2">
                {["Mitochondria", "Stomata pores", "Chloroplast envelopes", "Root hairs"].map((opt, i) => (
                  <button
                    key={opt}
                    onClick={() => {
                      setRevivalSelected(i);
                      setRevivalChecked(false);
                    }}
                    className={`w-full text-left p-3 rounded-md text-xs transition border ${
                      revivalSelected === i 
                        ? "bg-white border-[#234B3A] font-semibold text-[#234B3A]" 
                        : "bg-white/80 border-[#D7DFD9] text-[#555C54] hover:bg-white"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            {revivalChecked && (
              <div className="p-3.5 mb-4 rounded-md bg-[#F2F7F2] border border-[#DCE8DC] text-xs text-[#2A5237]">
                <strong>Spot on!</strong> Stomata are tiny adjustable pore openings controlled by guard cells on leaf surfaces.
              </div>
            )}

            <div className="flex justify-end">
              <button
                disabled={revivalSelected === null}
                onClick={() => setRevivalChecked(true)}
                className="btn btn-primary text-xs"
              >
                Check Answer
              </button>
            </div>
          </div>

          {/* Boredom Reset Game */}
          <div className="card p-6 md:p-8 bg-white border border-[#D7DFD9] rounded-md">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#F0F2EC]">
              <div>
                <h3 className="text-base font-bold text-[#242923]">Gentle Reset Game</h3>
                <p className="text-xs text-[#737970]">A quiet 20-second reflex break if your eyes or brain need a rest.</p>
              </div>
              <span className="text-xs font-bold text-[#234B3A] bg-[#EAF1E9] px-2.5 py-1 rounded-full">
                Taps: {gameScore}
              </span>
            </div>

            <div className="bg-[#FAF9F5] border border-[#D7DFD9] p-6 rounded-md text-center">
              <p className="text-xs text-[#737970] mb-5">Tap the highlighted plant tile to wake up your attention.</p>
              
              <div className="grid grid-cols-4 gap-3 max-w-xs mx-auto mb-5">
                {[0, 1, 2, 3].map((idx) => {
                  const isTarget = idx === bubbleTarget;
                  return (
                    <button
                      key={idx}
                      onClick={() => tapBubble(idx)}
                      className={`h-16 rounded-md border flex items-center justify-center transition-all ${
                        isTarget 
                          ? "bg-[#234B3A] text-white border-[#234B3A] shadow-none transform scale-105" 
                          : "bg-white border-[#D7DFD9] text-[#9A9F97] hover:bg-[#F6F7F3]"
                      }`}
                    >
                      {isTarget ? "🌱" : "•"}
                    </button>
                  );
                })}
              </div>

              <button
                onClick={() => {
                  setGameScore(0);
                  setBubbleTarget(Math.floor(Math.random() * 4));
                }}
                className="text-xs text-[#737970] underline hover:text-[#242923]"
              >
                Reset score
              </button>
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
