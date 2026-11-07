"use client";

import { ReadBlock } from "@/components/curiosity/ReadBlock";
import type { DocumentTopic } from "@/lib/context/AppContext";

export function LessonReader({ topic }: { topic: DocumentTopic }) {
  return (
    <article className="curiosity-card" aria-label="Lesson explanation">
      <ReadBlock text={topic.summary} />
      {topic.keyConcepts.length > 0 && (
        <section aria-label="Key ideas" className="curiosity-stack">
          <h3 className="font-semibold text-lg">Key ideas</h3>
          <ul className="curiosity-notes comfort-copy">
            {topic.keyConcepts.map((idea, index) => <li key={index}>{idea}</li>)}
          </ul>
        </section>
      )}
    </article>
  );
}
