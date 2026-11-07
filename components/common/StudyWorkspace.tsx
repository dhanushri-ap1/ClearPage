"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { LessonReader } from "./LessonReader";
import { useApp, type LearningMode, type DocumentTopic } from "@/lib/context/AppContext";
import { ADHDLearningJourney } from "@/components/adhd/ADHDLearningJourney";
import { FocusTools } from "@/components/adhd/FocusTools";
import { DyslexiaSuite } from "@/components/dyslexia/DyslexiaSuite";
import { LowVisionSuite } from "@/components/lowvision/LowVisionSuite";
import { PracticeChallenge } from "@/components/common/PracticeChallenge";
import { ConceptMap } from "@/components/common/ConceptMap";
import { TopicNavigationHeader } from "@/components/common/TopicNavigationHeader";

const stages = ["Learn", "Practice", "Next"] as const;
type Stage = typeof stages[number];

export function StudyWorkspace({ mode }: { mode: LearningMode | "reader" }) {
  const { currentDoc, activeTopic, setActiveTopic, updateDocumentProgress } = useApp();
  const focused = mode === "adhd";
  const [place, setPlace] = useState<{ topicId: string; stage: Stage }>();
  const stage = place && place.topicId === activeTopic?.id ? place.stage : "Learn";
  const index = currentDoc.topics.findIndex((topic) => topic.id === activeTopic?.id);
  const next = index >= 0 ? currentDoc.topics[index + 1] : undefined;
  const completed = currentDoc.topics.filter((topic) => topic.status === "completed").length;
  const stageHeading = useRef<HTMLHeadingElement>(null);

  function focusHeading() {
    requestAnimationFrame(() => stageHeading.current?.focus());
  }

  function goTo(nextStage: Stage) {
    if (!activeTopic) return;
    setPlace({ topicId: activeTopic.id, stage: nextStage });
    focusHeading();
  }

  function moveTo(topic: DocumentTopic) {
    setPlace(undefined);
    setActiveTopic(topic);
    requestAnimationFrame(() => document.getElementById("lesson-title")?.focus());
  }

  function finishTopic() {
    if (!activeTopic) return;
    if (activeTopic.status !== "completed") updateDocumentProgress(currentDoc.id, activeTopic.id, "completed");
    if (next) moveTo(next);
    else focusHeading();
  }

  return (
    <AppShell focus={focused}>
      <div className={`lesson-page study-workspace ${focused ? "focus-workspace" : "reading-workspace"}`}>
        <TopicNavigationHeader compact={focused} onTopicChange={moveTo} />
        <nav className="reading-space-nav" aria-label="Study format">
          <Link href="/student/reader" className="text-link" aria-current={mode === "reader" ? "page" : undefined}>Reader</Link>
          <Link href="/student/spaces" className="text-link">Learning spaces</Link>
        </nav>
        {!activeTopic ? <p role="status">There are no lessons in this material yet.</p> : (
          <>
            <ol className="lesson-stage-track" aria-label="Lesson steps">
              {stages.map((label, offset) => (
                <li key={label} aria-current={label === stage ? "step" : undefined}
                  data-visited={offset < stages.indexOf(stage) || undefined}>
                  <span aria-hidden="true">{offset + 1}</span>{label}
                </li>
              ))}
            </ol>

            {stage === "Learn" && (
              <section className="lesson-stage-pane" aria-labelledby="study-stage-heading">
                <header className="lesson-stage-heading">
                  <h2 id="study-stage-heading" ref={stageHeading} tabIndex={-1}>Learn this concept</h2>
                </header>
                {mode === "reader" && <LessonReader key={activeTopic.id} topic={activeTopic} />}
                {mode === "adhd" && <ADHDLearningJourney />}
                {mode === "dyslexia" && <DyslexiaSuite key={activeTopic.id} />}
                {mode === "low_vision" && <LowVisionSuite key={activeTopic.id} />}
                <footer className="stage-actions">
                  <button type="button" className="btn btn-primary" onClick={() => goTo("Practice")}>Go to practice</button>
                </footer>
                <ConceptMap key={activeTopic.id + mode} topic={activeTopic} mode={mode === "reader" ? "standard" : mode} />
              </section>
            )}

            {stage === "Practice" && (
              <section className="lesson-stage-pane" aria-labelledby="study-stage-heading">
                <div className="lesson-stage-heading">
                  <h2 id="study-stage-heading" ref={stageHeading} tabIndex={-1}>Try a quick challenge</h2>
                  <p className="muted">Try it, or skip ahead when you’re ready.</p>
                </div>
                <PracticeChallenge key={activeTopic.id} topic={activeTopic} mode={mode === "reader" ? "standard" : mode} />
                <footer className="stage-actions">
                  <button type="button" className="btn btn-primary" onClick={() => goTo("Next")}>See what’s next</button>
                  <button type="button" className="btn btn-secondary" onClick={() => goTo("Learn")}>Back to lesson</button>
                </footer>
              </section>
            )}

            {stage === "Next" && (
              <section className="concept-transition" aria-labelledby="study-stage-heading">
                <p className="section-label">{next ? `Next · Concept ${index + 2} of ${currentDoc.topics.length}` : "End of material"}</p>
                <h2 id="study-stage-heading" ref={stageHeading} tabIndex={-1}>
                  {next?.title ?? (activeTopic.status === "completed" ? "Concept complete" : "Finish this concept")}
                </h2>
                {next && <p className="muted">About {next.estimatedMinutes} min</p>}
                {!next && activeTopic.status === "completed" && <p role="status">{completed} of {currentDoc.topics.length} concepts complete.</p>}
                <footer className="stage-actions">
                  {!next && activeTopic.status === "completed" ? (
                    <Link href="/student" className="btn btn-primary">Back to study home</Link>
                  ) : (
                    <button type="button" className="btn btn-primary" onClick={finishTopic}>
                      {next ? activeTopic.status === "completed" ? "Start next concept" : "Mark done and start next" : "Mark concept done"}
                    </button>
                  )}
                  <button type="button" className="btn btn-secondary" onClick={() => goTo("Learn")}>Review this concept</button>
                </footer>
              </section>
            )}
            {focused && <div hidden={stage !== "Learn"}><FocusTools key={currentDoc.id} /></div>}
          </>
        )}
      </div>
    </AppShell>
  );
}
