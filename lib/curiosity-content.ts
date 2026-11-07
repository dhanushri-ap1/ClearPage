import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import type { CuriosityLesson } from "./curiosity";

export function getCuriosityLessons(): CuriosityLesson[] {
  const directory = path.join(process.cwd(), "content", "lessons");
  if (!existsSync(directory)) return [];
  return readdirSync(directory).filter((entry) => entry.endsWith(".json")).sort()
    .map((entry) => JSON.parse(readFileSync(path.join(directory, entry), "utf8")) as CuriosityLesson);
}
