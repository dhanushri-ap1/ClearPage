"use client";

import Link from "next/link";
import { BookOpen, Camera, Library } from "lucide-react";
import { useApp } from "@/lib/context/AppContext";

export function StudentHomeScreen({ embedded = false }: { embedded?: boolean }) {
  const { currentDoc, activeTopic, setActiveTopic } = useApp();
  const completed = currentDoc.topics.filter((topic) => topic.status === "completed").length;
  const allDone = completed === currentDoc.topics.length && completed > 0;

  return (
    <div className="study-home">
      {!embedded && <header className="page-heading"><h1>Study home</h1></header>}
      {activeTopic && (
        <section className="resume-panel" aria-labelledby="continue-heading">
          <div>
            <p className="section-label">{allDone ? "Finished material" : "Pick up where you left off"}</p>
            <h2 id="continue-heading">{activeTopic.title}</h2>
            <p className="muted mt-2">{currentDoc.title} · {activeTopic.estimatedMinutes} min</p>
            <Link className="btn btn-primary mt-5" href="/student/reader"><BookOpen size={18} aria-hidden="true" />
              {allDone ? "Review lesson" : "Continue lesson"}
            </Link>
          </div>
          <div className="study-progress">
            <label htmlFor="home-progress" className="section-label">Topics complete</label>
            <p className="mt-2">{completed} of {currentDoc.topics.length}</p>
            <progress id="home-progress" className="w-full" value={completed} max={currentDoc.topics.length} />
          </div>
        </section>
      )}

      <section aria-labelledby="start-heading">
        <header className="list-heading"><h2 id="start-heading">Start something new</h2></header>
        <ul className="start-study">
          <li><Link href="/student/library">
            <Library size={23} aria-hidden="true" /><span><strong>Choose from library</strong><span>Open saved notes or sample lessons.</span></span>
          </Link></li>
          <li><Link href="/student/scan">
            <Camera size={23} aria-hidden="true" /><span><strong>Take a photo</strong><span>Turn a page into short lessons.</span></span>
          </Link></li>
        </ul>
      </section>

      <Link className="text-link justify-self-start" href="/student/spaces">Explore learning spaces</Link>
      {activeTopic && <details className="card reading-tools">
        <summary>Topics in {currentDoc.title}</summary>
        <ol className="lesson-outline">
          {currentDoc.topics.map((topic) => (
            <li key={topic.id}>
              <Link href="/student/reader" className="nav-link" onClick={() => setActiveTopic(topic)}>
                <span className="flex-1">{topic.title}</span>
                <span>{topic.status === "completed" ? "Done" : topic.id === activeTopic.id ? "Current" : topic.estimatedMinutes + " min"}</span>
              </Link>
            </li>
          ))}
        </ol>
      </details>}
    </div>
  );
}
