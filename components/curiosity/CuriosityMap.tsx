"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { readPlace, type CuriosityLesson, type LessonPlace } from "@/lib/curiosity";

export function CuriosityMap({ lessons }: { lessons: CuriosityLesson[] }) {
  const [places, setPlaces] = useState<Record<string, LessonPlace | null>>({});
  useEffect(() => setPlaces(Object.fromEntries(lessons.map(({ id }) => [id, readPlace(id)]))), [lessons]);

  return (
    <ul className="curiosity-map">
      {lessons.map((lesson) => {
        const place = places[lesson.id];
        const seen = place?.seen ?? [];
        const paths = lesson.paths.filter((path) => seen.includes(path.id));
        const tangents = lesson.tangents.filter((tangent) => seen.includes(tangent.id));
        return <li className="curiosity-card" key={lesson.id}>
          <h2>{lesson.title}</h2>
          <p>{place?.stop === "done" ? "Explored" : place ? "Ready to pick up" : "A question to explore"}</p>
          {place && <ul className="curiosity-map-branches" aria-label="Places you explored">
            {seen.includes("hook") && <li>Made or revealed a prediction</li>}
            {paths.map((path) => <li key={path.id}>{path.label}</li>)}
            {seen.includes("try") && <li>Tried a new prediction</li>}
            {seen.includes("teach") && <li>Reached teach-back</li>}
            {tangents.map((tangent) => <li key={tangent.id}>Side trail · {tangent.question}</li>)}
          </ul>}
          <Link className="btn btn-primary justify-self-start" href={`/student/curiosity/${lesson.id}`}>
            {place?.stop === "done" ? "Revisit takeaway" : place ? "Pick up here" : "Explore this question"}
          </Link>
        </li>;
      })}
    </ul>
  );
}
