// The floor gate's judge (LEDGER 4mg): our picture or page is shown to the
// creative director's seat (the Gemini model of org/runtime.json,
// metered; 4ly, 4mk) beside
// live captures of three floor sites of its sector, unlabelled and in a
// random order that a caller can fix. The seat scores each on type,
// layout, imagery, motion and content clarity; speed comes from the
// capture's own measures, never from the model. Code compares (the
// contract), so the verdict is the same whoever reads it. Everything
// paid or live is a port: the capture and the judge are given in.
import {
  MARKETING_FLOOR_JUDGE_MODEL, MARKETING_FLOOR_JUDGED,
  MARKETING_FLOOR_SITES, MARKETING_FLOOR_SITES_SHOWN, MarketingFloorVerdict,
  marketingFloorCompare, marketingFloorFor, marketingFloorOutcome,
  marketingFloorSectorOf, marketingFloorSpeed,
  type MarketingFloorScores,
} from "@payroll/contract";

export type MarketingFloorFile = { name: string; bytes: Uint8Array };
/** A capture: its pictures (and film, where it has one) and measures. */
export type MarketingFloorCapture = {
  files: MarketingFloorFile[]; notes?: string[];
  measures?: { lcpMs: number | null; loadMs: number | null } | null };
export type MarketingFloorJudgeDeps = {
  /** A live capture of a floor site (desktop and phone, and a film). */
  capture: (url: string) => Promise<MarketingFloorCapture>;
  /** The judge seat: one call, metered by the caller. */
  judge: (i: { task: string; files: MarketingFloorFile[] }) =>
    Promise<{ text: string; costUsd: number }>;
  /** The random order, injectable so a run can be replayed. */
  shuffle: <T>(items: T[]) => T[];
  now: () => string;
};
export type MarketingFloorJudgeInput = {
  job: string; kind: "pictures" | "page"; subject: string; round: number;
  /** The business's sector, in a floor sector's name or its own words. */
  sector: string; ours: MarketingFloorCapture;
};

const LABELS = ["A", "B", "C", "D"] as const;
export type MarketingFloorEntry = { who: string;
  cap: MarketingFloorCapture };
type Entry = MarketingFloorEntry;

/** Every floor site in the order to try them: the sector's own first,
 * then the rest of the set (property has two, a capture can fail). */
export function marketingFloorOrder(sector: string,
  shuffle: MarketingFloorJudgeDeps["shuffle"]) {
  const own = shuffle([...marketingFloorFor(sector)]);
  const rest = shuffle(MARKETING_FLOOR_SITES.filter((s) =>
    !own.includes(s)));
  return [...own, ...rest];
}

/** The three sites first shown for a sector. */
export const marketingFloorPick = (sector: string,
  shuffle: MarketingFloorJudgeDeps["shuffle"]) =>
  marketingFloorOrder(sector, shuffle).slice(0, MARKETING_FLOOR_SITES_SHOWN);

/** Captures three floor sites, in the order given. A site that cannot be
 * captured (refused, too heavy, too slow) is replaced by the next one
 * and said so; with none left, the judgement stops. */
async function captureThree(d: MarketingFloorJudgeDeps, sector: string) {
  const got: Entry[] = [];
  const sites: ReturnType<typeof marketingFloorOrder> = [];
  const notes: string[] = [];
  for (const s of marketingFloorOrder(sector, d.shuffle)) {
    if (got.length === MARKETING_FLOOR_SITES_SHOWN) break;
    try {
      got.push({ who: s.url, cap: await d.capture(s.url) });
      sites.push(s);
    } catch (e) {
      notes.push(`${s.url} was not captured and was replaced: ${String(
        (e as Error).message).split("\n")[0]!.slice(0, 160)}`);
    }
  }
  if (got.length < MARKETING_FLOOR_SITES_SHOWN) {
    throw new Error("floor judge: fewer than three floor sites could be "
      + `captured; ${notes.join("; ")}`);
  }
  return { got, sites, notes };
}

/** A file's name for the judge: its letter and view, nothing else. */
const blindName = (i: number, f: MarketingFloorFile) => `${LABELS[i]}-${f.name
  .replace(/\.[^.]+$/, "").replace(/[^a-z]/gi, "")}.${f.name.split(".")
  .pop()}`;

/** The judge's files, named only by letter and view: nothing in a name
 * says whose it is. */
const blindFiles = (order: Entry[]): MarketingFloorFile[] =>
  order.flatMap((e, i) => e.cap.files.map((f) => ({
    name: blindName(i, f), bytes: f.bytes })));

/** The judge's task: the four, blind, and the form of the answer. */
export function marketingFloorTask(order: Entry[], kind: string): string {
  const names = (e: Entry, i: number) => `${LABELS[i]}: ${e.cap.files
    .map((f) => blindName(i, f)).join(", ")}`;
  return [`Four ${kind === "page" ? "web pages" : "landing-page pictures"}`
    + ", unlabelled; you are not told whose any is. Files by letter:",
  ...order.map(names), "Score each from 0 to 10 on: "
    + `${MARKETING_FLOOR_JUDGED.join(", ")}. Type: families, scale, `
    + "rhythm. Layout: grid, hierarchy, spacing. Imagery: the quality "
    + "and fit of picture, 3D and film. Motion: judge from the film "
    + "where there is one; null where a letter has no film. Clarity: how "
    + "fast a stranger knows what is sold and to whom. Judge only what "
    + "you see. Reply with one JSON object only: {\"A\": {\"type\": n, "
    + "\"layout\": n, \"imagery\": n, \"motion\": n or null, "
    + "\"clarity\": n}, ...} for every letter."].join("\n");
}

type Judged = Record<string, Partial<Record<
  typeof MARKETING_FLOOR_JUDGED[number], number | null>>>;

/** The judge's scores by letter; throws when one is missing or wrong. */
export function marketingFloorParse(answer: string): Judged {
  const m = /\{[\s\S]*\}/.exec(answer);
  if (!m) throw new Error("floor judge: the answer had no scores");
  const j = JSON.parse(m[0]) as Judged;
  for (const l of LABELS) {
    for (const c of MARKETING_FLOOR_JUDGED) {
      const v = j[l]?.[c];
      const bare = c === "motion" && v === null;
      if (!bare && !(typeof v === "number" && v >= 0 && v <= 10)) {
        throw new Error(`floor judge: ${l}.${c} is missing or not 0 to 10`);
      }
    }
  }
  return j;
}

function scoresOf(j: Judged[string], cap: MarketingFloorCapture,
  still: boolean): MarketingFloorScores {
  const m = cap.measures;
  return { type: j?.type ?? null, layout: j?.layout ?? null,
    imagery: j?.imagery ?? null, clarity: j?.clarity ?? null,
    motion: still ? null : j?.motion ?? null,
    speed: still || !m ? null : marketingFloorSpeed(m) };
}

/** Judges ours beside three floor sites and returns the verdict. */
export async function marketingFloorJudge(d: MarketingFloorJudgeDeps,
  i: MarketingFloorJudgeInput): Promise<MarketingFloorVerdict> {
  const { got: caps, sites, notes } = await captureThree(d, i.sector);
  const order = d.shuffle<Entry>([{ who: "ours", cap: i.ours },
    ...caps]);
  const r = await d.judge({ task: marketingFloorTask(order, i.kind),
    files: blindFiles(order) });
  const j = marketingFloorParse(r.text);
  const still = i.kind === "pictures";
  const by = (who: string) => {
    const at = order.findIndex((e) => e.who === who);
    return scoresOf(j[LABELS[at] as string] ?? {}, order[at]!.cap,
      still && who === "ours");
  };
  const ours = by("ours");
  if (!still && (ours.motion === null || ours.speed === null)) {
    throw new Error("floor judge: a page needs a motion score and a "
      + "measured speed; the capture gave one of them none");
  }
  const floor = sites.map((s) => ({ url: s.url, scores: by(s.url) }));
  const c = marketingFloorCompare(ours, floor.map((f) => f.scores));
  return MarketingFloorVerdict.parse({ jobNumber: i.job, kind: i.kind,
    subject: i.subject, round: i.round,
    sector: marketingFloorSectorOf(i.sector) ?? "all",
    judge: MARKETING_FLOOR_JUDGE_MODEL, costUsd: r.costUsd,
    shown: order.map((e) => e.who), ours, floor, ...c,
    notes: [...notes, ...order.flatMap((e) => e.cap.notes ?? [])],
    outcome: marketingFloorOutcome(c.falls, i.round), at: d.now() });
}
