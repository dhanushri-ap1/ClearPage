"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { useApp } from "@/lib/context/AppContext";
import { useLessonSpeech } from "@/components/common/useLessonSpeech";
import { chooseAnalogy, placeKey, readPlace, type CuriosityLesson, type LessonPlace, type Stop } from "@/lib/curiosity";
import { AmbientSound } from "./AmbientSound";
import { ReadBlock } from "./ReadBlock";
import { ThoughtEditor } from "./ThoughtEditor";
import { useVoiceInput } from "./useVoiceInput";

const stages: { id: Stop; label: string }[] = [
  { id: "hook", label: "Hook" }, { id: "explore", label: "Explore" },
  { id: "try", label: "Try" }, { id: "teach", label: "Teach-back" },
];

export function CuriosityWorkspace({ lesson }: { lesson: CuriosityLesson }) {
  const { settings, updateSettings } = useApp();
  const [place, setPlace] = useState<LessonPlace>({ stop: "hook", pathId: "", chunk: 0, seen: [], recap: lesson.intro });
  const [resume, setResume] = useState(false);
  const [level, setLevel] = useState<"simple" | "regular" | "deep">("regular");
  const [syllables, setSyllables] = useState(false);
  const delay = place.delay ?? 0;
  const [tangent, setTangent] = useState<CuriosityLesson["tangents"][number]>();
  const [focus, setFocus] = useState(false);
  const [interval, setIntervalMinutes] = useState(0);
  const [suggestBreak, setSuggestBreak] = useState(false);
  const [draft, setDraft] = useState("");
  const [interest, setInterest] = useState<string>();
  const [feedback, setFeedback] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const tangentLink = useRef<HTMLButtonElement>(null);
  const voice = useVoiceInput();
  const speech = useLessonSpeech();
  const path = lesson.paths.find(({ id }) => id === place.pathId);
  const chunk = path?.chunks[place.chunk];
  const interaction = chunk?.interaction;
  const availableInterests = settings.interests.filter((name) => Object.hasOwn(lesson.analogies, name));
  const analogue = chooseAnalogy(lesson, interest && availableInterests.includes(interest) ? [interest] : availableInterests);
  const stopIndex = place.stop === "done" ? stages.length : stages.findIndex(({ id }) => id === place.stop);
  const finished = place.stop === "done";
  const passage = chunk ? level === "simple" ? chunk.simple : level === "deep" ? chunk.deep : chunk.text : lesson.takeaway;

  useEffect(() => {
    const previous = readPlace(lesson.id);
    if (previous) {
      setPlace(previous);
      setResume(previous.stop !== "done");
    }
  }, [lesson.id]);

  useEffect(() => {
    if (!interval || suggestBreak || finished) return;
    const timer = window.setTimeout(() => setSuggestBreak(true), interval * 60_000);
    return () => window.clearTimeout(timer);
  }, [interval, suggestBreak, finished]);

  function save(update: Partial<LessonPlace>, mark?: string) {
    const seen = mark && !place.seen.includes(mark) ? [...place.seen, mark] : place.seen;
    const next = { ...place, ...update, seen };
    setPlace(next);
    try { localStorage.setItem(placeKey(lesson.id), JSON.stringify(next)); } catch {}
  }

  function focusHeading() {
    requestAnimationFrame(() => heading.current?.focus());
  }

  function go(stop: Stop) {
    speech.stop();
    save({ stop, recap: stop === "hook" ? lesson.prediction.prompt : lesson.takeaway }, stop);
    setLevel("regular");
    setFeedback(false);
    focusHeading();
  }

  function choosePath(pathId: string) {
    const first = lesson.paths.find(({ id }) => id === pathId)?.chunks[0];
    save({ pathId, chunk: 0, delay: 0, interacted: false, recap: first?.text ?? lesson.takeaway }, pathId);
    setLevel("regular");
    focusHeading();
  }

  function nextChunk() {
    if (!path || !chunk) return;
    const following = path.chunks[place.chunk + 1];
    if (!following) return go("try");
    save({ chunk: place.chunk + 1, delay: 0, interacted: false, recap: following.text }, following.id);
    setLevel("regular");
    focusHeading();
  }

  function read(text: string, label?: string, key?: string) {
    return <ReadBlock key={key ?? text} text={text} label={label} syllables={syllables} />;
  }

  function command(transcript: string) {
    const text = transcript.toLowerCase().replace(/[.!?]/g, "").trim();
    const current = tangent?.text ?? (place.stop === "hook" ? place.revealed ? lesson.prediction.reveal : lesson.prediction.prompt :
      place.stop === "explore" && chunk ? passage : place.stop === "try" ? lesson.tryIt.prompt :
      place.stop === "teach" ? lesson.teachBack.prompt : lesson.takeaway);
    if (text === "repeat") speech.play(current, settings.audioSpeed);
    else if (text === "slower") {
      updateSettings({ audioSpeed: Math.max(0.75, settings.audioSpeed - 0.25) });
      voice.setMessage("Reading speed lowered.");
    } else if (text === "explain simpler" && place.stop === "explore" && chunk && !tangent) {
      setLevel("simple");
      voice.setMessage("Simpler explanation shown.");
    } else if (text === "next" && !resume && !tangent) {
      if (place.stop === "hook" && place.revealed) go("explore");
      else if (place.stop === "explore" && chunk) nextChunk();
      else if (place.stop === "try" && place.tryRevealed) go("teach");
      else if (place.stop === "teach") go("done");
      else voice.setMessage("Use the action on this screen to continue.");
    } else voice.setMessage("Try saying next, repeat, slower, or explain simpler during an explanation.");
  }

  const understood = lesson.teachBack.ideas.filter(({ words }) => words.some((word) => draft.toLowerCase().includes(word)));
  const add = lesson.teachBack.ideas.find((idea) => !understood.includes(idea));

  return (
    <AppShell focus={focus}>
      <div className="curiosity-space">
        <header className="curiosity-header">
          <Link href="/student" className="text-link">Study home</Link>
          <button type="button" className="btn btn-secondary" aria-pressed={focus} onClick={() => setFocus(!focus)}>{focus ? "Leave focus view" : "Focus view"}</button>
        </header>
        {!focus && <ol className="curiosity-steps" aria-label="Lesson steps">
          {stages.map(({ id, label }, index) => <li key={id} aria-current={place.stop === id ? "step" : undefined} data-explored={index < stopIndex || undefined}>{label}</li>)}
        </ol>}
        {suggestBreak && <div className="curiosity-break">
          <p role="status">Would a short pause feel good?</p>
          <button type="button" className="btn btn-secondary" onClick={() => { setSuggestBreak(false); setIntervalMinutes(0); setResume(true); focusHeading(); }}>Pause here</button>
          <button type="button" className="text-link" onClick={() => setSuggestBreak(false)}>Keep going</button>
        </div>}

        <section className="curiosity-card" aria-labelledby="curiosity-heading">
          {resume ? <>
            <h1 id="curiosity-heading" ref={heading} tabIndex={-1}>Pick up here</h1>
            <p className="section-label">Last time</p>
            {read(place.recap)}
            <button type="button" className="btn btn-primary justify-self-start" onClick={() => { setResume(false); focusHeading(); }}>Pick up here</button>
          </> : tangent ? <>
            <nav aria-label="Side trail breadcrumb" className="curiosity-crumb"><span>{lesson.title}</span><span>Side trail</span></nav>
            <h1 id="curiosity-heading" ref={heading} tabIndex={-1}>{tangent.question}</h1>
            {read(tangent.text)}
            <button type="button" className="btn btn-primary justify-self-start" onClick={() => {
              speech.stop();
              setTangent(undefined);
              requestAnimationFrame(() => (tangentLink.current?.isConnected ? tangentLink.current : heading.current)?.focus());
            }}>Back to where I was</button>
          </> : place.stop === "hook" ? <>
            <h1 id="curiosity-heading" ref={heading} tabIndex={-1}>{lesson.title}</h1>
            {!place.revealed ? <>
              {read(lesson.prediction.prompt)}
              <fieldset className="focus-choices">
                <legend>Make a prediction</legend>
                {lesson.prediction.options.map((option, index) => <label key={option}>
                  <input type="radio" name="prediction" checked={place.prediction === index} onChange={() => save({ prediction: index }, "hook")} /> {option}
                </label>)}
              </fieldset>
              <div className="flex flex-wrap gap-2">
                <button type="button" className="btn btn-primary" disabled={place.prediction === undefined} onClick={() => { save({ revealed: true, recap: lesson.prediction.reveal }, "hook"); focusHeading(); }}>Reveal what happens</button>
                <button type="button" className="btn btn-secondary" onClick={() => { save({ revealed: true, recap: lesson.prediction.reveal }, "hook"); focusHeading(); }}>Reveal without a guess</button>
              </div>
            </> : <>
              <h2 className="curiosity-subtitle">Here’s what happens</h2>
              {read(lesson.prediction.reveal)}
              <button type="button" className="btn btn-primary justify-self-start" onClick={() => go("explore")}>Choose how to explore</button>
            </>}
          </> : place.stop === "explore" && !chunk ? <>
            <h1 id="curiosity-heading" ref={heading} tabIndex={-1}>How would you like to explore?</h1>
            <ul className="setup-choices">{lesson.paths.map((option) => <li key={option.id}>
              <button type="button" className="setup-choice curiosity-path" onClick={() => choosePath(option.id)}>
                <span><strong>{option.label}</strong><span>{option.description}</span></span>
              </button>
            </li>)}</ul>
            <button type="button" className="text-link justify-self-start" onClick={() => go("hook")}>Back to the prediction</button>
          </> : place.stop === "explore" && chunk && interaction ? <>
            <p className="section-label">{path?.label} · Idea {place.chunk + 1} of {path?.chunks.length}</p>
            <h1 id="curiosity-heading" ref={heading} tabIndex={-1}>{chunk.heading}</h1>
            {read(passage)}
            {!focus && <div className="flex flex-wrap gap-2" aria-label="Explanation detail" role="group">
              <button type="button" className="btn btn-secondary" aria-pressed={level === "simple"} onClick={() => setLevel(level === "simple" ? "regular" : "simple")}>Simpler</button>
              <button type="button" className="btn btn-secondary" aria-pressed={level === "deep"} onClick={() => setLevel(level === "deep" ? "regular" : "deep")}>Go deeper</button>
            </div>}
            {interaction.type === "scale" ? <div className="curiosity-experiment">
              <label className="form-label">
                {interaction.label}
                <input type="range" min={0} max={interaction.states.length - 1} value={delay} step={1}
                  aria-valuetext={interaction.states[delay]?.label} onChange={(event) => {
                    save({ delay: Number(event.target.value), interacted: true }, chunk.id);
                  }} />
              </label>
              <div className="timing-display" aria-hidden="true">
                <span>Expected touch</span><div className="timing-track"><i /></div>
                <span>Actual touch</span><div className="timing-track"><i style={{ insetInlineStart: 10 + (delay / (interaction.states.length - 1)) * 75 + "%" }} /></div>
              </div>
              <div role="status"><strong>{interaction.states[delay]?.label}</strong></div>
              {read(interaction.states[delay]?.description ?? "", "Hear what changed")}
              <button type="button" className="btn btn-secondary justify-self-start" onClick={() => {
                save({ delay: (delay + 1) % interaction.states.length, interacted: true }, chunk.id);
              }}>Try another delay</button>
            </div> : <div className="curiosity-experiment">
              <button type="button" className="btn btn-secondary justify-self-start" aria-expanded={!!place.interacted}
                onClick={() => save({ interacted: !place.interacted }, chunk.id)}>{place.interacted ? "Hide the reveal" : interaction.label}</button>
              {place.interacted && read(interaction.reveal)}
            </div>}
            <button type="button" className="btn btn-primary justify-self-start" onClick={nextChunk}>{path?.chunks[place.chunk + 1] ? "Next idea" : "Try the idea"}</button>
            {!focus && <button type="button" className="text-link justify-self-start" onClick={() => { save({ pathId: "", chunk: 0 }); focusHeading(); }}>Choose a different path</button>}
          </> : place.stop === "try" ? <>
            <h1 id="curiosity-heading" ref={heading} tabIndex={-1}>Try the idea</h1>
            {read(lesson.tryIt.prompt)}
            {!place.tryRevealed ? <>
              <fieldset className="focus-choices"><legend>What would you predict?</legend>
                {lesson.tryIt.options.map((option, index) => <label key={option}>
                  <input type="radio" name="transfer-prediction" checked={place.tryChoice === index} onChange={() => save({ tryChoice: index })} /> {option}
                </label>)}
              </fieldset>
              <div className="flex flex-wrap gap-2">
                <button type="button" className="btn btn-primary" disabled={place.tryChoice === undefined} onClick={() => save({ tryRevealed: true }, "try")}>See why</button>
                <button type="button" className="btn btn-secondary" onClick={() => go("teach")}>Skip to teach-back</button>
              </div>
            </> : <>
              {read(lesson.tryIt.responses[place.tryChoice ?? 0] ?? lesson.takeaway)}
              <button type="button" className="btn btn-primary justify-self-start" onClick={() => go("teach")}>Try explaining it</button>
              <button type="button" className="text-link justify-self-start" onClick={() => save({ tryRevealed: false, tryChoice: undefined })}>Try another prediction</button>
            </>}
          </> : place.stop === "teach" ? <>
            <h1 id="curiosity-heading" ref={heading} tabIndex={-1}>Teach it back</h1>
            {read(lesson.teachBack.prompt)}
            <label className="form-label">Your explanation
              <textarea className="input mt-2" rows={4} maxLength={1500} value={draft} onChange={(event) => { setDraft(event.target.value); setFeedback(false); }} />
            </label>
            <button type="button" className="btn btn-secondary justify-self-start" onClick={() => voice.start((text) => {
              setDraft((previous) => (previous + " " + text).trim().slice(0, 1500)); setFeedback(false);
            })}>{voice.listening ? "Stop voice input" : "Dictate explanation"}</button>
            <p className="muted">Voice input uses your browser’s speech service.</p>
            {voice.message && <p role="status">{voice.message}</p>}
            {!feedback && <button type="button" className="btn btn-primary justify-self-start" disabled={!draft.trim()} onClick={() => setFeedback(true)}>Reflect on my explanation</button>}
            {feedback && <div className="curiosity-feedback">
              <h2 className="curiosity-subtitle">Ideas to keep</h2>
              {read(understood.length ? "Your explanation mentions: " + understood.map(({ label }) => label).join(" ") : "Your explanation is a starting point. Compare it with the main idea and see what you would keep.")}
              <h2 className="curiosity-subtitle">One thing to add</h2>
              {read(add?.hint ?? "Try giving an everyday example, like a game response that arrives later than expected.")}
              <p className="muted">These suggestions look for key phrases in your explanation.</p>
            </div>}
            <button type="button" className={`btn ${feedback ? "btn-primary" : "btn-secondary"} justify-self-start`} onClick={() => go("done")}>
              {feedback ? "Finish exploring" : "Finish without feedback"}
            </button>
          </> : <>
            <h1 id="curiosity-heading" ref={heading} tabIndex={-1}>What you discovered</h1>
            {read(lesson.takeaway)}
            <div className="flex flex-wrap gap-2"><Link href="/student/map" className="btn btn-primary">Open My Map</Link><Link href="/student" className="btn btn-secondary">Study home</Link></div>
            <details className="reading-tools"><summary>Research behind this lesson</summary>
              <ul>{lesson.sources.map(({ title, url }) => <li key={url}><a className="text-link" href={url}>{title}</a></li>)}</ul>
            </details>
          </>}
        </section>

        {!focus && !resume && !tangent && place.stop === "explore" && chunk && <>
          <details className="card reading-tools"><summary>Explain it my way</summary>
            {availableInterests.length > 1 && <label className="form-label">Example topic
              <select className="input mb-2 mt-1" value={analogue.interest} onChange={(event) => setInterest(event.target.value)}>
                {availableInterests.map((name) => <option key={name}>{name}</option>)}
              </select>
            </label>}
            {availableInterests.length === 1 && <p className="section-label">An example about {analogue.interest?.toLowerCase()}</p>}
            {read(analogue.text)}
          </details>
          {lesson.tangents.length > 0 && <details className="card reading-tools"><summary>Rabbit holes</summary>
            <ul className="curiosity-stack">{lesson.tangents.map((item) => <li key={item.id}>
              <button type="button" className="btn btn-secondary" onClick={(event) => {
                tangentLink.current = event.currentTarget;
                speech.stop();
                setTangent(item);
                save({}, item.id);
                focusHeading();
              }}>{item.question}</button>
            </li>)}</ul>
          </details>}
        </>}
        {!focus && !resume && !tangent && place.stop !== "done" && <details className="card reading-tools">
          <summary>Reading, breaks, and voice controls</summary>
          <div className="curiosity-stack">
            <label className="comfort-check"><input type="checkbox" checked={syllables} onChange={(event) => setSyllables(event.target.checked)} /> Show syllable breaks on supported words</label>
            <label className="form-label">Gentle break suggestion
              <select className="input mt-2" value={interval} onChange={(event) => { setSuggestBreak(false); setIntervalMinutes(Number(event.target.value)); }}>
                <option value={0}>Off</option><option value={5}>After 5 minutes</option><option value={10}>After 10 minutes</option><option value={15}>After 15 minutes</option>
              </select>
            </label>
            <AmbientSound />
            {place.stop !== "teach" && <>
              <button type="button" className="btn btn-secondary justify-self-start" onClick={() => voice.start(command)}>{voice.listening ? "Stop listening" : "Say a command"}</button>
              <p className="muted">Try “next”, “repeat”, “slower”, or “explain simpler”. Uses your browser’s speech service.</p>
              {voice.message && <p role="status">{voice.message}</p>}
            </>}
            {speech.error && <p role="status">{speech.error}</p>}
            {speech.state !== "idle" && <button type="button" className="btn btn-secondary justify-self-start" onClick={speech.stop}>Stop command audio</button>}
          </div>
        </details>}
        {!resume && !tangent && place.stop !== "done" && <details className="card reading-tools"><summary>Park a thought</summary><ThoughtEditor /></details>}
      </div>
    </AppShell>
  );
}
