"use client";

import Link from "next/link";
import { useApp, type DocumentTopic } from "@/lib/context/AppContext";

export function TopicNavigationHeader({ compact, onTopicChange }: { compact?: boolean; onTopicChange: (topic: DocumentTopic) => void }) {
  const { currentDoc, activeTopic } = useApp();
  const index = currentDoc.topics.findIndex((topic) => topic.id === activeTopic?.id);

  return (
    <header className="lesson-heading">
      <Link className="text-link justify-self-start" href={compact ? "/student" : "/student/library"}>{compact ? "Leave focus space" : "Back to library"}</Link>
      <div>
        <p className="section-label">{currentDoc.title}</p>
        <h1 id="lesson-title" tabIndex={-1} className="page-title">{activeTopic?.title ?? "Lessons"}</h1>
        {activeTopic && <p className="muted mt-2">Concept {index + 1} of {currentDoc.topics.length} · {activeTopic.estimatedMinutes} min</p>}
      </div>
      {activeTopic && <details className="card reading-tools" suppressHydrationWarning>
        <summary>Concepts in this material</summary>
        <ol className="lesson-outline">
          {currentDoc.topics.map((topic, offset) => (
            <li key={topic.id}>
              <button type="button" className="nav-link w-full text-left" aria-current={topic.id === activeTopic.id ? "step" : undefined}
                onClick={(event) => {
                  onTopicChange(topic);
                  event.currentTarget.closest("details")?.removeAttribute("open");
                  requestAnimationFrame(() => document.getElementById("lesson-title")?.focus());
                }}>
                {offset + 1}. {topic.title} {topic.status === "completed" && <span className="ml-auto">Done</span>}
              </button>
            </li>
          ))}
        </ol>
      </details>}
    </header>
  );
}
