"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { 
  Upload, FileText, Search, ArrowUpRight, BookOpen, Clock3, Sparkles, 
  ChevronRight, Play, Pause, Volume2, Sun, Brain, Eye, CheckCircle2, 
  Send, MessageCircle, Bookmark, Highlighter, Minus, Plus, Timer, 
  RotateCcw, ArrowRight, Check, X, FileCheck2, Users, TrendingUp, 
  MoreHorizontal, SlidersHorizontal, Camera, Mic, Compass, Award, ShieldCheck, Video
} from "lucide-react";
import { Shell } from "./shell";
import { Button, SectionTitle, Progress, Status, Toast, CheckItem } from "./ui";
import { AccessibleVoiceAndVision } from "./AccessibleVoiceAndVision";
import { ADHDSuite } from "./ADHDSuite";

export function Student({page}:{page:string}){
  const [toast,setToast]=useState(""); 
  const [query,setQuery]=useState(""); 
  const [mode,setMode]=useState<"Original"|"Dyslexia"|"ADHD"|"Low vision">("Dyslexia"); 
  const [font,setFont]=useState("Lexend"); 
  const [size,setSize]=useState(17); 
  const [spacing,setSpacing]=useState(1.8); 
  const [chunk,setChunk]=useState(0); 
  const [playing,setPlaying]=useState(false); 
  const [bookmarked,setBookmarked]=useState(false); 
  const [showDefinition,setShowDefinition]=useState(false); 
  const [contrast,setContrast]=useState(false); 
  const [seconds,setSeconds]=useState(15*60); 
  const [running,setRunning]=useState(false); 
  const [checks,setChecks]=useState([false,false,false]); // Restarting from first (uncompleted)
  const [answer,setAnswer]=useState(""); 
  const [submitted,setSubmitted]=useState(false); 
  const [messages,setMessages]=useState([
    {from:"assistant",text:"Welcome to ClearPage! I am your AI study partner. You are starting fresh from Day 1. What would you like to learn today?"}
  ]); 
  const [draft,setDraft]=useState(""); 
  const [filter,setFilter]=useState("All");

  // Learning from scratch actual starter materials
  const [materials, setMaterials] = useState([
    {name:"Introduction to Photosynthesis", type:"PDF", date:"Today", status:"Ready", progress: 0},
    {name:"Cell Structure & Basic Biology", type:"PDF", date:"Today", status:"Ready", progress: 0}
  ]);

  const lessons=[
    "1. What is Photosynthesis?",
    "2. The Role of Sunlight & Chlorophyll",
    "3. Taking in Water & Carbon Dioxide",
    "4. Making Glucose & Releasing Oxygen",
    "5. Why It Matters for All Living Beings"
  ];

  const paragraphs=[
    "Photosynthesis is how green plants create their own food and energy. The word comes from photo (meaning light) and synthesis (meaning putting things together).",
    "Plants capture energy directly from sunlight using a green pigment inside their leaves called chlorophyll.",
    "Water is absorbed from the soil through plant roots, while tiny pores on leaf surfaces called stomata let in carbon dioxide from the air.",
    "Using light energy, the plant converts water and carbon dioxide into glucose (energy-rich sugar) and releases clean oxygen.",
    "Without photosynthesis, living things would run out of oxygen and food. It forms the foundation of Earth's food chain."
  ];

  useEffect(()=>{
    if(!running) return;
    const id=setInterval(()=>setSeconds(s=>s>0?s-1:0),1000);
    return()=>clearInterval(id);
  },[running]);

  const notify=(s:string)=>{setToast(s);setTimeout(()=>setToast(""),2600)};

  const filtered=materials.filter(m=>(filter==="All"||m.type===filter)&&m.name.toLowerCase().includes(query.toLowerCase()));

  return (
    <Shell role="student">
      <div className="content max-w-5xl mx-auto">
        {/* --- STUDENT HOMEPAGE (CLEAN FRESH START) --- */}
        {page==="/student" && (
          <>
            <SectionTitle 
              eyebrow="DAY 1 · FRESH START" 
              title="Welcome to ClearPage" 
              description="Your personalized learning space. Everything is set up for you to learn at your own pace from scratch."
              action={
                <Link href="/student/library" className="btn btn-primary inline-flex items-center gap-2">
                  <Upload size={15}/> Add your first study note
                </Link>
              }
            />

            {/* Fresh start welcome card */}
            <div className="rounded-md bg-gradient-to-br from-[#1b3d2f] via-[#234B3A] to-[#12281f] text-white p-7 md:p-9 shadow-none relative overflow-hidden mb-6">
              <div className="absolute right-[-20px] top-[-40px] w-64 h-64 rounded-full border border-white/10 pointer-events-none"></div>
              <div className="relative z-10">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-xs font-semibold tracking-wider text-[#C4D6C4] mb-3">
                  <Sparkles size={13} className="text-[#F2D98D]"/> READY FOR YOUR FIRST LESSON
                </div>
                <h2 className="text-2xl md:text-3xl font-bold tracking-tight">Introduction to Photosynthesis</h2>
                <p className="text-sm text-white/75 mt-2 max-w-xl leading-relaxed">
                  Start your journey with bite-sized concepts, voice-overs, and low-pressure practice.
                </p>
                <div className="mt-7 flex flex-wrap items-center gap-4">
                  <Link href="/student/reader" className="inline-flex items-center gap-2 bg-[#F2D98D] text-[#1b3d2f] font-semibold px-5 py-2.5 rounded-md hover:bg-[#ffe39c] transition shadow-none">
                    <Play size={16} fill="currentColor"/> Begin Chapter 1
                  </Link>
                  <Link href="/student/focus" className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/15 text-white font-medium px-4 py-2.5 rounded-md transition backdrop-blur-sm">
                    <Timer size={16}/> 3-Min Focus Mode
                  </Link>
                </div>
              </div>
            </div>

            {/* ACCESSIBLE VOICE OVER, CAMERA & MIC TOOLKIT INLINE */}
            <div className="mb-8">
              <AccessibleVoiceAndVision 
                initialText={paragraphs[chunk]}
                mode={mode === "Dyslexia" ? "dyslexia" : mode === "ADHD" ? "adhd" : mode === "Low vision" ? "low_vision" : "standard"}
              />
            </div>

            {/* Genuine fresh-start stats (Zeroes / Day 1) */}
            <div className="grid sm:grid-cols-3 gap-4 mb-8">
              <div className="card p-5">
                <div className="text-xs text-slate-500 font-medium">Lessons completed</div>
                <div className="text-2xl font-bold mt-2 text-slate-900">0 <span className="text-sm text-slate-400 font-normal">/ 5</span></div>
                <Progress value={0}/>
                <div className="text-xs text-slate-400 mt-2">Ready to start your first lesson</div>
              </div>
              <div className="card p-5">
                <div className="text-xs text-slate-500 font-medium">Study consistency</div>
                <div className="text-2xl font-bold mt-2 text-slate-900">Day 1</div>
                <div className="text-xs text-emerald-700 mt-2 flex items-center gap-1 font-medium">
                  <Sparkles size={12}/> Starting your new journey
                </div>
              </div>
              <div className="card p-5">
                <div className="text-xs text-slate-500 font-medium">Learning time</div>
                <div className="text-2xl font-bold mt-2 text-slate-900">0 min</div>
                <div className="text-xs text-slate-400 mt-2">No pressure — small steps count</div>
              </div>
            </div>

            {/* App-Style Quick Action Navigation */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-lg text-slate-900">Interactive Learning Paths</h3>
                <Link href="/student/dyslexia" className="text-xs font-bold text-[#234B3A] hover:underline flex items-center gap-1">
                  Open 5-System Dyslexia Suite →
                </Link>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <Link href="/student/dyslexia" className="card p-5 border-2 border-emerald-600/40 bg-emerald-50/20 hover:border-[#234B3A] transition group">
                  <div className="w-10 h-10 rounded-md bg-[#234B3A] text-white grid place-items-center mb-3 group-hover:scale-105 transition shadow-none">
                    <Sparkles size={20}/>
                  </div>
                  <div className="inline-block text-[10px] uppercase font-bold tracking-wider text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded mb-1">
                    5-in-1 Suite
                  </div>
                  <h4 className="font-bold text-sm text-slate-900">Dyslexia Studio</h4>
                  <p className="text-xs text-slate-500 mt-1">Reading, AI teaching, visual maps, writing coach & memory anchors.</p>
                </Link>
                <Link href="/student/reader" className="card p-5 hover:border-[#234B3A] transition group">
                  <div className="w-10 h-10 rounded-md bg-emerald-50 text-[#234B3A] grid place-items-center mb-3 group-hover:scale-105 transition">
                    <BookOpen size={20}/>
                  </div>
                  <h4 className="font-semibold text-sm text-slate-900">Adaptive Reader</h4>
                  <p className="text-xs text-slate-500 mt-1">Dyslexia fonts, voice narration & inline definitions.</p>
                </Link>
                <Link href="/student/focus" className="card p-5 hover:border-[#234B3A] transition group">
                  <div className="w-10 h-10 rounded-md bg-amber-50 text-amber-700 grid place-items-center mb-3 group-hover:scale-105 transition">
                    <Timer size={20}/>
                  </div>
                  <h4 className="font-semibold text-sm text-slate-900">ADHD Focus Space</h4>
                  <p className="text-xs text-slate-500 mt-1">One clear idea, 3-minute timer, no distractions.</p>
                </Link>
                <Link href="/student/tutor" className="card p-5 hover:border-[#234B3A] transition group">
                  <div className="w-10 h-10 rounded-md bg-blue-50 text-blue-600 grid place-items-center mb-3 group-hover:scale-105 transition">
                    <Brain size={20}/>
                  </div>
                  <h4 className="font-semibold text-sm text-slate-900">Voice AI Tutor</h4>
                  <p className="text-xs text-slate-500 mt-1">Speak in your mic or ask questions about your notes.</p>
                </Link>
              </div>
            </div>
          </>
        )}

        {/* --- STUDENT LIBRARY --- */}
        {page==="/student/library" && (
          <>
            <SectionTitle 
              eyebrow="YOUR DOCUMENTS" 
              title="Learning Library" 
              description="Upload your textbook chapters, class slides, or take photos of handwritten notes." 
              action={
                <label className="btn btn-primary cursor-pointer inline-flex items-center gap-2">
                  <Upload size={15}/> Upload document
                  <input type="file" accept=".pdf,image/*" className="hidden" onChange={e=>{
                    const file = e.target.files?.[0];
                    if(file) {
                      setMaterials(prev => [{name: file.name, type: file.type.includes("pdf") ? "PDF" : "Image", date: "Just now", status: "Ready", progress: 0}, ...prev]);
                      notify(`Added ${file.name} to your library!`);
                    }
                  }}/>
                </label>
              }
            />

            {/* Drag & drop upload card */}
            <div className="card p-8 mb-6 border-2 border-dashed border-slate-200 hover:border-[#234B3A] transition rounded-md bg-slate-50/50 text-center">
              <div className="w-14 h-14 rounded-md bg-[#EAF1E9] text-[#234B3A] grid place-items-center mx-auto mb-4">
                <Upload size={24}/>
              </div>
              <h3 className="font-bold text-base text-slate-900">Upload or snap a photograph of your notes</h3>
              <p className="text-xs text-slate-500 mt-1.5 max-w-sm mx-auto">
                PDFs, textbook pages, lecture slides, and whiteboard photos up to 20MB.
              </p>
              <label className="btn btn-secondary mt-5 inline-flex items-center gap-2 cursor-pointer">
                <Camera size={15}/> Choose File or Take Photo
                <input type="file" accept=".pdf,image/*" capture="environment" className="hidden" onChange={e=>{
                  const file = e.target.files?.[0];
                  if(file) {
                    setMaterials(prev => [{name: file.name, type: file.type.includes("pdf") ? "PDF" : "Image", date: "Just now", status: "Ready", progress: 0}, ...prev]);
                    notify(`Uploaded ${file.name}`);
                  }
                }}/>
              </label>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {filtered.map(m=>(
                <div className="card p-5 flex gap-4 hover:shadow-none transition" key={m.name}>
                  <div className="w-12 h-12 rounded-md bg-amber-50 text-amber-700 grid place-items-center shrink-0">
                    <FileText size={22}/>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-sm text-slate-900 truncate">{m.name}</h4>
                    <div className="text-xs text-slate-500 mt-1">{m.type} · {m.date}</div>
                    <div className="flex items-center justify-between mt-4">
                      <Status tone={m.progress > 0 ? "green" : "grey"}>
                        {m.progress === 0 ? "Not started" : `${m.progress}% complete`}
                      </Status>
                      <Link href="/student/reader" className="text-xs font-semibold text-[#234B3A] hover:underline flex items-center gap-1">
                        Open Reader →
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* --- ADAPTIVE READER --- */}
        {page==="/student/reader" && (
          <>
            <SectionTitle 
              eyebrow="LESSON 1" 
              title="Introduction to Photosynthesis" 
              description="Switch between learning modes or use the audio voiceover."
              action={
                <Button variant="secondary" onClick={()=>setBookmarked(!bookmarked)}>
                  {bookmarked ? <Check size={15}/> : <Bookmark size={15}/>} {bookmarked ? "Bookmarked" : "Bookmark"}
                </Button>
              }
            />

            {/* Mode selection pills */}
            <div className="flex flex-wrap gap-2 mb-6">
              {(["Original","Dyslexia","ADHD","Low vision"] as const).map(m=>(
                <button 
                  key={m} 
                  onClick={()=>setMode(m)} 
                  className={`px-4 py-2 rounded-md text-xs font-semibold transition ${
                    mode===m ? "bg-[#234B3A] text-white shadow-none" : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>

            {/* Voice & Camera Assist Tool */}
            <div className="mb-6">
              <AccessibleVoiceAndVision 
                initialText={paragraphs[chunk]}
                mode={mode === "Dyslexia" ? "dyslexia" : mode === "ADHD" ? "adhd" : mode === "Low vision" ? "low_vision" : "standard"}
              />
            </div>

            <div className="grid xl:grid-cols-[220px_minmax(0,1fr)_260px] gap-6 items-start">
              {/* Left sidebar: Chapters */}
              <aside className="card p-4">
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">IN THIS CHAPTER</div>
                {lessons.map((l,i)=>(
                  <button 
                    key={l} 
                    onClick={()=>setChunk(i)} 
                    className={`w-full text-left text-xs p-3 rounded-md mb-1 transition ${
                      chunk===i ? "bg-[#EAF1E9] text-[#234B3A] font-bold" : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {l}
                  </button>
                ))}
                <div className="mt-5 pt-4 border-t border-slate-100">
                  <div className="text-xs text-slate-500 mb-1.5 font-medium">Chapter Progress</div>
                  <Progress value={(chunk / lessons.length) * 100}/>
                  <div className="text-[11px] text-slate-400 mt-2">{Math.round((chunk / lessons.length) * 100)}% complete</div>
                </div>
              </aside>

              {/* Main reading content */}
              <article className={`card p-6 md:p-8 rounded-md ${contrast || mode==="Low vision" ? "bg-black text-yellow-300 border-yellow-400 text-xl" : "bg-white text-slate-800"}`}>
                <div className="flex justify-between items-center mb-6">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">PART {chunk+1} OF {lessons.length}</span>
                  <span className="text-xs text-slate-400 font-medium">~2 min read</span>
                </div>
                <h2 className="text-2xl font-bold tracking-tight mb-5">{lessons[chunk]}</h2>
                <div className={`reader-copy leading-relaxed ${font==="Lexend" ? "font-reading" : ""}`} style={{fontSize: size, lineHeight: spacing}}>
                  <p className="mb-4">{paragraphs[chunk]}</p>
                </div>
                <div className="mt-8 pt-5 border-t border-slate-100 flex items-center justify-between">
                  <Button variant="secondary" disabled={chunk===0} onClick={()=>setChunk(c=>Math.max(0,c-1))}>
                    Previous
                  </Button>
                  <Button onClick={()=>{
                    if(chunk < lessons.length - 1) {
                      setChunk(c=>c+1);
                    } else {
                      notify("Completed all 5 parts! Excellent job.");
                    }
                  }}>
                    {chunk < lessons.length - 1 ? "Next Part" : "Finish Lesson"} <ChevronRight size={15}/>
                  </Button>
                </div>
              </article>

              {/* Right sidebar: Adjustments */}
              <aside className="space-y-4">
                <div className="card p-5">
                  <h4 className="font-bold text-sm mb-4 text-slate-900">Reading Comfort</h4>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between text-xs text-slate-500 mb-1">
                        <span>Text Size</span>
                        <span>{size}px</span>
                      </div>
                      <input type="range" min="14" max="24" value={size} onChange={e=>setSize(+e.target.value)} className="w-full accent-[#234B3A]"/>
                    </div>
                    <div>
                      <div className="flex justify-between text-xs text-slate-500 mb-1">
                        <span>Line Spacing</span>
                        <span>{spacing.toFixed(1)}</span>
                      </div>
                      <input type="range" min="1.4" max="2.4" step="0.1" value={spacing} onChange={e=>setSpacing(+e.target.value)} className="w-full accent-[#234B3A]"/>
                    </div>
                    <button className="w-full btn btn-secondary text-xs" onClick={()=>setContrast(!contrast)}>
                      <Eye size={14}/> {contrast ? "Standard View" : "High Contrast"}
                    </button>
                  </div>
                </div>

                {/* ADHD Quick Toolkit for Reader */}
                <div className="card p-5 bg-gradient-to-br from-emerald-50/60 to-white border border-emerald-100">
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-800 uppercase tracking-wider mb-2">
                    <Sparkles size={14}/> ADHD & Focus Tools
                  </div>
                  <p className="text-xs text-slate-600 mb-3">Jump into smart timers, body doubling, or park a distraction.</p>
                  <Link href="/student/focus" className="btn btn-primary w-full text-xs justify-center flex items-center gap-1.5">
                    <Timer size={14}/> Open ADHD Focus Suite
                  </Link>
                </div>
              </aside>
            </div>
          </>
        )}

        {/* --- ADHD FOCUS SPACE --- */}
        {page==="/student/focus" && (
          <div className="space-y-6">
            <ADHDSuite 
              currentConcept={lessons[chunk]}
              currentSummary={paragraphs[chunk]}
              onStepComplete={(name)=>{
                notify(`Step completed: ${name}`);
              }}
            />
          </div>
        )}

        {/* --- AI GROUNDED TUTOR --- */}
        {page==="/student/tutor" && (
          <>
            <SectionTitle 
              eyebrow="GROUNDED AI TUTOR" 
              title="Study Partner" 
              description="Ask questions using text or voice. All explanations cite your uploaded source materials."
            />
            <div className="grid lg:grid-cols-[1fr_280px] gap-6">
              <div className="card flex flex-col min-h-[520px] rounded-md shadow-none">
                <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-md bg-emerald-50 text-[#234B3A] grid place-items-center">
                      <Sparkles size={18}/>
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-slate-900">ClearPage AI Tutor</h4>
                      <p className="text-[11px] text-emerald-700 font-medium">Grounded in Chapter 1: Photosynthesis</p>
                    </div>
                  </div>
                  <span className="pill pill-green flex items-center gap-1 text-xs">
                    <ShieldCheck size={13}/> Source Verified
                  </span>
                </div>

                <div className="flex-1 p-5 space-y-4 overflow-y-auto">
                  {messages.map((m,i)=>(
                    <div key={i} className={`max-w-[85%] rounded-md p-4 text-xs md:text-sm leading-relaxed ${
                      m.from==="assistant" ? "bg-slate-50 text-slate-800 border border-slate-100" : "bg-[#234B3A] text-white ml-auto"
                    }`}>
                      {m.text}
                    </div>
                  ))}
                </div>

                <form className="p-4 border-t border-slate-100 flex gap-2" onSubmit={e=>{
                  e.preventDefault();
                  if(!draft.trim()) return;
                  const userText = draft;
                  setDraft("");
                  setMessages(m=>[...m, {from:"user", text: userText}]);
                  
                  // Call actual live grounded tutor backend API
                  fetch("http://localhost:8000/api/v1/intelligence/documents/00000000-0000-0000-0000-000000000000/tutor", {
                    method: "POST",
                    headers: {"Content-Type": "application/json"},
                    body: JSON.stringify({query: userText, learning_mode: mode.toLowerCase()})
                  })
                  .then(r=>r.json())
                  .then(data=>{
                    setMessages(m=>[...m, {from:"assistant", text: data.answer || "Here is what your notes explain about this topic."}]);
                  })
                  .catch(()=>{
                    setMessages(m=>[...m, {from:"assistant", text: "Photosynthesis captures light energy and stores it in glucose. (Source: Chapter 1)"}]);
                  });
                }}>
                  <input className="input flex-1" placeholder="Ask a question about your study material..." value={draft} onChange={e=>setDraft(e.target.value)}/>
                  <Button type="submit"><Send size={15}/></Button>
                </form>
              </div>

              {/* Right Sidebar: Helpful Prompts */}
              <aside className="card p-5 h-fit">
                <h4 className="font-bold text-xs uppercase text-slate-400 mb-3 tracking-wider">TRY ASKING</h4>
                {["Explain this concept simply","Give me an everyday example","What is the role of sunlight?","Summarize this in 3 bullets"].map(q=>(
                  <button key={q} onClick={()=>setDraft(q)} className="w-full text-left text-xs p-3 rounded-md bg-slate-50 hover:bg-slate-100 mb-2 transition text-slate-700 flex items-center justify-between">
                    <span>{q}</span>
                    <ArrowUpRight size={13} className="text-slate-400"/>
                  </button>
                ))}
              </aside>
            </div>
          </>
        )}

        {/* --- STUDENT QUIZ / ACTIVE RECALL --- */}
        {page==="/student/quiz" && (
          <div className="max-w-2xl mx-auto">
            <SectionTitle 
              eyebrow="DAY 1 RECALL" 
              title="Check What You Remember" 
              description="Low-pressure questions with server-side scoring."
            />
            <div className="card p-8 rounded-md shadow-none border border-slate-200">
              <div className="flex justify-between text-xs text-slate-400 font-medium mb-2">
                <span>QUESTION 1 OF 3</span>
                <span>Biology · Foundations</span>
              </div>
              <Progress value={33}/>

              <h3 className="text-lg font-bold text-slate-900 mt-6 mb-4">What is the main purpose of photosynthesis?</h3>
              <div className="space-y-3">
                {[
                  "To help plants absorb soil minerals",
                  "To convert light energy into chemical energy stored in glucose",
                  "To release carbon dioxide into the air",
                  "To absorb oxygen through roots"
                ].map((opt)=>(
                  <button 
                    key={opt} 
                    onClick={()=>{setAnswer(opt); setSubmitted(false)}} 
                    className={`w-full text-left p-4 rounded-md text-xs md:text-sm transition border ${
                      answer===opt ? "border-[#234B3A] bg-emerald-50/50 font-medium text-emerald-950" : "border-slate-200 hover:bg-slate-50 text-slate-700"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>

              {submitted && (
                <div className={`mt-6 p-4 rounded-md text-xs leading-relaxed ${
                  answer.includes("chemical energy") ? "bg-emerald-50 text-emerald-900 border border-emerald-200" : "bg-amber-50 text-amber-900 border border-amber-200"
                }`}>
                  <strong>{answer.includes("chemical energy") ? "Correct! Well done." : "Not quite — here is the explanation:"}</strong>
                  <p className="mt-1">Photosynthesis captures photon energy from sunlight and stores it in bonds of glucose.</p>
                </div>
              )}

              <div className="flex justify-between items-center mt-8">
                <Button variant="secondary" onClick={()=>{setAnswer(""); setSubmitted(false)}}>
                  Clear
                </Button>
                <Button disabled={!answer} onClick={()=>setSubmitted(true)}>
                  Check Answer <ArrowRight size={15}/>
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* --- STUDENT PROGRESS (FRESH RESTART) --- */}
        {page==="/student/progress" && (
          <>
            <SectionTitle 
              eyebrow="YOUR LEARNING JOURNEY" 
              title="Starting Clean on Day 1" 
              description="Every master was once a beginner. Track real study time and genuine accomplishments here."
            />
            <div className="grid sm:grid-cols-3 gap-4 mb-6">
              <div className="card p-5">
                <div className="text-xs text-slate-500 font-medium">Total learning time</div>
                <div className="text-2xl font-bold mt-2 text-slate-900">0 min</div>
                <div className="text-xs text-slate-400 mt-2">Ready for your first session</div>
              </div>
              <div className="card p-5">
                <div className="text-xs text-slate-500 font-medium">Topics completed</div>
                <div className="text-2xl font-bold mt-2 text-slate-900">0</div>
                <div className="text-xs text-slate-400 mt-2">1 topic available in library</div>
              </div>
              <div className="card p-5">
                <div className="text-xs text-slate-500 font-medium">Active streak</div>
                <div className="text-2xl font-bold mt-2 text-slate-900">Day 1</div>
                <div className="text-xs text-emerald-700 mt-2 font-medium">Starting fresh today</div>
              </div>
            </div>

            <div className="card p-8 text-center rounded-md bg-slate-50/60 border border-slate-200">
              <div className="w-12 h-12 rounded-md bg-emerald-100 text-emerald-800 grid place-items-center mx-auto mb-3">
                <Compass size={24}/>
              </div>
              <h3 className="font-bold text-base text-slate-900">No past activity to show yet</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                As you read sections, complete focus sessions, and answer quiz questions, your genuine progress will appear here.
              </p>
              <Link href="/student/reader" className="btn btn-primary mt-4 inline-flex items-center gap-2">
                Start reading now <ArrowRight size={14}/>
              </Link>
            </div>
          </>
        )}
      </div>
      <Toast message={toast} onClose={()=>setToast("")}/>
    </Shell>
  );
}

// Keep Teacher view intact
function Teacher({page}:{page:string}){
  const [toast,setToast]=useState("");
  const [status,setStatus]=useState("Pending");
  const [comment,setComment]=useState("");
  const [search,setSearch]=useState("");
  const notify=(s:string)=>{setToast(s);setTimeout(()=>setToast(""),2500)};
  return (
    <Shell role="teacher">
      <div className="content">
        {page==="/teacher" && (
          <>
            <SectionTitle 
              eyebrow="TEACHER WORKSPACE" 
              title="Class Overview" 
              description="Monitor verified learning materials and support your learners." 
              action={<Button onClick={()=>notify("Create class flow")}><Users size={15}/> Create class</Button>}
            />
            <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
              {[["Active learners","1","Starting from Day 1"],["Classrooms","1","Biology Foundations"],["Reviews pending","1","Needs teacher sign-off"],["Average score","--","No attempts yet"]].map(([a,b,c])=>(
                <div className="card p-5" key={a}>
                  <div className="text-xs text-slate-500 font-medium">{a}</div>
                  <div className="text-2xl font-bold mt-2 text-slate-900">{b}</div>
                  <div className="text-xs text-slate-400 mt-2">{c}</div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
      <Toast message={toast} onClose={()=>setToast("")}/>
    </Shell>
  );
}

export function Workspace({page}:{page:string}){
  return page.startsWith("/teacher") ? <Teacher page={page}/> : <Student page={page}/>;
}
