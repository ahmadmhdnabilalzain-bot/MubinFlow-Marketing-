// How long our own automatic steps take, in minutes (LEDGER 4xm): a
// small table of medians. The seed below is an estimate until runs
// are recorded (no per-step clock exists in the older proofs); each
// finished run files its own minutes, and from three samples on the
// median of the filed ones replaces the seed. Outside the social
// packages nothing waits on a day or a date: the client is told the
// step and the minutes left.
import type { ServiceRecords } from "./records";

/** Seed minutes per step. After the concept is picked, the website's
 * own steps total 41, inside the 30 to 60 minute target. */
export const SEED_MINUTES: Readonly<Record<string, number>> = {
  "floor-guidelines": 3, "council-record": 4, "website-concept": 8,
  "concept-preview": 3, "website-concept-pictures": 6,
  "concept-cards": 4, "card-preview": 3,
  "website-visuals": 8, "website-design": 10, "website-motion": 5,
  "website-build": 15, "build-match": 3,
  "bar-compare": 3,
  // the logo order's machine steps
  "naming": 5, "routes": 8, "routes-more": 8, "adjust": 5,
  "revise": 5, "kit": 10, "delivery": 2,
};
/** A step with no entry: a short, honest default. */
export const DEFAULT_MINUTES = 5;
/** The website's total after the concept is picked, in minutes. */
export const TARGET_MINUTES = { min: 30, max: 60 } as const;
/** Samples kept per step, and the least that replace the seed. */
export const KEEP = 15, NEED = 3;

export type TimeTable = Readonly<Record<string, number>>;
const COLLECTION = "step-times";

/** The middle of a list of minutes (the mean of the two middle ones). */
export function median(xs: readonly number[]): number {
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length === 0 ? 0 : s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
}

/** The table from filed samples: the median once enough are in. */
export function tableFrom(samples: Readonly<Record<string, number[]>>):
TimeTable {
  const out: Record<string, number> = { ...SEED_MINUTES };
  for (const [step, xs] of Object.entries(samples)) {
    if (xs.length >= NEED) out[step] = Math.max(1, Math.round(median(xs)));
  }
  return out;
}

/** Minutes the steps are expected to take, one after another. */
export const minutesFor = (steps: readonly string[],
  table: TimeTable = SEED_MINUTES): number =>
  steps.reduce((n, s) => n + (table[s] ?? DEFAULT_MINUTES), 0);

/** `a few minutes` when no work is ahead, else `about 20 minutes`,
 * `about 1 hour`, `about 1 hour 30 minutes`. */
export function timePhrase(minutes: number): string {
  if (minutes <= 0) return "a few minutes";
  const m = Math.max(1, Math.round(minutes));
  if (m < 60) return `about ${m} minute${m === 1 ? "" : "s"}`;
  const h = Math.floor(m / 60), r = m % 60;
  const hs = `${h} hour${h === 1 ? "" : "s"}`;
  return `about ${r === 0 ? hs : `${hs} ${r} minutes`}`;
}

type Filed = { samples: number[] };

/** The table as filed so far. */
export async function loadTable(records: ServiceRecords):
Promise<TimeTable> {
  const all = await records.list<Filed>(COLLECTION);
  const by: Record<string, number[]> = {};
  for (const x of all) by[x.key] = x.value.samples;
  return tableFrom(by);
}

/** Files the minutes one finished step took. */
export async function fileStepTime(records: ServiceRecords, step: string,
  minutes: number): Promise<void> {
  const had = await records.get<Filed>(COLLECTION, step);
  const samples = [...(had?.samples ?? []), Math.round(minutes * 10) / 10]
    .slice(-KEEP);
  await records.put(COLLECTION, step, { samples });
}

/** A run that took longer than the expected time and a margin. */
export const isSlow = (took: number, expected: number): boolean =>
  took > Math.max(expected * 2, expected + 10);
