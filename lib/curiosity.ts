export type Interaction =
  | { type: "reveal"; label: string; reveal: string }
  | { type: "scale"; label: string; states: { label: string; description: string }[] };

export type CuriosityLesson = {
  id: string;
  title: string;
  category: string;
  intro: string;
  prediction: { prompt: string; options: string[]; reveal: string };
  takeaway: string;
  paths: { id: string; label: string; description: string; chunks: {
    id: string; heading: string; text: string; simple: string; deep: string; interaction: Interaction;
  }[] }[];
  tangents: { id: string; question: string; text: string }[];
  analogies: Record<string, string>;
  tryIt: { prompt: string; options: string[]; responses: string[] };
  teachBack: { prompt: string; ideas: { label: string; words: string[]; hint: string }[] };
  sources: { title: string; url: string }[];
};

export type Stop = "hook" | "explore" | "try" | "teach" | "done";
export type LessonPlace = {
  stop: Stop;
  pathId: string;
  chunk: number;
  seen: string[];
  recap: string;
  prediction?: number;
  revealed?: boolean;
  interacted?: boolean;
  delay?: number;
  tryChoice?: number;
  tryRevealed?: boolean;
};

export const placeKey = (lesson: string) => "clearpage_curiosity_" + lesson;
export const notesKey = "clearpage_parked_thoughts";

export function readPlace(lesson: string): LessonPlace | null {
  try {
    const saved = JSON.parse(localStorage.getItem(placeKey(lesson)) ?? "null");
    return saved && ["hook", "explore", "try", "teach", "done"].includes(saved.stop) && Array.isArray(saved.seen) ? saved : null;
  } catch { return null; }
}

export function readThoughts(): string[] {
  try {
    const saved = JSON.parse(localStorage.getItem(notesKey) ?? "[]");
    return Array.isArray(saved) ? saved.filter((entry) => typeof entry === "string") : [];
  } catch { return []; }
}

export function chooseAnalogy(lesson: CuriosityLesson, interests: string[]) {
  const match = interests.find((interest) => Object.hasOwn(lesson.analogies, interest));
  return match ? { interest: match, text: lesson.analogies[match] } : { interest: undefined, text: lesson.analogies.default };
}
