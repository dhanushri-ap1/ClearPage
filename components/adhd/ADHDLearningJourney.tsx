"use client";

import { useApp } from "@/lib/context/AppContext";

export function ADHDLearningJourney() {
  const { activeTopic: topic } = useApp();
  if (!topic) return null;

  return (
    <section className="focus-task" aria-labelledby="focus-step">
      <h2 id="focus-step">Read one idea</h2>
      <p className="focus-copy comfort-copy">
        {topic.summary}
      </p>
      {topic.keyConcepts.length > 0 && (
        <details className="reading-tools focus-support">
          <summary>Key ideas</summary>
          <ul>{topic.keyConcepts.map((idea, index) => <li key={index}>{idea}</li>)}</ul>
        </details>
      )}
    </section>
  );
}
