"use client";
import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { 
  BookOpen, Brain, Sparkles, Image as ImageIcon, Edit3, Repeat, 
  Play, Pause, RotateCcw, Volume2, Highlighter, Eye, Sliders, 
  HelpCircle, CheckCircle2, ChevronRight, Wand2, Lightbulb, 
  Type, Layers, Layout, Mic, ShieldAlert, ArrowRight, Check,
  Split, MoveRight, Compass, Bookmark, RefreshCw, Zap
} from "lucide-react";

// --- Types & Data ---
type SystemTab = "reading" | "teaching" | "visual" | "writing" | "memory";

interface SyllableWord {
  syllables: string[];
  raw: string;
  stressIdx?: number;
}

const SAMPLE_TEXT = `Photosynthesis is how green plants turn sunlight, water, and carbon dioxide into fresh oxygen and sugar energy. Inside plant leaves, tiny structures called chloroplasts act like mini solar powered factories. Chlorophyll absorbs blue and red light waves from the sun while reflecting emerald green back to our eyes.`;

const SYLLABIFIED_SAMPLE = [
  { raw: "Photosynthesis", syllables: ["Pho", "to", "syn", "the", "sis"] },
  { raw: "is", syllables: ["is"] },
  { raw: "how", syllables: ["how"] },
  { raw: "green", syllables: ["green"] },
  { raw: "plants", syllables: ["plants"] },
  { raw: "turn", syllables: ["turn"] },
  { raw: "sunlight,", syllables: ["sun", "light,"] },
  { raw: "water,", syllables: ["wa", "ter,"] },
  { raw: "and", syllables: ["and"] },
  { raw: "carbon", syllables: ["car", "bon"] },
  { raw: "dioxide", syllables: ["di", "ox", "ide"] },
  { raw: "into", syllables: ["in", "to"] },
  { raw: "fresh", syllables: ["fresh"] },
  { raw: "oxygen", syllables: ["ox", "y", "gen"] },
  { raw: "and", syllables: ["and"] },
  { raw: "sugar", syllables: ["sug", "ar"] },
  { raw: "energy.", syllables: ["en", "er", "gy."] }
];

const TEACHING_MODES = [
  { id: "eli5", title: "Like I'm 10 (Analogy)", desc: "Simple metaphors with real-world objects", icon: Lightbulb },
  { id: "story", title: "Story Mode", desc: "A narrative journey inside the leaf", icon: Wand2 },
  { id: "reallife", title: "Real-Life Example", desc: "Everyday solar panels & battery parallels", icon: Sparkles },
  { id: "diagram", title: "Visual Diagram / Flow", desc: "Clear chemical and energy equations", icon: Layers },
  { id: "bullets", title: "Bite-Sized Bullets", desc: "Short, punchy facts with zero fluff", icon: Compass },
  { id: "socratic", title: "Interactive Q&A", desc: "Guides your mind one question at a time", icon: Brain }
];

const TEACHING_RESPONSES: Record<string, { summary: string; steps: string[]; analogy: string; iconEmoji: string }> = {
  eli5: {
    summary: "Imagine a plant leaf is a tiny solar-powered kitchen chef!",
    steps: [
      "Sunlight is the stove providing warmth and power.",
      "Water from the roots and air from tiny leaf holes are the recipe ingredients.",
      "The chef bakes delicious sweet cookies (glucose sugar) to grow big and strong.",
      "It blows out clean, fresh air (oxygen) out the kitchen window for humans and animals to breathe!"
    ],
    analogy: "Leaf = Solar Kitchen · Sunlight = Power Stove · Glucose = Sweet energy cookies",
    iconEmoji: "👨‍🍳"
  },
  reallife: {
    summary: "Real-Life Example: The Rooftop Solar & Battery Bank",
    steps: [
      "Imagine your home has rooftop solar panels connected to a backup home battery.",
      "During the daytime, panels absorb sunlight and store electricity in the battery.",
      "At night when the sun is down, your lights and refrigerator run smoothly off stored power.",
      "A tree does the exact same thing: chlorophyll is the solar panel, glucose is the battery chemical!"
    ],
    analogy: "Solar panels charge home batteries just like leaf chloroplasts charge sugar molecules.",
    iconEmoji: "🔋"
  },
  diagram: {
    summary: "Visual Equation & Schematic Flow:",
    steps: [
      "INPUTS: [Sunlight Photons] + [6 H2O molecules via roots] + [6 CO2 molecules via stomata]",
      "CATALYST: [Chloroplast Organelles & Chlorophyll Pigments]",
      "OUTPUT: [1 Glucose Sugar (C6H12O6)] + [6 Oxygen gas molecules (O2)]",
      "NET RATIO: 6 Water + 6 CO2 + Light ➔ 1 Glucose + 6 Oxygen."
    ],
    analogy: "Inputs ➔ Solar Conversion Engine ➔ Life-Sustaining Outputs.",
    iconEmoji: "📊"
  },
  story: {
    summary: "The Epic Journey of Sunny the Photon",
    steps: [
      "Sunny the Photon dashed 93 million miles through space directly into an oak leaf.",
      "Deep inside leaf cells, Sunny met Chloe Chlorophyll, dressed in a sparkling green coat.",
      "Chloe trapped Sunny's energy to split a tiny drop of fresh rainwater into pieces.",
      "With a burst of sparkling energy, pure oxygen was launched into the sky, leaving sweet plant nectar behind!"
    ],
    analogy: "Space voyage where solar photons deliver gifts to microscopic leaf engines.",
    iconEmoji: "🚀"
  },
  bullets: {
    summary: "Clear 4-Point Breakdown:",
    steps: [
      "1. Solar Intake: Chlorophyll pigments trap light frequencies.",
      "2. Raw Resources: Roots siphon H2O; stomata open for CO2.",
      "3. Conversion: Light splits chemical bonds and restructures molecules.",
      "4. Output: Glucose stored for nutrition; Oxygen released to Earth."
    ],
    analogy: "Input (Light + Water + CO2) ➔ Engine (Chloroplast) ➔ Output (Sugar + Oxygen).",
    iconEmoji: "⚡"
  },
  socratic: {
    summary: "Let's explore step by step together:",
    steps: [
      "Question 1: If you place a houseplant in a pitch-black closet for a month, what happens to its food supply?",
      "Hint: Without solar light rays, the leaf kitchen can't turn on its stove!",
      "Question 2: What gas do you exhale right now that the plant happily absorbs?",
      "Reflection: You and the tree outside are literal breathing partners!"
    ],
    analogy: "Teamwork between animals and nature: what we breathe out, they breathe in.",
    iconEmoji: "🤝"
  }
};

const BIONIC_PARAGRAPHS = [
  "Pho**tosyn**thesis is how **gr**een **pla**nts **tu**rn **sun**light, **wa**ter, and **car**bon **di**oxide into **fre**sh **ox**ygen and **su**gar **ener**gy.",
  "In**si**de **pla**nt **lea**ves, **ti**ny **struc**tures **cal**led **chlo**roplasts **a**ct **li**ke **mi**ni **so**lar **pow**ered **fac**tories.",
  "Chlo**ro**phyll **ab**sorbs **bl**ue and **r**ed **li**ght **wa**ves from the **s**un while **re**flecting **eme**rald **gr**een **ba**ck to our **ey**es."
];

export function DyslexiaSuite() {
  const [activeTab, setActiveTab] = useState<SystemTab>("reading");

  // 1. READING ASSISTANT STATE
  const [bionicMode, setBionicMode] = useState(true);
  const [syllableMode, setSyllableMode] = useState(false);
  const [readingRuler, setReadingRuler] = useState(true);
  const [rulerY, setRulerY] = useState(140);
  const [lineTint, setLineTint] = useState<"cream" | "softblue" | "mint" | "peach">("cream");
  const [fontSize, setFontSize] = useState(19);
  const [letterSpacing, setLetterSpacing] = useState(0.08); // em
  const [wordSpacing, setWordSpacing] = useState(0.2); // em
  const [lineHeight, setLineHeight] = useState(2.2);
  const [readingSpeed, setReadingSpeed] = useState(1);
  const [isPlayingTts, setIsPlayingTts] = useState(false);
  const [highlightWordIdx, setHighlightWordIdx] = useState(-1);
  const [activeWordDefinition, setActiveWordDefinition] = useState<string | null>(null);

  // 2. AI TEACHING ENGINE STATE
  const [teachingMode, setTeachingMode] = useState("eli5");
  const [customQuery, setCustomQuery] = useState("");
  const [aiCustomExplanation, setAiCustomExplanation] = useState<string | null>(null);
  const [isExplaining, setIsExplaining] = useState(false);

  // 3. VISUAL LEARNING ENGINE STATE
  const [visualStep, setVisualStep] = useState(0);
  const [isPlayingAnimation, setIsPlayingAnimation] = useState(true);

  // 4. WRITING ASSISTANT STATE
  const [writingInput, setWritingInput] = useState("");
  const [voiceRecording, setVoiceRecording] = useState(false);
  const [phoneticSuggestions, setPhoneticSuggestions] = useState<Array<{ mistake: string; fix: string; reason: string }>>([]);
  const [writingStructure, setWritingStructure] = useState<{ claim: string; evidence: string; conclusion: string }>({
    claim: "Plants make food using sunlight.",
    evidence: "Leaves catch sun with chlorophyll and combine it with water.",
    conclusion: "Therefore, forests create both nutrition and clean air."
  });

  // 5. MEMORY ENGINE STATE
  const [flashcardIdx, setFlashcardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const [soundMatchCompleted, setSoundMatchCompleted] = useState<number[]>([]);

  const flashcards = [
    {
      q: "Chlorophyll",
      syllables: "Chlo · ro · phyll",
      hint: "Sounds like: Klor-o-fill",
      a: "The green solar sponge inside leaves that absorbs sunlight photons.",
      association: "🌿 Think: 'Chlorophyll makes leaves fill with energy.'"
    },
    {
      q: "Stomata",
      syllables: "Sto · ma · ta",
      hint: "Sounds like: Stoh-MAH-tuh",
      a: "Microscopic mouths/pores on leaves that breathe in CO2 air.",
      association: "👄 Think: 'Stomata are tiny mouths that eat the breeze.'"
    },
    {
      q: "Glucose",
      syllables: "Glu · cose",
      hint: "Sounds like: GLOO-kohs",
      a: "The sugary energy fuel produced by plants during photosynthesis.",
      association: "🍯 Think: 'Sweet glue that keeps the plant growing.'"
    }
  ];

  // Ruler tracking
  const containerRef = useRef<HTMLDivElement>(null);
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!readingRuler || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    setRulerY(e.clientY - rect.top);
  };

  // Text-To-Speech Dyslexia Reader
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isPlayingTts) {
      timer = setInterval(() => {
        setHighlightWordIdx((prev) => {
          if (prev >= SYLLABIFIED_SAMPLE.length - 1) {
            setIsPlayingTts(false);
            return -1;
          }
          return prev + 1;
        });
      }, 450 / readingSpeed);
    } else {
      setHighlightWordIdx(-1);
    }
    return () => clearInterval(timer);
  }, [isPlayingTts, readingSpeed]);

  // Audio Speech synthesis synthesis
  const speakWord = (text: string) => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = 0.85; // slightly slower & clearer for dyslexia
      utter.pitch = 1.05;
      window.speechSynthesis.speak(utter);
    }
  };

  // Handle Phonetic Spelling Check
  const analyzeWriting = (text: string) => {
    setWritingInput(text);
    const fixes: Array<{ mistake: string; fix: string; reason: string }> = [];
    const lower = text.toLowerCase();
    
    if (lower.includes("fotocinthesis") || lower.includes("fotosynthesis") || lower.includes("photosinthesis")) {
      fixes.push({
        mistake: "fotocinthesis",
        fix: "photosynthesis",
        reason: "Ph /f/ sound + photo (light) + synthesis (combine)"
      });
    }
    if (lower.includes("chlorofill") || lower.includes("klorofil")) {
      fixes.push({
        mistake: "chlorofill",
        fix: "chlorophyll",
        reason: "Greek 'chlo' /k/ + 'phyll' (leaf)"
      });
    }
    if (lower.includes("becos") || lower.includes("becuse") || lower.includes("bcoz")) {
      fixes.push({
        mistake: "becos",
        fix: "because",
        reason: "Mnemonic: Big Elephants Can Always Understand Small Elephants"
      });
    }
    if (lower.includes("oxigen") || lower.includes("oxegen")) {
      fixes.push({
        mistake: "oxigen",
        fix: "oxygen",
        reason: "The letter 'y' sounds like short /i/ here"
      });
    }
    setPhoneticSuggestions(fixes);
  };

  // Tint background classes
  const tintClass = {
    cream: "bg-[#FCF9EE] border-[#F0E8C7] text-[#29261E]",
    softblue: "bg-[#F0F5FA] border-[#D6E4F0] text-[#1D2939]",
    mint: "bg-[#F2F7F2] border-[#D3E5D4] text-[#1C2E20]",
    peach: "bg-[#FDF4EE] border-[#F6DCBE] text-[#342417]"
  }[lineTint];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-6 md:p-8 rounded-md bg-gradient-to-br from-[#234B3A] via-[#1B3C2E] to-[#122A20] text-white shadow-none relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-10 pointer-events-none bg-[radial-gradient(#ffffff_2px,transparent_2px)] [background-size:16px_16px]" />
        
        <div className="flex flex-wrap items-center justify-between gap-4 relative z-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold tracking-wider uppercase mb-3">
              <Sparkles size={13}/> Neurodiversity Empowered Learning
            </div>
            <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">
              Dyslexia Learning Engine
            </h1>
            <p className="text-emerald-100/80 text-xs md:text-sm mt-1.5 max-w-2xl leading-relaxed">
              Equipped with 5 specialized neuroinclusive systems: readable typography, dual-coding visuals, analogy-based AI teaching, phonetic writing coaches, and multi-sensory memory anchors.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button 
              onClick={() => speakWord("Welcome to your Dyslexia Learning Suite. Let's make learning crystal clear.")} 
              className="px-4 py-2 rounded-md bg-white/10 hover:bg-white/20 text-white text-xs font-semibold backdrop-blur-sm transition flex items-center gap-2"
              title="Voice introduction"
            >
              <Volume2 size={16}/> Audio Guide
            </button>
          </div>
        </div>

        {/* 5 Core Systems Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 mt-7 pt-6 border-t border-white/10">
          {[
            { id: "reading", title: "1. Reading Assistant", desc: "Accessible material", icon: BookOpen },
            { id: "teaching", title: "2. AI Teaching Engine", desc: "Multi-model analogies", icon: Brain },
            { id: "visual", title: "3. Visual Learning", desc: "Interactive animated flows", icon: ImageIcon },
            { id: "writing", title: "4. Writing Assistant", desc: "Phonetic & idea builder", icon: Edit3 },
            { id: "memory", title: "5. Memory Engine", desc: "Spaced retrieval anchors", icon: Repeat }
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id as SystemTab);
                  speakWord(tab.title);
                }}
                className={`flex flex-col items-start p-3 rounded-md text-left transition-all ${
                  active 
                    ? "bg-white text-[#234B3A] shadow-none scale-[1.02] font-semibold" 
                    : "bg-white/5 hover:bg-white/10 text-emerald-100"
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <Icon size={16} className={active ? "text-[#234B3A]" : "text-emerald-300"} />
                  <span className="text-xs font-bold leading-tight">{tab.title.split(". ")[1]}</span>
                </div>
                <span className={`text-[11px] leading-tight line-clamp-1 ${active ? "text-slate-600 font-normal" : "text-emerald-200/60"}`}>
                  {tab.desc}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ========================================================= */}
      {/* 1. READING ASSISTANT SYSTEM                                */}
      {/* ========================================================= */}
      {activeTab === "reading" && (
        <div className="grid lg:grid-cols-[1fr_300px] gap-6 items-start">
          <div className="space-y-4">
            {/* Reading Toolbar */}
            <div className="card p-4 flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setBionicMode(!bionicMode)}
                  className={`btn text-xs py-1.5 px-3 rounded-lg ${bionicMode ? "bg-[#234B3A] text-white" : "btn-secondary"}`}
                >
                  <Type size={14}/> Bionic Fixation {bionicMode ? "ON" : "OFF"}
                </button>
                <button
                  onClick={() => setSyllableMode(!syllableMode)}
                  className={`btn text-xs py-1.5 px-3 rounded-lg ${syllableMode ? "bg-[#234B3A] text-white" : "btn-secondary"}`}
                >
                  <Split size={14}/> Syllable Chunks {syllableMode ? "ON" : "OFF"}
                </button>
                <button
                  onClick={() => setReadingRuler(!readingRuler)}
                  className={`btn text-xs py-1.5 px-3 rounded-lg ${readingRuler ? "bg-[#234B3A] text-white" : "btn-secondary"}`}
                >
                  <Compass size={14}/> Reading Ruler {readingRuler ? "ON" : "OFF"}
                </button>
              </div>

              {/* TTS Controls */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500 font-medium">Read Aloud:</span>
                <button
                  onClick={() => setIsPlayingTts(!isPlayingTts)}
                  className="btn btn-primary text-xs py-1.5 px-3 rounded-lg flex items-center gap-1.5"
                >
                  {isPlayingTts ? <Pause size={14}/> : <Play size={14}/>}
                  {isPlayingTts ? "Pause" : "Listen"}
                </button>
                <button
                  onClick={() => {
                    setIsPlayingTts(false);
                    setHighlightWordIdx(-1);
                  }}
                  className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
                  title="Reset narration"
                >
                  <RotateCcw size={15}/>
                </button>
              </div>
            </div>

            {/* Document Interactive Canvas with Dyslexia Friendly Tint */}
            <div 
              ref={containerRef}
              onMouseMove={handleMouseMove}
              className={`relative card p-8 md:p-10 rounded-md border transition-all cursor-default select-text ${tintClass}`}
              style={{
                fontFamily: "'Lexend', 'Comic Sans MS', sans-serif",
                letterSpacing: `${letterSpacing}em`,
                wordSpacing: `${wordSpacing}em`,
                lineHeight: lineHeight
              }}
            >
              {/* Dynamic Reading Line Ruler */}
              {readingRuler && (
                <div 
                  className="absolute left-0 right-0 pointer-events-none transition-all duration-75 border-y-2 border-emerald-600/40 bg-emerald-500/10 shadow-[0_0_20px_rgba(35,75,58,0.12)] z-20"
                  style={{
                    top: `${Math.max(20, rulerY - 25)}px`,
                    height: "56px"
                  }}
                >
                  <div className="absolute right-4 top-1 text-[10px] uppercase font-bold text-emerald-800 tracking-wider">
                    Focus Focus Window
                  </div>
                </div>
              )}

              <div className="relative z-10">
                <div className="flex items-center justify-between pb-4 mb-6 border-b border-black/10 text-xs font-bold uppercase tracking-wider text-black/50">
                  <span>Lesson 1 · Cellular Energy Creation</span>
                  <span>Click any word to hear & inspect</span>
                </div>

                {/* Syllable or Bionic Reading Flow */}
                {syllableMode ? (
                  <div className="space-y-4" style={{ fontSize: `${fontSize}px` }}>
                    <div className="flex flex-wrap gap-x-2 gap-y-3">
                      {SYLLABIFIED_SAMPLE.map((w, idx) => {
                        const isSpeaking = highlightWordIdx === idx;
                        return (
                          <span
                            key={idx}
                            onClick={() => {
                              speakWord(w.raw.replace(/[^a-zA-Z]/g, ""));
                              setActiveWordDefinition(w.raw.toLowerCase().replace(/[^a-z]/g, ""));
                            }}
                            className={`inline-flex items-center px-2 py-0.5 rounded-lg cursor-pointer transition ${
                              isSpeaking 
                                ? "bg-emerald-600 text-white font-semibold scale-110 shadow" 
                                : "hover:bg-black/10"
                            }`}
                          >
                            {w.syllables.map((s, sIdx) => (
                              <span 
                                key={sIdx} 
                                className={`${sIdx % 2 === 0 ? "font-bold text-[#1b3d2f]" : "font-normal opacity-90"} ${sIdx > 0 ? "border-l border-black/20 pl-1 ml-0.5" : ""}`}
                              >
                                {s}
                              </span>
                            ))}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                ) : bionicMode ? (
                  <div className="space-y-5" style={{ fontSize: `${fontSize}px` }}>
                    {BIONIC_PARAGRAPHS.map((p, idx) => (
                      <p 
                        key={idx} 
                        className="leading-relaxed"
                        dangerouslySetInnerHTML={{
                          __html: p.replace(/\*\*(.*?)\*\*/g, "<strong class='font-semibold text-[#11291E]'>$1</strong>")
                        }}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="space-y-5" style={{ fontSize: `${fontSize}px` }}>
                    <p>{SAMPLE_TEXT}</p>
                  </div>
                )}
              </div>

              {/* Instant Dictionary Popover */}
              {activeWordDefinition && (
                <div className="mt-8 p-4 rounded-md bg-white/95 border border-emerald-300 shadow-none flex items-start gap-4">
                  <div className="w-10 h-10 rounded-md bg-emerald-100 text-[#234B3A] grid place-items-center font-bold text-lg shrink-0">
                    💡
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <h4 className="font-bold text-slate-900 capitalize text-base">{activeWordDefinition}</h4>
                      <button 
                        onClick={() => speakWord(activeWordDefinition)} 
                        className="text-xs text-emerald-700 hover:underline flex items-center gap-1 font-semibold"
                      >
                        <Volume2 size={13}/> Pronounce
                      </button>
                    </div>
                    <p className="text-xs text-slate-600 mt-1">
                      {activeWordDefinition.includes("photo") 
                        ? "Photo = Light in Greek. Photosynthesis means 'building with light'."
                        : activeWordDefinition.includes("chloro")
                        ? "Chlorophyll = The green solar battery molecule in vegetation."
                        : activeWordDefinition.includes("oxygen")
                        ? "The vital gas that plants breathe out and animals breathe in."
                        : "A key biological term in this study unit."}
                    </p>
                  </div>
                  <button 
                    onClick={() => setActiveWordDefinition(null)}
                    className="text-slate-400 hover:text-slate-700 text-xs font-bold"
                  >
                    ✕
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Dyslexia Comfort Controls Sidebar */}
          <div className="card p-5 space-y-5 bg-white border border-slate-200">
            <div>
              <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                <Sliders size={15} className="text-emerald-700"/> Visual Comfort Matrix
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5">Customize paper tint and letter spacing to avoid visual crowding and letter-swapping.</p>
            </div>

            {/* Tint presets */}
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-2">Contrast & Background Tint</label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: "cream", label: "Soft Cream", hex: "#FCF9EE" },
                  { id: "softblue", label: "Sky Calm", hex: "#F0F5FA" },
                  { id: "mint", label: "Sage Mint", hex: "#F2F7F2" },
                  { id: "peach", label: "Warm Peach", hex: "#FDF4EE" }
                ].map(t => (
                  <button
                    key={t.id}
                    onClick={() => setLineTint(t.id as any)}
                    className={`p-2.5 rounded-md border text-left flex items-center gap-2 transition ${
                      lineTint === t.id ? "border-[#234B3A] ring-2 ring-[#234B3A]/20 font-bold" : "border-slate-200"
                    }`}
                  >
                    <div className="w-5 h-5 rounded-full border border-black/10 shrink-0" style={{ background: t.hex }}/>
                    <span className="text-xs text-slate-800">{t.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Slider: Font Size */}
            <div>
              <div className="flex justify-between text-xs text-slate-600 mb-1">
                <span>Letter Size</span>
                <span className="font-bold">{fontSize}px</span>
              </div>
              <input 
                type="range" min="16" max="28" value={fontSize} 
                onChange={(e) => setFontSize(+e.target.value)} 
                className="w-full accent-[#234B3A]"
              />
            </div>

            {/* Slider: Letter Spacing */}
            <div>
              <div className="flex justify-between text-xs text-slate-600 mb-1">
                <span>Letter Spacing (Kerning)</span>
                <span className="font-bold">{letterSpacing.toFixed(2)}em</span>
              </div>
              <input 
                type="range" min="0.02" max="0.25" step="0.01" value={letterSpacing} 
                onChange={(e) => setLetterSpacing(+e.target.value)} 
                className="w-full accent-[#234B3A]"
              />
            </div>

            {/* Slider: Line Height */}
            <div>
              <div className="flex justify-between text-xs text-slate-600 mb-1">
                <span>Line Separation</span>
                <span className="font-bold">{lineHeight.toFixed(1)}x</span>
              </div>
              <input 
                type="range" min="1.6" max="3.0" step="0.1" value={lineHeight} 
                onChange={(e) => setLineHeight(+e.target.value)} 
                className="w-full accent-[#234B3A]"
              />
            </div>

            {/* Audio Speed */}
            <div className="pt-2 border-t border-slate-100">
              <div className="flex justify-between text-xs text-slate-600 mb-1">
                <span>Voice Narration Pace</span>
                <span className="font-bold">{readingSpeed}x</span>
              </div>
              <div className="flex gap-1.5">
                {[0.75, 1, 1.25].map(s => (
                  <button
                    key={s}
                    onClick={() => setReadingSpeed(s)}
                    className={`flex-1 py-1 rounded text-xs font-semibold ${
                      readingSpeed === s ? "bg-[#234B3A] text-white" : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {s}x
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 2. AI TEACHING ENGINE                                     */}
      {/* ========================================================= */}
      {activeTab === "teaching" && (
        <div className="space-y-6">
          {/* Mode Selector */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {TEACHING_MODES.map((mode) => {
              const Icon = mode.icon;
              const isSelected = teachingMode === mode.id;
              return (
                <button
                  key={mode.id}
                  onClick={() => {
                    setTeachingMode(mode.id);
                    speakWord(mode.title);
                  }}
                  className={`card p-5 text-left transition-all ${
                    isSelected 
                      ? "border-[#234B3A] ring-2 ring-[#234B3A]/20 bg-emerald-50/40 shadow-none" 
                      : "hover:border-slate-300"
                  }`}
                >
                  <div className={`w-10 h-10 rounded-md grid place-items-center mb-3 ${
                    isSelected ? "bg-[#234B3A] text-white" : "bg-slate-100 text-slate-600"
                  }`}>
                    <Icon size={18}/>
                  </div>
                  <h4 className="font-bold text-sm text-slate-900">{mode.title}</h4>
                  <p className="text-xs text-slate-500 mt-1">{mode.desc}</p>
                </button>
              );
            })}
          </div>

          {/* Active Explanation Card */}
          <div className="card p-6 md:p-8 rounded-md bg-white border border-slate-200">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-6 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{TEACHING_RESPONSES[teachingMode].iconEmoji}</span>
                <div>
                  <h3 className="font-bold text-lg text-slate-900">
                    {TEACHING_RESPONSES[teachingMode].summary}
                  </h3>
                  <p className="text-xs text-emerald-800 font-medium">Concept: Photosynthesis Simplified</p>
                </div>
              </div>
              <button 
                onClick={() => speakWord(TEACHING_RESPONSES[teachingMode].steps.join(". "))}
                className="btn btn-secondary text-xs flex items-center gap-2"
              >
                <Volume2 size={15}/> Read this explanation aloud
              </button>
            </div>

            {/* Visual Step-by-Step Cards */}
            <div className="grid md:grid-cols-2 gap-4 mb-6">
              {TEACHING_RESPONSES[teachingMode].steps.map((st, i) => (
                <div key={i} className="p-4 rounded-md bg-slate-50 border border-slate-100 flex items-start gap-3">
                  <div className="w-7 h-7 rounded-full bg-[#EAF1E9] text-[#234B3A] font-semibold text-xs grid place-items-center shrink-0">
                    {i + 1}
                  </div>
                  <p className="text-xs md:text-sm text-slate-800 leading-relaxed font-medium">
                    {st}
                  </p>
                </div>
              ))}
            </div>

            {/* Concrete Metaphor Box */}
            <div className="p-4 rounded-md bg-amber-50/70 border border-amber-200 flex items-center gap-3">
              <div className="w-9 h-9 rounded-md bg-amber-100 text-amber-900 grid place-items-center shrink-0 font-bold">
                💡
              </div>
              <div>
                <div className="text-[11px] font-bold text-amber-900 uppercase tracking-wider">Memory Anchor (Metaphor)</div>
                <div className="text-xs md:text-sm font-semibold text-slate-800">{TEACHING_RESPONSES[teachingMode].analogy}</div>
              </div>
            </div>

            {/* Ask AI to explain differently input */}
            <div className="mt-8 pt-6 border-t border-slate-100">
              <h4 className="font-bold text-sm text-slate-900 mb-2">Want it explained in another way?</h4>
              <p className="text-xs text-slate-500 mb-3">Example: "Explain using a video game analogy" or "Explain in simple cooking terms".</p>
              
              <form 
                className="flex gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!customQuery.trim()) return;
                  setIsExplaining(true);
                  setTimeout(() => {
                    setAiCustomExplanation(`🎮 Game Analogy: Sunlight gives the plant XP points. Water and CO2 are crafting materials in the inventory. When combined, the plant levels up and crafts an Ultra-Energy Sugar bar!`);
                    setIsExplaining(false);
                  }, 600);
                }}
              >
                <input 
                  type="text" 
                  value={customQuery}
                  onChange={(e) => setCustomQuery(e.target.value)}
                  placeholder="e.g. Explain like a Minecraft recipe..."
                  className="input text-xs md:text-sm flex-1"
                />
                <button type="submit" disabled={isExplaining} className="btn btn-primary text-xs shrink-0">
                  {isExplaining ? "Brewing..." : "Re-explain"}
                </button>
              </form>

              {aiCustomExplanation && (
                <div className="mt-4 p-4 rounded-md bg-emerald-50 border border-emerald-200 text-xs md:text-sm text-emerald-950 flex items-start justify-between">
                  <div>
                    <span className="font-bold block mb-1">Tailored Explanation:</span>
                    {aiCustomExplanation}
                  </div>
                  <button onClick={() => speakWord(aiCustomExplanation)} className="text-emerald-800 hover:text-emerald-950 ml-3">
                    <Volume2 size={16}/>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 3. VISUAL LEARNING ENGINE                                 */}
      {/* ========================================================= */}
      {activeTab === "visual" && (
        <div className="space-y-6">
          <div className="card p-6 md:p-8 bg-white border border-slate-200 rounded-md">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 mb-6 border-b border-slate-100">
              <div>
                <span className="pill pill-green text-xs font-bold mb-1">Dual-Coding Diagram</span>
                <h3 className="font-bold text-lg text-slate-900">Interactive Animated Process Map</h3>
                <p className="text-xs text-slate-500">Dyslexic minds process spatial animations 4x faster than walls of text.</p>
              </div>

              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setIsPlayingAnimation(!isPlayingAnimation)}
                  className="btn btn-secondary text-xs flex items-center gap-1.5"
                >
                  {isPlayingAnimation ? <Pause size={14}/> : <Play size={14}/>}
                  {isPlayingAnimation ? "Pause cycle" : "Auto-play"}
                </button>
              </div>
            </div>

            {/* Visual Canvas Diagram */}
            <div className="p-8 rounded-md bg-gradient-to-b from-sky-50 via-emerald-50/40 to-amber-50/30 border border-emerald-100 min-h-[380px] flex flex-col justify-between relative overflow-hidden">
              
              {/* Sun & Light Photons */}
              <div className="flex justify-between items-start">
                <div className={`p-4 rounded-md bg-amber-100 border border-amber-300 shadow-none transition-all duration-300 ${visualStep === 0 ? "ring-4 ring-amber-400 scale-105" : "opacity-80"}`}>
                  <div className="text-2xl mb-1">☀️</div>
                  <div className="font-bold text-xs text-amber-900">1. Sunlight Energy</div>
                  <div className="text-[10px] text-amber-700">Photons beam down</div>
                </div>

                <div className={`p-4 rounded-md bg-blue-100 border border-blue-300 shadow-none transition-all duration-300 ${visualStep === 1 ? "ring-4 ring-blue-400 scale-105" : "opacity-80"}`}>
                  <div className="text-2xl mb-1">💨</div>
                  <div className="font-bold text-xs text-blue-900">2. Carbon Dioxide</div>
                  <div className="text-[10px] text-blue-700">Enters leaf stomata</div>
                </div>
              </div>

              {/* Central Factory Leaf */}
              <div className="my-8 mx-auto max-w-md w-full">
                <div className={`p-6 rounded-md bg-[#234B3A] text-white text-center shadow-none transition-all duration-500 ${
                  visualStep === 2 ? "ring-4 ring-emerald-300 scale-105" : ""
                }`}>
                  <div className="inline-block p-3 rounded-md bg-white/10 text-3xl mb-2">🍃</div>
                  <h4 className="font-semibold text-base">Chloroplast Solar Engine</h4>
                  <p className="text-xs text-emerald-200 mt-1">
                    Light splits H₂O molecules and recombines with CO₂ to synthesize glucose.
                  </p>
                  
                  {/* Energy meter */}
                  <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-around text-xs">
                    <span className="flex items-center gap-1 font-bold text-amber-300">⚡ Light Absorbed</span>
                    <span className="flex items-center gap-1 font-bold text-sky-300">💧 Water Split</span>
                  </div>
                </div>
              </div>

              {/* Outputs: Oxygen and Sugar */}
              <div className="flex justify-between items-end">
                <div className={`p-4 rounded-md bg-blue-50 border border-blue-200 shadow-none transition-all duration-300 ${visualStep === 3 ? "ring-4 ring-blue-400 scale-105" : "opacity-80"}`}>
                  <div className="text-2xl mb-1">💧</div>
                  <div className="font-bold text-xs text-blue-900">3. Root Water (H₂O)</div>
                  <div className="text-[10px] text-blue-700">Siphoned from soil</div>
                </div>

                <div className={`p-4 rounded-md bg-emerald-100 border border-emerald-300 shadow-none transition-all duration-300 ${visualStep === 4 ? "ring-4 ring-emerald-400 scale-105" : "opacity-80"}`}>
                  <div className="text-2xl mb-1">🍎 💨</div>
                  <div className="font-bold text-xs text-emerald-950">4. Final Yield</div>
                  <div className="text-[10px] text-emerald-800">Pure Oxygen + Glucose</div>
                </div>
              </div>
            </div>

            {/* Interactive Step Navigator */}
            <div className="grid grid-cols-5 gap-2 mt-6">
              {[
                { title: "1. Sunlight", desc: "Energy intake" },
                { title: "2. CO₂ Inhale", desc: "Air intake" },
                { title: "3. Leaf Core", desc: "Transformation" },
                { title: "4. Water Flow", desc: "Soil suction" },
                { title: "5. Sugar/O₂", desc: "Energy created" }
              ].map((s, idx) => (
                <button
                  key={idx}
                  onClick={() => setVisualStep(idx)}
                  className={`p-3 rounded-md text-left border text-xs transition ${
                    visualStep === idx 
                      ? "border-[#234B3A] bg-emerald-50 text-[#234B3A] font-bold" 
                      : "border-slate-100 hover:bg-slate-50 text-slate-600"
                  }`}
                >
                  <div>{s.title}</div>
                  <div className="text-[10px] text-slate-400 font-normal">{s.desc}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 4. WRITING ASSISTANT SYSTEM                               */}
      {/* ========================================================= */}
      {activeTab === "writing" && (
        <div className="grid lg:grid-cols-[1fr_320px] gap-6 items-start">
          <div className="space-y-4">
            <div className="card p-6 md:p-8 bg-white border border-slate-200 rounded-md">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-slate-100">
                <div>
                  <h3 className="font-bold text-base text-slate-900">Phonetic Thought Pad</h3>
                  <p className="text-xs text-slate-500">
                    Write how words sound to you. The engine translates phonetic attempts into polished sentences without judgment.
                  </p>
                </div>

                <button
                  onClick={() => {
                    setVoiceRecording(!voiceRecording);
                    if (!voiceRecording) {
                      analyzeWriting("Plants do fotocinthesis becos they need energy from chlorofill.");
                    }
                  }}
                  className={`btn text-xs px-3 py-1.5 rounded-lg flex items-center gap-1.5 ${
                    voiceRecording ? "bg-red-600 text-white " : "btn-secondary"
                  }`}
                >
                  <Mic size={14}/> {voiceRecording ? "Listening to voice..." : "Voice to Text"}
                </button>
              </div>

              {/* Textarea */}
              <div className="relative">
                <textarea
                  value={writingInput}
                  onChange={(e) => analyzeWriting(e.target.value)}
                  placeholder="Type your notes freely (e.g. Try typing: 'Plants do fotocinthesis becos they need chlorofill')..."
                  className="w-full min-h-[160px] p-4 rounded-md border border-slate-200 text-sm md:text-base focus:border-[#234B3A] focus:ring-2 focus:ring-[#234B3A]/20 outline-none leading-relaxed"
                  style={{ fontFamily: "'Lexend', sans-serif" }}
                />
              </div>

              {/* Real-time Phonetic Assistance Cards */}
              {phoneticSuggestions.length > 0 && (
                <div className="mt-4 p-4 rounded-md bg-amber-50/70 border border-amber-200">
                  <div className="text-xs font-bold text-amber-900 mb-2 flex items-center gap-1.5">
                    <Sparkles size={14}/> Phonetic Spelling Helpers Detected:
                  </div>
                  <div className="space-y-2">
                    {phoneticSuggestions.map((item, idx) => (
                      <div key={idx} className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-md bg-white border border-amber-100 text-xs">
                        <div className="flex items-center gap-2">
                          <span className="line-through text-red-500 font-semibold">{item.mistake}</span>
                          <ArrowRight size={13} className="text-slate-400"/>
                          <span className="text-emerald-800 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                            {item.fix}
                          </span>
                          <span className="text-slate-500 text-[11px] hidden sm:inline">({item.reason})</span>
                        </div>
                        <button
                          onClick={() => {
                            const updated = writingInput.replace(new RegExp(item.mistake, "gi"), item.fix);
                            analyzeWriting(updated);
                          }}
                          className="px-2.5 py-1 rounded-md bg-[#234B3A] text-white font-semibold hover:bg-[#1B3C2E] text-[11px]"
                        >
                          Apply Fix
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Structure Builder (Claim - Evidence - Reasoning) */}
              <div className="mt-8 pt-6 border-t border-slate-100">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h4 className="font-bold text-sm text-slate-900">Paragraph Scaffold (Dyslexia Structure Assistant)</h4>
                    <p className="text-xs text-slate-500">Organize your thoughts into distinct mental buckets before writing.</p>
                  </div>
                  <button 
                    onClick={() => {
                      const combined = `${writingStructure.claim} ${writingStructure.evidence} ${writingStructure.conclusion}`;
                      analyzeWriting(combined);
                    }}
                    className="btn btn-secondary text-xs flex items-center gap-1"
                  >
                    <Wand2 size={13}/> Merge to Draft
                  </button>
                </div>

                <div className="space-y-3">
                  <div className="p-3.5 rounded-md bg-blue-50/60 border border-blue-200">
                    <div className="text-[11px] font-bold text-blue-900 uppercase">1. Core Point (What is your main idea?)</div>
                    <input 
                      type="text" 
                      value={writingStructure.claim}
                      onChange={(e) => setWritingStructure({ ...writingStructure, claim: e.target.value })}
                      className="w-full mt-1.5 p-2 text-xs bg-white border border-blue-200 rounded-lg outline-none text-slate-800"
                    />
                  </div>

                  <div className="p-3.5 rounded-md bg-emerald-50/60 border border-emerald-200">
                    <div className="text-[11px] font-bold text-emerald-900 uppercase">2. Evidence (How does it work?)</div>
                    <input 
                      type="text" 
                      value={writingStructure.evidence}
                      onChange={(e) => setWritingStructure({ ...writingStructure, evidence: e.target.value })}
                      className="w-full mt-1.5 p-2 text-xs bg-white border border-emerald-200 rounded-lg outline-none text-slate-800"
                    />
                  </div>

                  <div className="p-3.5 rounded-md bg-purple-50/60 border border-purple-200">
                    <div className="text-[11px] font-bold text-purple-900 uppercase">3. Takeaway (Why does it matter?)</div>
                    <input 
                      type="text" 
                      value={writingStructure.conclusion}
                      onChange={(e) => setWritingStructure({ ...writingStructure, conclusion: e.target.value })}
                      className="w-full mt-1.5 p-2 text-xs bg-white border border-purple-200 rounded-lg outline-none text-slate-800"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Word Bank & Audio Speller */}
          <div className="card p-5 bg-white border border-slate-200 space-y-4">
            <h4 className="font-bold text-sm text-slate-900 flex items-center gap-2">
              <BookOpen size={16} className="text-emerald-700"/> Topic Word Bank
            </h4>
            <p className="text-[11px] text-slate-500">Tap any tricky vocabulary word to insert it directly into your writing without spelling stress.</p>

            <div className="space-y-2">
              {[
                { term: "Photosynthesis", sound: "fo-to-SIN-the-sis" },
                { term: "Chloroplast", sound: "KLOR-o-plast" },
                { term: "Chlorophyll", sound: "KLOR-o-fill" },
                { term: "Carbon Dioxide", sound: "CAR-bon di-OX-ide" },
                { term: "Glucose Sugar", sound: "GLOO-kose" },
                { term: "Stomata Pores", sound: "stoh-MAH-tuh" }
              ].map((w, idx) => (
                <div key={idx} className="flex items-center justify-between p-2 rounded-md bg-slate-50 border border-slate-100 hover:border-slate-300 transition">
                  <div>
                    <div className="font-bold text-xs text-slate-900">{w.term}</div>
                    <div className="text-[10px] text-slate-400 font-mono">{w.sound}</div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => speakWord(w.term)}
                      className="p-1.5 text-slate-500 hover:text-emerald-700 rounded"
                      title="Pronounce"
                    >
                      <Volume2 size={13}/>
                    </button>
                    <button
                      onClick={() => {
                        analyzeWriting(writingInput ? `${writingInput} ${w.term}` : w.term);
                      }}
                      className="px-2 py-1 rounded bg-[#EAF1E9] text-[#234B3A] text-[11px] font-bold hover:bg-[#DCE8DC]"
                    >
                      + Insert
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 5. MEMORY ENGINE                                          */}
      {/* ========================================================= */}
      {activeTab === "memory" && (
        <div className="space-y-6">
          <div className="grid lg:grid-cols-[1fr_320px] gap-6 items-start">
            <div className="card p-6 md:p-8 bg-white border border-slate-200 rounded-md">
              <div className="flex items-center justify-between pb-4 mb-6 border-b border-slate-100">
                <div>
                  <span className="pill pill-yellow text-xs font-bold mb-1">Spaced Multi-Sensory Recall</span>
                  <h3 className="font-bold text-lg text-slate-900">Mnemonic Flashcard Engine</h3>
                  <p className="text-xs text-slate-500">Combines syllable chunks, sound cues, and mental imagery to anchor recall.</p>
                </div>
                <div className="text-xs font-bold text-slate-400">
                  Card {flashcardIdx + 1} of {flashcards.length}
                </div>
              </div>

              {/* 3D Flip Card */}
              <div 
                onClick={() => setFlipped(!flipped)}
                className="cursor-pointer min-h-[260px] p-8 rounded-md bg-gradient-to-br from-[#FDFBF7] to-[#F5EEDB] border-2 border-[#EADBB8] shadow-none flex flex-col justify-between items-center text-center transition-all hover:scale-[1.01]"
              >
                {!flipped ? (
                  <>
                    <span className="text-[11px] uppercase tracking-wider font-bold text-amber-800 bg-amber-100/60 px-3 py-1 rounded-full">
                      Front · Concept Prompt (Tap to flip)
                    </span>
                    <div className="my-auto">
                      <h3 className="text-3xl font-semibold text-slate-900 tracking-wide mb-2" style={{ fontFamily: "'Lexend', sans-serif" }}>
                        {flashcards[flashcardIdx].q}
                      </h3>
                      <div className="inline-block px-3 py-1 rounded-md bg-white/80 border border-amber-200 text-xs font-mono text-emerald-800 font-semibold mb-2">
                        {flashcards[flashcardIdx].syllables}
                      </div>
                      <p className="text-xs text-slate-500">{flashcards[flashcardIdx].hint}</p>
                    </div>
                    <span className="text-xs font-semibold text-amber-800 flex items-center gap-1">
                      <RefreshCw size={12}/> Click anywhere to reveal meaning & memory anchor
                    </span>
                  </>
                ) : (
                  <>
                    <span className="text-[11px] uppercase tracking-wider font-bold text-emerald-800 bg-emerald-100/60 px-3 py-1 rounded-full">
                      Back · Core Meaning & Mnemonic
                    </span>
                    <div className="my-auto space-y-3">
                      <p className="text-base text-slate-800 font-medium max-w-md mx-auto leading-relaxed">
                        {flashcards[flashcardIdx].a}
                      </p>
                      <div className="p-3 rounded-md bg-white/90 border border-emerald-200 text-xs font-bold text-emerald-900 inline-block shadow-none">
                        {flashcards[flashcardIdx].association}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          speakWord(flashcards[flashcardIdx].a);
                        }}
                        className="btn btn-secondary text-xs py-1 px-3"
                      >
                        <Volume2 size={13}/> Listen
                      </button>
                    </div>
                  </>
                )}
              </div>

              {/* Navigation buttons */}
              <div className="flex items-center justify-between mt-6 pt-4 border-t border-slate-100">
                <button
                  disabled={flashcardIdx === 0}
                  onClick={() => {
                    setFlashcardIdx(i => Math.max(0, i - 1));
                    setFlipped(false);
                  }}
                  className="btn btn-secondary text-xs"
                >
                  Previous Card
                </button>

                <div className="flex gap-2">
                  <button 
                    onClick={() => {
                      setFlashcardIdx(i => (i + 1) % flashcards.length);
                      setFlipped(false);
                      setQuizScore(s => s + 1);
                    }}
                    className="btn btn-primary text-xs flex items-center gap-1.5"
                  >
                    I Got It Right! <CheckCircle2 size={14}/>
                  </button>
                </div>
              </div>
            </div>

            {/* Sound-to-Meaning Matching Game */}
            <div className="card p-5 bg-white border border-slate-200 space-y-4">
              <div>
                <h4 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                  <Zap size={16} className="text-amber-500"/> Sound Match Mini-Game
                </h4>
                <p className="text-[11px] text-slate-500 mt-1">Match sound rhythm to definitions to form permanent auditory neural pathways.</p>
              </div>

              <div className="space-y-2">
                {[
                  { id: 1, term: "Klor-o-fill", target: "Absorbs solar red/blue light" },
                  { id: 2, term: "Stoh-MAH-tuh", target: "Leaf pores breathing in air" },
                  { id: 3, term: "GLOO-kose", target: "Energy fuel sugar" }
                ].map(item => {
                  const done = soundMatchCompleted.includes(item.id);
                  return (
                    <div 
                      key={item.id}
                      onClick={() => {
                        speakWord(item.term);
                        if (!done) setSoundMatchCompleted([...soundMatchCompleted, item.id]);
                      }}
                      className={`p-3 rounded-md border text-xs cursor-pointer transition flex items-center justify-between ${
                        done ? "bg-emerald-50 border-emerald-300 text-emerald-900" : "bg-slate-50 hover:bg-slate-100 border-slate-200"
                      }`}
                    >
                      <div>
                        <div className="font-mono font-bold">{item.term}</div>
                        <div className="text-[11px] text-slate-500">{item.target}</div>
                      </div>
                      <div>
                        {done ? <CheckCircle2 size={16} className="text-emerald-600"/> : <Volume2 size={15} className="text-slate-400"/>}
                      </div>
                    </div>
                  );
                })}
              </div>

              {soundMatchCompleted.length === 3 && (
                <div className="p-3 rounded-md bg-emerald-100 text-emerald-900 text-xs text-center font-bold">
                  🎉 Perfect Auditory Recall Mastery!
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
