// The floor gate's verdict (LEDGER 4mg): our picture or page judged blind
// beside live captures of three floor sites of its sector. Ours must be
// at least equal to the lowest floor site on every criterion and to
// their median overall; otherwise the work goes back to its maker, at
// most twice, and is then held for the operator. Everything here is
// computed by code from the scores; a stored verdict whose figures do not
// follow from its scores is refused, never trusted (LEDGER 4lc).
import { z } from "zod";
import { Timestamp, text } from "./primitives";
import { MarketingClientId } from "./marketing-product-ids";
import { MarketingFloorSector } from "./marketing-floor";

/** The ten points of the floor (LEDGER 4mi), in the owner's order:
 * type, colour, layout and grid, navigation and menus (desktop, phone,
 * footer, the way to the action), imagery, motion, interaction (buttons,
 * links, forms and their states), content clarity, speed, and the phone
 * experience as a whole. */
export const MARKETING_FLOOR_CRITERIA = ["type", "colour", "layout",
  "navigation", "imagery", "motion", "interaction", "clarity", "speed",
  "phone"] as const;
export type MarketingFloorCriterion =
  typeof MARKETING_FLOOR_CRITERIA[number];
/** Scored by the judge seat; speed comes from the capture's measures. */
export const MARKETING_FLOOR_JUDGED = MARKETING_FLOOR_CRITERIA.filter(
  (c) => c !== "speed");
/** What a concept picture can show (LEDGER 4mi): type, colour, layout,
 * imagery and clarity always, navigation where a menu is drawn. The
 * rest are for a built page, judged on all ten. */
export const MARKETING_FLOOR_PICTURE_POINTS = ["type", "colour", "layout",
  "imagery", "clarity"] as const;
export const MARKETING_FLOOR_SITES_SHOWN = 3;
/** The first judgement and the two returns the maker is given. */
export const MARKETING_FLOOR_ROUNDS_MAX = 3;

const Score = z.number().min(0).max(10).nullable();
/** A score from 0 to 10 for each point; null where it was not judged
 * (a still picture has no film, no load time and no phone). */
export const MarketingFloorScores = z.strictObject(Object.fromEntries(
  MARKETING_FLOOR_CRITERIA.map((c) => [c, Score])) as Record<
  MarketingFloorCriterion, typeof Score>);
export type MarketingFloorScores = z.infer<typeof MarketingFloorScores>;

const mean = (v: number[]) => v.length === 0 ? 0
  : Math.round(v.reduce((a, b) => a + b, 0) / v.length * 100) / 100;

/** A page's speed from the capture's measures, 0 to 10: the largest
 * paint, else the load. Null when neither was measured. */
export function marketingFloorSpeed(m: { lcpMs: number | null;
  loadMs: number | null }): number | null {
  const [v, fast, slow] = m.lcpMs !== null ? [m.lcpMs, 1200, 6000]
    : m.loadMs !== null ? [m.loadMs, 2000, 8000] : [null, 0, 0];
  if (v === null) return null;
  const s = 10 * (slow - Math.min(Math.max(v, fast), slow)) / (slow - fast);
  return Math.round(s * 10) / 10;
}

export type MarketingFloorFall = { criterion: MarketingFloorCriterion
  | "overall"; ours: number; floor: number };
export type MarketingFloorComparison = {
  lowest: MarketingFloorScores; median: number; oursOverall: number;
  falls: MarketingFloorFall[]; skipped: MarketingFloorCriterion[] };

/** The criteria compared: those ours was judged on. */
const judged = (ours: MarketingFloorScores) =>
  MARKETING_FLOOR_CRITERIA.filter((c) => ours[c] !== null);

const median = (v: number[]) => [...v].sort((a, b) => a - b)[
  Math.floor(v.length / 2)] ?? 0;

/** Ours against the floor sites' scores: the lowest of the floor on each
 * criterion, the median overall, and what falls short. */
export function marketingFloorCompare(ours: MarketingFloorScores,
  floor: MarketingFloorScores[]): MarketingFloorComparison {
  const used = judged(ours);
  const lowest = Object.fromEntries(MARKETING_FLOOR_CRITERIA.map(
    (c) => [c, null])) as MarketingFloorScores;
  const falls: MarketingFloorFall[] = [];
  for (const c of used) {
    const seen = floor.map((f) => f[c]).filter((x): x is number =>
      x !== null);
    if (seen.length === 0) continue;
    lowest[c] = Math.min(...seen);
    if ((ours[c] as number) < lowest[c]) falls.push({ criterion: c,
      ours: ours[c] as number, floor: lowest[c] });
  }
  const over = (s: MarketingFloorScores) => mean(used.map((c) => s[c])
    .filter((x): x is number => x !== null));
  const mid = median(floor.map(over));
  const mine = over(ours);
  if (mine < mid) falls.push({ criterion: "overall", ours: mine,
    floor: mid });
  return { lowest, median: mid, oursOverall: mine, falls,
    skipped: MARKETING_FLOOR_CRITERIA.filter((c) => !used.includes(c)) };
}

/** What the verdict says to do (a guideline not met counts like a fall
 * short, LEDGER 4mj): pass, send the work back to its maker
 * (a picture to the generation step, a page to the make step), or hold
 * it for the operator once the returns are used. A re-skin of a floor
 * site (LEDGER 4mt) sends it back whatever the scores say. */
export function marketingFloorOutcome(falls: unknown[], round: number,
  unmet = 0, reskins = 0): "pass" | "back" | "held" {
  if (falls.length + unmet + reskins === 0) return "pass";
  return round < MARKETING_FLOOR_ROUNDS_MAX ? "back" : "held";
}

const Url = z.url();
const shape = {
  jobNumber: z.string().regex(/^(C-\d{4}-J\d{3}|INT-[a-z0-9][a-z0-9-]*)$/),
  kind: z.enum(["pictures", "page"]),
  /** A concept id for a picture, `v<n>` for the build's version n. */
  subject: text(1, 120),
  round: z.number().int().min(1).max(MARKETING_FLOOR_ROUNDS_MAX),
  sector: z.union([MarketingFloorSector, z.literal("all")]),
  /** The model that judged, as the call reported it: the creative
   * director's seat in org/runtime.json (LEDGER 4ly, 4mk). */
  judge: text(1, 80),
  costUsd: z.number().min(0),
  /** The order the four were shown in, blind: "ours" or a floor
   * site's address, first to last. */
  shown: z.array(z.union([z.literal("ours"), Url])).length(4),
  ours: MarketingFloorScores,
  floor: z.array(z.strictObject({ url: Url, scores: MarketingFloorScores }))
    .length(MARKETING_FLOOR_SITES_SHOWN),
  lowest: MarketingFloorScores,
  median: z.number().min(0).max(10),
  oursOverall: z.number().min(0).max(10),
  falls: z.array(z.strictObject({
    criterion: z.enum([...MARKETING_FLOOR_CRITERIA, "overall"]),
    ours: z.number(), floor: z.number() })),
  skipped: z.array(z.enum(MARKETING_FLOOR_CRITERIA)),
  /** The sector's guidelines, each met or not met (LEDGER 4mj). Empty
   * only where none are written yet. Any not met sends the work back
   * like a low score: the outcome follows from the falls and these. */
  guidelines: z.array(z.strictObject({ id: text(1, 40), met: z.boolean(),
    note: text(1, 300).optional() })).max(60),
  /** The floor sites ours re-skins (LEDGER 4mt): the judge's "yes" on
   * a site shown, or the layout fingerprint's match with any floor
   * site. Any one sends the work back whatever the scores; the reason
   * goes to the makers. */
  reskin: z.array(z.strictObject({ url: Url,
    by: z.enum(["judge", "layout"]), reason: text(1, 300) })).max(60)
    .default([]),
  /** What the judge was not given (a film too large to send). */
  notes: z.array(text(1, 300)).max(12),
  outcome: z.enum(["pass", "back", "held"]),
  at: Timestamp,
};
type Shape = { [K in keyof typeof shape]: z.infer<typeof shape[K]> };

/** Why a verdict's figures do not follow from its scores; []. */
export function marketingFloorFigureProblems(v: Shape): string[] {
  const c = marketingFloorCompare(v.ours, v.floor.map((f) => f.scores));
  const same = (a: unknown, b: unknown) =>
    JSON.stringify(a) === JSON.stringify(b);
  const out: string[] = [];
  if (!same(c.lowest, v.lowest)) out.push("lowest is not the lowest");
  if (c.median !== v.median) out.push("median is not the median");
  if (c.oursOverall !== v.oursOverall) out.push("overall is not the mean");
  if (!same(c.falls, v.falls)) out.push("falls are not what falls short");
  if (!same(c.skipped, v.skipped)) out.push("skipped is not what was "
    + "not judged");
  const unmet = v.guidelines.filter((g) => !g.met).length;
  if (v.outcome !== marketingFloorOutcome(c.falls, v.round, unmet,
    v.reskin.length)) {
    out.push("the outcome does not follow from the falls, the guidelines "
      + "not met, the re-skins and the round");
  }
  if (judged(v.ours).length === 0 && v.reskin.length === 0) {
    out.push("ours was not judged on any point and no re-skin sends it "
      + "back");
  }
  if (new Set(v.guidelines.map((g) => g.id)).size !== v.guidelines.length) {
    out.push("a guideline is listed twice");
  }
  const want = ["ours", ...v.floor.map((f) => f.url)].sort();
  if (!same([...v.shown].sort(), want) || new Set(v.shown).size !== 4) {
    out.push("shown is ours and the three floor sites, each once");
  }
  return out;
}

const check = (v: Shape, ctx: z.RefinementCtx) => {
  for (const message of marketingFloorFigureProblems(v)) {
    ctx.addIssue({ code: "custom", path: [], message });
  }
  if (v.kind === "page" && !/^v\d+$/.test(v.subject)) {
    ctx.addIssue({ code: "custom", path: ["subject"],
      message: "a page's subject is the build version, v<n>" });
  }
};

/** One verdict of the floor gate. */
export const MarketingFloorVerdict = z.strictObject(shape)
  .superRefine(check);
export type MarketingFloorVerdict = z.infer<typeof MarketingFloorVerdict>;

/** A verdict as filed on a client's job. Key: job, kind, subject and
 * round. Written once. */
export const MarketingFloorFiled = z.strictObject({
  client: MarketingClientId, ...shape }).superRefine(check);
export type MarketingFloorFiled = z.infer<typeof MarketingFloorFiled>;

export const marketingFloorKey = (v: { jobNumber: string; kind: string;
  subject: string; round: number }) =>
  `${v.jobNumber}/${v.kind}/${v.subject}/r${v.round}`;

type Row = Pick<MarketingFloorVerdict, "kind" | "subject" | "round"
  | "outcome">;

/** Why a verdict may not follow the ones before it: rounds run one by
 * one from 1, each after a "back", and nothing follows a pass or a hold. */
export function marketingFloorRoundProblems(prior: Row[], next: Row):
  string[] {
  const same = prior.filter((p) => p.kind === next.kind
    && p.subject === next.subject).sort((a, b) => a.round - b.round);
  const out: string[] = [];
  if (next.round !== same.length + 1) {
    out.push(`floor gate: round ${next.round} of ${next.subject} follows `
      + `${same.length} earlier round(s); rounds run one by one`);
  }
  if (same.some((p) => p.outcome !== "back")) {
    out.push(`floor gate: ${next.subject} was already passed or held`);
  }
  return out;
}

/** Why work may not be shown: each subject needs a verdict that passed.
 * `at` says what is about to happen ("shown to the client"). */
export function marketingFloorShownProblems(verdicts: Row[],
  kind: Row["kind"], subjects: string[], at: string): string[] {
  return subjects.filter((s) => !verdicts.some((v) => v.kind === kind
    && v.subject === s && v.outcome === "pass")).map((s) =>
    `floor gate: ${s} has no passing floor verdict; it is not ${at}`);
}
