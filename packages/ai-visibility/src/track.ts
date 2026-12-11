// Tracked over time: a snapshot per period, and a comparison that says
// whether a change is larger than the run-to-run noise. Answers vary
// between runs, so a small move on few runs is reported as noise.
import type { Score } from "./share";
import type { EngineId, Lang } from "./types";

export interface Snapshot { period: string; scores: Score[] }

export interface Change {
  engine: EngineId; lang: Lang;
  appearance: { before: number; after: number; delta: number };
  shareOfVoice: { before: number; after: number; delta: number };
  verdict: "up" | "down" | "within noise" | "too few runs";
}

/** Fewer runs than this per engine and language is not read. */
export const MIN_RUNS = 9;

const se = (p: number, n: number) => Math.sqrt(p * (1 - p) / n);

function change(a: Score, b: Score): Change {
  const delta = b.appearance - a.appearance;
  const bar = 1.96 * Math.sqrt(se(a.appearance, a.runs) ** 2
    + se(b.appearance, b.runs) ** 2);
  const few = Math.min(a.runs, b.runs) < MIN_RUNS;
  return {
    engine: b.engine, lang: b.lang,
    appearance: { before: a.appearance, after: b.appearance, delta },
    shareOfVoice: { before: a.shareOfVoice, after: b.shareOfVoice,
      delta: b.shareOfVoice - a.shareOfVoice },
    verdict: few ? "too few runs" : Math.abs(delta) <= Math.max(bar, 0.1)
      ? "within noise" : delta > 0 ? "up" : "down",
  };
}

/** Compares two snapshots, engine and language by engine and language. */
export function compare(before: Snapshot, after: Snapshot): Change[] {
  const out: Change[] = [];
  for (const b of after.scores) {
    const a = before.scores.find((s) => s.engine === b.engine
      && s.lang === b.lang);
    if (a !== undefined) out.push(change(a, b));
  }
  return out;
}

/** Adds a snapshot; one per period, a repeat replaces the earlier. */
export function append(history: Snapshot[], s: Snapshot): Snapshot[] {
  return [...history.filter((h) => h.period !== s.period), s]
    .sort((x, y) => x.period.localeCompare(y.period));
}
