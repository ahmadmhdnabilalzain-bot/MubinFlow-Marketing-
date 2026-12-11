// Fits a script to its scenes, and scenes to the measured voice:
// the budget table before the voice is made, the sync after.
import {
  PACE, splitPauses, spokenWords, wordBudget, type CountOptions, type Pace,
} from "./speech-timing";

export type Scene = { id: string; seconds: number; text: string };
export type Fit = {
  id: string; words: number; budget: number; over: number;
  status: "fits" | "long" | "short";
};

/** Per scene: the words said, the words that fit and the verdict.
 * "short" is under 60 per cent of the budget on a scene with words. */
export function fitScript(scenes: Scene[], pace: Pace | number =
  "standard", o: CountOptions = {}): Fit[] {
  return scenes.map((s) => {
    const p = splitPauses(s.text);
    const words = spokenWords(p.text, o);
    const budget = wordBudget(s.seconds, p.pauseSeconds, pace);
    const status = words > budget ? "long"
      : words > 0 && words < budget * 0.6 ? "short" : "fits";
    return { id: s.id, words, budget, over: words - budget, status };
  });
}

export type Synced = {
  id: string; was: number; now: number; changed: boolean;
};

/** Scene lengths from the measured voice: the voice, rounded up to a
 * whole second, plus padding. A scene with no measured voice keeps its
 * length. */
export function syncScenes(scenes: Scene[],
  measured: Record<string, number>, padding = 1): Synced[] {
  return scenes.map((s) => {
    const m = measured[s.id];
    const now = m === undefined ? s.seconds : Math.ceil(m + padding);
    return { id: s.id, was: s.seconds, now, changed: now !== s.seconds };
  });
}

/** The film's length: scenes plus the time each transition adds. */
export function totalSeconds(scenes: { seconds: number }[],
  transition = 0): number {
  const gaps = Math.max(0, scenes.length - 1);
  return scenes.reduce((n, s) => n + s.seconds, 0) + gaps * transition;
}

export { PACE };
