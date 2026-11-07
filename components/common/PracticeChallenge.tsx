"use client";

import { useId, useRef, useState } from "react";
import { Check, CircleHelp, RotateCcw, Volume2 } from "lucide-react";
import { useApp, type DocumentTopic, type LearningMode } from "@/lib/context/AppContext";
import { useLessonSpeech } from "./useLessonSpeech";

type Activity = NonNullable<DocumentTopic["interactiveActivity"]>;
type Round = { prompt: string; choices: string[]; answer: string };

function getRounds(activity?: Activity): Round[] {
  if (!activity) return [];
  if (activity.correctOrder?.length && activity.items?.length) {
    const order = activity.correctOrder;
    const items = Array.from(new Set(activity.items));
    if (new Set(order).size === order.length && order.every((item) => items.includes(item))) {
      const shuffled = [...items].reverse();
      return order.map((answer, index) => ({
        prompt: index ? "What happens next?" : "What happens first?",
        choices: shuffled.filter((item) => !order.slice(0, index).includes(item)),
        answer,
      }));
    }
  }
  if (activity.pairs?.length) {
    const choices = [...new Set(activity.pairs.map(({ right }) => right))].reverse();
    if (choices.length > 1) return activity.pairs.map(({ left, right }) => ({
      prompt: `What goes with ${left}?`, choices, answer: right,
    }));
  }
  if (activity.correctOption && activity.options?.includes(activity.correctOption)) {
    return [{ prompt: activity.question, choices: [...new Set(activity.options)], answer: activity.correctOption }];
  }
  return [];
}

export function PracticeChallenge({ topic, mode, activity = topic.interactiveActivity }: {
  topic: DocumentTopic;
  mode: LearningMode | "standard";
  activity?: Activity;
}) {
  const { settings } = useApp();
  const speech = useLessonSpeech();
  const id = useId();
  const nextAction = useRef<HTMLButtonElement>(null);
  const rounds = getRounds(activity);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState("");
  const [feedback, setFeedback] = useState<"correct" | "retry">();
  const [revealed, setRevealed] = useState(false);
  const round = rounds[index];
  const solved = feedback === "correct";
  const finished = solved && index === rounds.length - 1;
  const multi = rounds.length > 1;
  const title = activity?.correctOrder?.length && multi ? "Put it in order" : activity?.pairs?.length && multi ? "Match the ideas" : round ? "Pick an answer" : "Flashcard";
  const narration = round
    ? [round.prompt, ...round.choices.map((choice, i) => `Option ${i + 1}. ${choice}`)].join(" ")
    : `Explain ${topic.title} in one sentence. ${revealed ? topic.summary : ""}`;

  function focusPrompt() {
    requestAnimationFrame(() => document.getElementById(id)?.focus());
  }

  function clearSelection() {
    speech.stop();
    setSelected("");
    setFeedback(undefined);
  }

  function reset() {
    clearSelection();
    setIndex(0);
    setRevealed(false);
    focusPrompt();
  }

  return (
    <section className="practice-card" data-practice-mode={mode} aria-labelledby={id + "-title"}>
      <header className="practice-heading">
        <CircleHelp size={23} aria-hidden="true" />
        <h3 id={id + "-title"}>{title}</h3>
        {multi && <span className="practice-count">Round {index + 1} of {rounds.length}</span>}
      </header>

      {mode === "low_vision" && <button type="button" className="btn btn-secondary justify-self-start" onClick={() =>
        speech.state === "idle" ? speech.play(narration, settings.audioSpeed) : speech.stop()}>
        <Volume2 size={19} aria-hidden="true" /> {speech.state === "idle" ? "Hear the challenge" : "Stop challenge audio"}
      </button>}
      {speech.error && <p role="status">{speech.error}</p>}

      {round ? (
        <>
          {multi && index === 0 && activity?.question && <p className="muted">{activity.question}</p>}
          <fieldset className="focus-choices">
            <legend id={id} tabIndex={-1}>{round.prompt}</legend>
            {round.choices.map((choice, offset) => (
              <label key={choice} className="practice-choice" data-solving={solved && selected === choice || undefined}>
                <input type="radio" name={id + "-answer"} checked={selected === choice} disabled={solved}
                  onChange={() => { setSelected(choice); setFeedback(undefined); }} />
                <span className="practice-letter" aria-hidden="true">{String.fromCharCode(65 + offset)}</span><span>{choice}</span>
              </label>
            ))}
          </fieldset>
          {feedback && <div className="practice-feedback" data-solved={solved} role="status">
            {solved && <Check size={20} aria-hidden="true" />}
            <p>{finished ? "Challenge complete. " : solved ? "That fits. " : "Try another answer. "}{finished ? activity?.explanation : ""}</p>
          </div>}
          <div className="flex flex-wrap gap-2">
            {!solved && <button type="button" className="btn btn-primary" disabled={!selected} onClick={() => {
              const correct = selected === round.answer;
              setFeedback(correct ? "correct" : "retry");
              if (correct) requestAnimationFrame(() => nextAction.current?.focus());
              if (mode === "low_vision") speech.play(correct
                ? index === rounds.length - 1 ? `Challenge complete. ${activity?.explanation ?? ""}` : "That fits."
                : "Try another answer.", settings.audioSpeed);
            }}>Check answer</button>}
            {solved && !finished && <button ref={nextAction} type="button" className="btn btn-primary" onClick={() => {
              clearSelection();
              setIndex(index + 1);
              focusPrompt();
            }}>Next round</button>}
            {finished && <button ref={nextAction} type="button" className="btn btn-secondary" onClick={reset}><RotateCcw size={17} aria-hidden="true" /> Play again</button>}
          </div>
        </>
      ) : (
        <>
          <p id={id} tabIndex={-1}>Explain <strong>{topic.title}</strong> in one sentence before turning over the card.</p>
          <button type="button" className="btn btn-primary justify-self-start" aria-expanded={revealed} onClick={() => {
            speech.stop();
            setRevealed(!revealed);
          }}>{revealed ? "Hide the answer" : "Turn over the card"}</button>
          {revealed && <div className="practice-feedback" data-solved="true" role="status"><p>{topic.summary}</p></div>}
        </>
      )}
    </section>
  );
}
