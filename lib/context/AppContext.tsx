"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export type LearningMode = "adhd" | "dyslexia" | "low_vision";

export interface AccessibilitySettings {
  mode: LearningMode;
  fontSize: number; // 14 to 32
  fontWeight: "normal" | "medium" | "bold";
  lineSpacing: number; // 1.4 to 2.4
  letterSpacing: number; // 0 to 4px
  wordSpacing: number;
  paragraphSpacing: number; // 12 to 32px
  fontFamily: "Atkinson Hyperlegible" | "Lexend" | "OpenDyslexic" | "DM Sans" | "System";
  themePreset: "clean-light" | "high-contrast" | "warm-paper" | "dark-slate" | "off-white" | "pastel" | "soft-contrast" | "contrast-dark" | "yellow-black";
  reducedMotion: boolean;
  soundEffects: boolean;
  readingRuler: boolean;
  magnifierActive: boolean;
  magnifierZoom: number; // 1.5, 2, 3, 4, 6
  audioVoice: string;
  interests: string[];
  audioSpeed: number; // 0.75, 1, 1.25, 1.5
}

export interface DocumentTopic {
  id: string;
  chapterNumber: number;
  topicNumber: number;
  title: string;
  summary: string;
  keyConcepts: string[];
  estimatedMinutes: number;
  status: "locked" | "ready" | "in_progress" | "completed";
  sourcePageStart: number;
  sourcePageEnd: number;
  visualType?: "diagram" | "chart" | "photo" | "flowchart";
  visualTitle?: string;
  visualDescription?: string;
  interactiveActivity?: {
    type: "arrange_steps" | "match_pairs" | "spot_error" | "scenario_simulation" | "fill_blanks";
    question: string;
    items?: string[];
    correctOrder?: string[];
    pairs?: { left: string; right: string }[];
    options?: string[];
    correctOption?: string;
    explanation: string;
  };
}

export interface LearningDocument {
  id: string;
  title: string;
  fileName: string;
  fileType: "pdf" | "pptx" | "docx" | "txt" | "image";
  fileSize: number;
  pageCount: number;
  uploadedAt: string;
  processingProgress: number; // 0 - 100
  processingStatus: "uploading" | "extracting" | "organizing" | "indexing" | "ready" | "error";
  topics: DocumentTopic[];
  overview: string;
}

interface AppContextType {
  settings: AccessibilitySettings;
  updateSettings: (partial: Partial<AccessibilitySettings>) => void;
  setMode: (mode: LearningMode) => void;
  documents: LearningDocument[];
  currentDoc: LearningDocument;
  openDocument: (doc: LearningDocument) => void;
  activeTopic: DocumentTopic | null;
  setActiveTopic: (topic: DocumentTopic | null) => void;
  addDocument: (doc: LearningDocument) => void;
  updateDocumentProgress: (docId: string, topicId: string, status: DocumentTopic["status"]) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const DEFAULT_SETTINGS: AccessibilitySettings = {
  mode: "adhd",
  fontSize: 18,
  fontWeight: "normal",
  lineSpacing: 1.8,
  letterSpacing: 0.5,
  wordSpacing: 0,
  paragraphSpacing: 20,
  fontFamily: "Atkinson Hyperlegible",
  themePreset: "warm-paper",
  reducedMotion: false,
  soundEffects: false,
  readingRuler: false,
  magnifierActive: false,
  magnifierZoom: 2,
  audioVoice: "",
  interests: [],
  audioSpeed: 1.0,
};

// Realistic seed material grounded in high quality learning content
const SEED_DOCUMENTS: LearningDocument[] = [
  {
    id: "doc-photosynthesis-101",
    title: "Plant Physiology & Cellular Bioenergetics",
    fileName: "Plant_Physiology_Chapter_3.pdf",
    fileType: "pdf",
    fileSize: 4820190,
    pageCount: 38,
    uploadedAt: "Today",
    processingProgress: 100,
    processingStatus: "ready",
    overview: "Comprehensive study of autotrophic energy transformation, photonic absorption via chlorophyll pigment matrices, light-dependent reactions within thylakoid membranes, and the Calvin-Benson cycle fixing atmospheric CO2 into hexose sugars.",
    topics: [
      {
        id: "topic-1",
        chapterNumber: 1,
        topicNumber: 1,
        title: "Photons & Chlorophyll Excitation",
        summary: "How light photons hit chlorophyll molecules inside plant chloroplasts, kicking electrons to high energy states.",
        keyConcepts: ["Chloroplasts", "Chlorophyll a & b", "Photon absorption", "Excited electron states"],
        estimatedMinutes: 3,
        status: "completed",
        sourcePageStart: 4,
        sourcePageEnd: 6,
        visualType: "diagram",
        visualTitle: "Chloroplast Thylakoid Membrane Cross-Section",
        visualDescription: "Bilayer membrane showing Photosystem II and I complexes embedded with chlorophyll porphyrin rings absorbing blue (430nm) and red (660nm) wavelengths.",
        interactiveActivity: {
          type: "arrange_steps",
          question: "Arrange the sequence of photonic energy transfer:",
          items: [
            "Sunlight photon strikes leaf surface",
            "Chlorophyll antenna complex absorbs 680nm light",
            "P680 reaction center loses an energized electron",
            "Water molecule splits to replace lost electron"
          ],
          correctOrder: [
            "Sunlight photon strikes leaf surface",
            "Chlorophyll antenna complex absorbs 680nm light",
            "P680 reaction center loses an energized electron",
            "Water molecule splits to replace lost electron"
          ],
          explanation: "Photons excite antenna chlorophylls first, funneling resonance energy to reaction center P680 before water photolysis restores the electron balance."
        }
      },
      {
        id: "topic-2",
        chapterNumber: 1,
        topicNumber: 2,
        title: "Water Splitting & Stomata Gaseous Intake",
        summary: "Roots pump water upward via capillary xylem while microscopic leaf valves (stomata) breathe in carbon dioxide gas.",
        keyConcepts: ["Xylem capillary action", "Stomatal guard cells", "Transpiration pull", "CO2 diffusion gradient"],
        estimatedMinutes: 4,
        status: "in_progress",
        sourcePageStart: 7,
        sourcePageEnd: 11,
        visualType: "diagram",
        visualTitle: "Leaf Stoma Guard Cells Microscopic Anatomy",
        visualDescription: "Kidney-shaped guard cells swelling with potassium ions and water to bow open the stoma pore for CO2 intake.",
        interactiveActivity: {
          type: "spot_error",
          question: "Spot the scientific mistake among these statements:",
          options: [
            "Guard cells swell turgidly to open stomatal pores.",
            "Water is split during the light reaction, releasing O2 as a byproduct.",
            "Plants absorb carbon dioxide directly through root hairs in soil.",
            "Xylem vessels conduct water from roots to leaves via negative pressure."
          ],
          correctOption: "Plants absorb carbon dioxide directly through root hairs in soil.",
          explanation: "Carbon dioxide enters through stomata on green leaves, NOT roots. Roots absorb water and minerals from soil!"
        }
      },
      {
        id: "topic-3",
        chapterNumber: 1,
        topicNumber: 3,
        title: "Synthesizing Glucose in the Calvin Cycle",
        summary: "In the chloroplast stroma, enzyme RuBisCO captures CO2 to build 3-carbon sugars that combine into energy-dense glucose.",
        keyConcepts: ["RuBisCO enzyme", "Carbon fixation", "NADPH & ATP consumption", "Glucose biosynthesis"],
        estimatedMinutes: 5,
        status: "ready",
        sourcePageStart: 12,
        sourcePageEnd: 18,
        visualType: "flowchart",
        visualTitle: "Calvin-Benson Triose Phosphate Cycle",
        visualDescription: "Three phase cyclical enzyme pathway: 1. Carbon Fixation by RuBisCO, 2. Reduction by ATP/NADPH to G3P, 3. Regeneration of RuBP receptor.",
        interactiveActivity: {
          type: "scenario_simulation",
          question: "Scenario: A drought closes stomata at high noon. What happens to the Calvin cycle?",
          options: [
            "Glucose production skyrockets because oxygen is trapped.",
            "RuBisCO begins photorespiration due to low CO2 and high O2 levels.",
            "Chloroplasts immediately melt from excess trapped heat.",
            "ATP synthesis stops instantly within 1 millisecond."
          ],
          correctOption: "RuBisCO begins photorespiration due to low CO2 and high O2 levels.",
          explanation: "When stomata close to conserve water, CO2 drops and O2 accumulates, forcing RuBisCO to bind oxygen instead of carbon dioxide."
        }
      },
      {
        id: "topic-4",
        chapterNumber: 2,
        topicNumber: 1,
        title: "Atmospheric Oxygen Release & Global Biosphere",
        summary: "Every breath animals take is fueled by ancient and current photosynthetic oxygen output.",
        keyConcepts: ["Great Oxidation Event", "Atmospheric oxygen 21%", "Trophic energy pyramid", "Carbon sink balancing"],
        estimatedMinutes: 3,
        status: "ready",
        sourcePageStart: 19,
        sourcePageEnd: 24,
        visualType: "chart",
        visualTitle: "Global Atmospheric Oxygen & Carbon Flux Chart",
        visualDescription: "Bar graph comparing marine phytoplankton (50%) and terrestrial rainforests (30%) in global primary oxygen output.",
        interactiveActivity: {
          type: "match_pairs",
          question: "Match the biological element with its role:",
          pairs: [
            { left: "Chlorophyll", right: "Absorbs photonic wavelengths" },
            { left: "Water (H2O)", right: "Electron donor yielding oxygen" },
            { left: "RuBisCO", right: "Primary carbon-fixing enzyme" },
            { left: "Glucose", right: "Long-term cellular chemical energy" }
          ],
          explanation: "Each component serves a precise biochemical function in the global solar-to-chemical energy cascade."
        }
      }
    ]
  },
  {
    id: "doc-cs-arch-201",
    title: "Computer Architecture & Operating Systems",
    fileName: "Computer_Architecture_Lecture.pptx",
    fileType: "pptx",
    fileSize: 1245000,
    pageCount: 4,
    uploadedAt: "Today",
    processingProgress: 100,
    processingStatus: "ready",
    overview: "Hardware organization, Von Neumann unified memory models, four-stage instruction execution cycles (Fetch-Decode-Execute-Writeback), and tiered memory hierarchies.",
    topics: [
      {
        id: "arch-topic-1",
        chapterNumber: 1,
        topicNumber: 1,
        title: "The Von Neumann Architecture",
        summary: "The foundational architecture proposed in 1945 featuring a CPU with an ALU and Control Unit, communicating with unified memory holding both program instructions and variables.",
        keyConcepts: ["Von Neumann Model", "ALU", "Control Unit", "Unified Memory", "Bus System"],
        estimatedMinutes: 3,
        status: "ready",
        sourcePageStart: 1,
        sourcePageEnd: 2,
        visualType: "diagram",
        visualTitle: "Von Neumann System Block Diagram",
        visualDescription: "Diagram showing CPU interconnected via Address, Data, and Control buses to Main Memory (RAM) and I/O devices.",
        interactiveActivity: {
          type: "spot_error",
          question: "Spot the architectural error regarding Von Neumann systems:",
          options: [
            "Instructions and runtime variables share the same unified memory space.",
            "The Control Unit directs data movement across the system buses.",
            "Von Neumann architecture requires separate physical cables for every single byte of RAM.",
            "The Arithmetic Logic Unit (ALU) performs integer calculations and boolean tests."
          ],
          correctOption: "Von Neumann architecture requires separate physical cables for every single byte of RAM.",
          explanation: "Shared address and data buses allow memory communication without requiring separate physical cables for every memory cell."
        }
      },
      {
        id: "arch-topic-2",
        chapterNumber: 1,
        topicNumber: 2,
        title: "The Four-Stage Instruction Execution Cycle",
        summary: "How modern microprocessors process machine instructions: Fetching opcode from RAM, decoding control signals, executing on the ALU, and writing results back to registers.",
        keyConcepts: ["Fetch", "Decode", "Execute", "Writeback", "Program Counter (PC)"],
        estimatedMinutes: 4,
        status: "ready",
        sourcePageStart: 3,
        sourcePageEnd: 3,
        visualType: "flowchart",
        visualTitle: "Instruction Pipeline Flowchart",
        visualDescription: "Cyclical four-step loop cycling sequentially from PC fetch to ALU execution and register commit.",
        interactiveActivity: {
          type: "arrange_steps",
          question: "Arrange the instruction execution sequence in chronological order:",
          items: [
            "Fetch opcode from RAM address pointed to by Program Counter",
            "Decode instruction and route signals to execution units",
            "ALU computes arithmetic or logical operation",
            "Commit calculated value back into CPU register file"
          ],
          correctOrder: [
            "Fetch opcode from RAM address pointed to by Program Counter",
            "Decode instruction and route signals to execution units",
            "ALU computes arithmetic or logical operation",
            "Commit calculated value back into CPU register file"
          ],
          explanation: "The processor repeats FETCH, DECODE, EXECUTE, and WRITEBACK for every CPU instruction clock tick."
        }
      },
      {
        id: "arch-topic-3",
        chapterNumber: 2,
        topicNumber: 1,
        title: "Memory Hierarchy: Caches to NVMe Storage",
        summary: "Trade-offs between speed, cost, and capacity: L1/L2 SRAM caches (single cycle), main DDR DRAM (60ns latency), and high-capacity persistent NVMe SSDs.",
        keyConcepts: ["SRAM Caching", "DRAM Main Memory", "Latency", "Spatial/Temporal Locality"],
        estimatedMinutes: 4,
        status: "ready",
        sourcePageStart: 4,
        sourcePageEnd: 4,
        visualType: "chart",
        visualTitle: "Memory Hierarchy Speed vs Capacity Pyramid",
        visualDescription: "Pyramid diagram showing Registers at the pinnacle (sub-nanosecond), descending to Caches, RAM, and Secondary NVMe Storage.",
        interactiveActivity: {
          type: "scenario_simulation",
          question: "Why do processors use SRAM for L1/L2 caches instead of making the entire 32GB RAM out of SRAM?",
          options: [
            "SRAM is slower than DRAM.",
            "SRAM requires 6 transistors per bit, making it prohibitively expensive and power-hungry for massive capacity.",
            "SRAM loses its data whenever a read operation occurs.",
            "CPUs are physically incapable of connecting to more than 1MB of SRAM."
          ],
          correctOption: "SRAM requires 6 transistors per bit, making it prohibitively expensive and power-hungry for massive capacity.",
          explanation: "SRAM is extremely fast (6T per bit) but takes significant silicon die area, making a tiered hierarchy with DRAM the optimal engineering balance."
        }
      }
    ]
  }
];

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [documents, setDocuments] = useState(SEED_DOCUMENTS);
  const [storageReady, setStorageReady] = useState(false);

  const [currentDocId, setCurrentDocId] = useState<string>("doc-photosynthesis-101");
  const [activeTopicId, setActiveTopicId] = useState<string | null>(SEED_DOCUMENTS[0].topics[1].id);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("clearpage_a11y_settings") ?? "null");
      if (saved && typeof saved === "object") {
        const mode = ["adhd", "dyslexia", "low_vision"].includes(saved.mode) ? saved.mode : DEFAULT_SETTINGS.mode;
        const interests = Array.isArray(saved.interests) ? saved.interests.filter((value: unknown) => typeof value === "string").slice(0, 5) : [];
        setSettings({ ...DEFAULT_SETTINGS, ...saved, mode, interests });
      }
    } catch {
      // Storage may be unavailable or contain data from an older version.
    }

    try {
      const saved = JSON.parse(localStorage.getItem("clearpage_documents") ?? "null");
      if (Array.isArray(saved) && saved.every((doc) => doc && Array.isArray(doc.topics))) {
        setDocuments(saved);
      }
    } catch {
      // Use the built-in documents when saved data cannot be read.
    }
    try {
      const place = JSON.parse(localStorage.getItem("clearpage_study_place") ?? "null");
      if (typeof place?.docId === "string") {
        setCurrentDocId(place.docId);
        setActiveTopicId(typeof place.topicId === "string" ? place.topicId : null);
      }
    } catch {
      // Start from the default lesson when saved navigation is unavailable.
    }
    setStorageReady(true);
  }, []);

  useEffect(() => {
    if (!storageReady) return;
    try {
      localStorage.setItem("clearpage_a11y_settings", JSON.stringify(settings));
    } catch {
      // Keep the current session usable when browser storage is unavailable.
    }
  }, [settings, storageReady]);

  useEffect(() => {
    if (!storageReady) return;
    try {
      localStorage.setItem("clearpage_documents", JSON.stringify(documents));
    } catch {
      // Keep the current documents available in memory.
    }
  }, [documents, storageReady]);

  const updateSettings = (partial: Partial<AccessibilitySettings>) => {
    setSettings((prev) => ({ ...prev, ...partial }));
  };

  const setMode = (mode: LearningMode) => {
    updateSettings({ mode });
    showToast(`Switched to ${mode === "adhd" ? "ADHD Mode" : mode === "dyslexia" ? "Dyslexia Mode" : "Low Vision Mode"}`);
  };

  const currentDoc = documents.find((d) => d.id === currentDocId) || documents[0] || SEED_DOCUMENTS[0];

  const activeTopic = currentDoc.topics.find((topic) => topic.id === activeTopicId) ??
    currentDoc.topics.find((topic) => topic.status !== "completed") ?? currentDoc.topics[0] ?? null;

  useEffect(() => {
    if (!storageReady) return;
    try {
      localStorage.setItem("clearpage_study_place", JSON.stringify({ docId: currentDoc.id, topicId: activeTopic?.id }));
    } catch {
      // Navigation remains available in memory.
    }
  }, [storageReady, currentDoc.id, activeTopic?.id]);

  const setActiveTopic = (topic: DocumentTopic | null) => setActiveTopicId(topic?.id ?? null);

  const openDocument = (doc: LearningDocument) => {
    if (doc.id === currentDoc.id) return;
    setCurrentDocId(doc.id);
    setActiveTopic(doc.topics.find((topic) => topic.status !== "completed") ?? doc.topics[0] ?? null);
  };

  const addDocument = (doc: LearningDocument) => {
    setDocuments((prev) => prev.some((entry) => entry.id === doc.id) ? prev : [doc, ...prev]);
    openDocument(doc);
  };

  const updateDocumentProgress = (docId: string, topicId: string, status: DocumentTopic["status"]) => {
    setDocuments((prev) =>
      prev.map((doc) => {
        if (doc.id !== docId) return doc;
        return {
          ...doc,
          topics: doc.topics.map((t) => (t.id === topicId ? { ...t, status } : t)),
        };
      })
    );
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  return (
    <AppContext.Provider
      value={{
        settings,
        updateSettings,
        setMode,
        documents,
        currentDoc,
        openDocument,
        activeTopic,
        setActiveTopic,
        addDocument,
        updateDocumentProgress,
        toastMessage,
        showToast,
      }}
    >
      <div
        className="clearpage-theme"
        data-theme={settings.themePreset}
        data-reduced-motion={settings.reducedMotion || undefined}
        style={{
          fontFamily: settings.fontFamily === "System" ? "system-ui, sans-serif" : `"${settings.fontFamily}", system-ui, sans-serif`,
          "--lesson-text-size": `${settings.fontSize / 16}rem`,
          "--lesson-line-height": settings.lineSpacing,
          "--lesson-letter-spacing": `${settings.letterSpacing / 16}rem`,
          "--lesson-word-spacing": `${settings.wordSpacing / 16}rem`,
          "--lesson-paragraph-spacing": `${settings.paragraphSpacing / 16}rem`,
        } as React.CSSProperties}
      >
        {children}
        {toastMessage && (
          <div
            role="status"
            aria-live="polite"
            className="toast"
          >
            {toastMessage}
          </div>
        )}
      </div>
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
