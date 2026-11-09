"use client";

import Link from "next/link";
import { useApp } from "@/lib/context/AppContext";

export function StudyMap() {
  const { currentDoc, activeTopic, setActiveTopic } = useApp();

  return (
    <div className="curiosity-space">
      <header className="page-heading"><h1>My Map</h1></header>
      <section className="curiosity-card" aria-labelledby="map-material">
        <h2 id="map-material">{currentDoc.title}</h2>
        {currentDoc.topics.length ? (
          <ol className="curiosity-map-branches" aria-label="Concepts in this material">
            {currentDoc.topics.map((topic) => (
              <li key={topic.id}>
                <Link href="/student/reader" className="text-link" onClick={() => setActiveTopic(topic)}
                  aria-current={activeTopic?.id === topic.id ? "step" : undefined}>
                  {topic.title} · {activeTopic?.id === topic.id ? "Current" : topic.status === "completed" ? "Explored" : "Ready to explore"}
                </Link>
              </li>
            ))}
          </ol>
        ) : <p>This material has no concepts yet.</p>}
        <Link href="/student/library" className="btn btn-secondary justify-self-start">Choose other material</Link>
      </section>
    </div>
  );
}
