// My figures: what the screen shows, said once. Every shape here is
// built from the store's records (part D) by `server/data/figures-*`;
// nothing is made up. A day not read is `null`, never 0.
import { marketingClientWordIn } from "@payroll/contract";

/** How far back the chart looks. */
export const SPANS = [30, 90] as const;
export type Span = (typeof SPANS)[number];
export const spanOf = (s: string | undefined): Span =>
  s === "90" ? 90 : 30;

export type Standing = "ahead" | "on-the-path" | "behind" | "not-read";

/** One day of one target: the path's low and high lines, and the
 * actual as a rate per 30 days (null: not enough days read). */
export type TargetDay = {
  day: string; low: number | null; high: number | null;
  actual: number | null;
};

/** One chosen target against what was read. */
export type TargetCard = {
  key: string; platform: string; measure: string; unit: string;
  standing: Standing; actual: number | null;
  pathLow: number | null; pathHigh: number | null;
  baseline: number | null; steps: { d30: [number, number];
    d60: [number, number]; d90: [number, number] } | null;
  /** The day we began to measure toward this target. */
  since?: string;
  /** The engine's reason, in its own words (English). */
  reason: string; series: TargetDay[];
};

/** A day that was not read. `reason` is kept for the operator. */
export type UnreadDay = {
  day: string; platform: string; why: "failed" | "none"; reason?: string;
};

export type MarkView = {
  mark: "1h" | "24h" | "72h" | "7d"; state: "read" | "failed";
  figures: Record<string, number | null>;
};

export type PostCard = {
  post: string; title: string; platform: string; kind: string;
  postedAt: string; marks: MarkView[];
  judgement?: { verdict: "ahead" | "as-expected" | "behind"
    | "too-few-to-judge"; measure: string; actual: number | null;
    median: number | null; peers: number; reason: string };
};

export type NoteFinding = {
  about: string; label: string; direction: "better" | "worse";
  strength: "finding" | "early-sign"; posts: number; says: string;
};

export type AlarmCard = {
  kind: string; subject: string; raisedAt: string; answerBy: string;
  words: string; open: boolean; escalated: boolean;
  answer?: { kind: "action" | "reason"; words: string; at: string };
  /** The operator's own reading of it. */
  figures?: string;
  /** What the client wrote on it, whole, newest first; the operator's. */
  theirWords?: string[];
  /** Words were noted that are no answer: what is still needed, and
   * those words; the operator's. */
  needs?: "chat" | "declared" | "go-on";
  noted?: { by: string; at: string; words: string }[];
};

/** A reading's source and failure, for the operator. */
export type ReadingRow = {
  day: string; platform: string; state: "read" | "failed";
  via: string; readAt: string;
  failure?: { code: string; reason: string; attempts: number };
};

/** One figure of one platform, this period beside the previous one of
 * the same length (4wk). `tone` is never neutral for a fall. Values are
 * rates per 30 days; null where too few days were read to compare. */
export type CompareCard = {
  platform: string; figure: string; length: number;
  direction: "rose" | "fell" | "level" | "not-compared";
  tone: "accent" | "warn" | "neutral";
  now: number | null; previous: number | null; change: number | null;
  changePct: number | null; daysNow: number; daysPrevious: number;
  minDays: number;
  /** The seasons the dates touch; a moon-sighted one is an estimate. */
  seasons: { id: "ramadan" | "eid" | "summer" | "national-day";
    days: number; estimate: boolean }[];
};

/** A corrective step added to the plan because a figure was behind the
 * previous period at the same day (4wk), in the client's words. */
export type PacingCard = {
  platform: string; figure: string; raisedOn: string; periodEnd: string;
  behindPct: number; words: string; held: string[];
};

export type FiguresView = {
  today: string; span: Span; targets: TargetCard[];
  comparisons: CompareCard[]; pacing: PacingCard[];
  unread: UnreadDay[]; posts: PostCard[];
  note?: { week: string; findings: NoteFinding[] } | undefined;
  alarms: AlarmCard[]; readings?: ReadingRow[];
};

/** The words a model or a rival would put in a client's sight: a
 * sentence naming a model, a provider or a tool, or saying how the
 * work was made (4bn), is left out; a rival's name or handle is
 * replaced. Where nothing is left, the text is null. */
const MODEL_NAME = new RegExp("\\b(claude|anthropic|gpt|openai|gemini|"
  + "llama|mistral|opus|sonnet|haiku|fable|llm|language model)\\b", "i");

export function scrubForClient(text: string,
  rivals: readonly string[]): string | null {
  const names = rivals.map((r) => r.trim()).filter((r) => r.length >= 3)
    .sort((a, b) => b.length - a.length);
  const sentences = text.split(/(?<=[.!?؟])\s+/)
    .filter((s) => !MODEL_NAME.test(s)
      && marketingClientWordIn(s) === null)
    .map((s) => names.reduce((acc, n) => acc.replace(
      new RegExp(n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"),
      "a similar business"), s));
  const out = sentences.join(" ").trim();
  return out === "" ? null : out;
}

const RANK: Record<Standing, number> = { behind: 0, "not-read": 1,
  "on-the-path": 2, ahead: 3 };

/** The one standing that stands for several: the worst comes first. */
export function overall(list: readonly Standing[]): Standing {
  if (list.length === 0) return "not-read";
  return [...list].sort((a, b) => RANK[a] - RANK[b])[0] as Standing;
}

/** Whole days between two dates (b minus a). */
export const daysBetween = (a: string, b: string): number =>
  Math.round((Date.parse(`${b}T00:00:00Z`)
    - Date.parse(`${a}T00:00:00Z`)) / 86_400_000);

/** How old an alarm is, in whole days. */
export const ageInDays = (raisedAt: string, nowIso: string): number =>
  Math.max(0, Math.floor((Date.parse(nowIso) - Date.parse(raisedAt))
    / 86_400_000));
