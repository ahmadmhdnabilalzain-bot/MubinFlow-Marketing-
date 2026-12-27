// The floor gate's verdict (LEDGER 4mg, 4mw): our picture or page judged
// blind beside live captures of three floor sites of its sector. Ours
// must be at least the highest floor score on every point and, on
// aesthetics, usability and originality, at least the best floor site
// plus the margin (noticeably above it); otherwise the work goes back to
// its maker, at most twice, and is then held for the operator.
// Everything here is computed by code from the scores; a stored
// verdict whose figures do not follow from its scores is refused, never
// trusted (LEDGER 4lc).
import { marketingSameValues } from "./marketing-same";
import { z } from "zod";
import { Timestamp, text } from "./primitives";
import { MarketingClientId } from "./marketing-product-ids";
import { MarketingFloorSector } from "./marketing-floor";
import { marketingVerdictCounts } from "./marketing-verdict-void";
import margin from "../../../org/floor-margin.json";
import { boundedText } from "./marketing-bounds";
import { MarketingConsult } from "./marketing-consult";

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

/** Where ours may be null with a reason that what the point scores is
 * absent from the piece (no words in a picture, no motion in a still):
 * at most this many points, a guard against dodging a hard point. */
export const MARKETING_FLOOR_ABSENT_MAX = 3;
/** Never absent: every picture and page has a layout and a palette. */
export const MARKETING_FLOOR_ALWAYS_PRESENT = ["layout", "colour"] as const;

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

/** The three summaries of the owner's "noticeably above" (LEDGER 4mw):
 * aesthetics is the mean of type, colour, layout, imagery and motion;
 * usability the mean of navigation, interaction, clarity, speed and
 * phone; originality is the judge's own score. A picture has only the
 * points it keeps. */
export const MARKETING_FLOOR_SUMMARIES = ["aesthetics", "usability",
  "originality"] as const;
export type MarketingFloorSummaryId =
  typeof MARKETING_FLOOR_SUMMARIES[number];
const AESTHETICS = ["type", "colour", "layout", "imagery",
  "motion"] as const;
const USABILITY = ["navigation", "interaction", "clarity", "speed",
  "phone"] as const;

/** How far above the best floor site each summary must be, one number
 * for all three, held in org/floor-margin.json (LEDGER 4mw). */
export const MARKETING_FLOOR_MARGIN: number = margin.margin;

const Summary = z.strictObject({ aesthetics: Score, usability: Score,
  originality: Score });
export type MarketingFloorSummary = z.infer<typeof Summary>;

export type MarketingFloorFall = { criterion: MarketingFloorCriterion
  | MarketingFloorSummaryId; ours: number; floor: number };
/** Originality as the judge gave it: ours, and each floor site's. */
export type MarketingFloorOriginality = { ours: number | null;
  floor: (number | null)[] };
export type MarketingFloorComparison = {
  best: MarketingFloorScores; oursOverall: number;
  summary: { ours: MarketingFloorSummary; best: MarketingFloorSummary };
  falls: MarketingFloorFall[]; skipped: MarketingFloorCriterion[] };

/** The criteria compared: those ours was judged on. */
const judged = (ours: MarketingFloorScores) =>
  MARKETING_FLOOR_CRITERIA.filter((c) => ours[c] !== null);

const meanOf = (s: MarketingFloorScores, of: readonly
  MarketingFloorCriterion[], used: MarketingFloorCriterion[]) => {
  const v = of.filter((c) => used.includes(c)).map((c) => s[c])
    .filter((x): x is number => x !== null);
  return v.length === 0 ? null : mean(v);
};

const summaryOf = (s: MarketingFloorScores, used:
  MarketingFloorCriterion[], originality: number | null):
  MarketingFloorSummary => ({ aesthetics: meanOf(s, AESTHETICS, used),
  usability: meanOf(s, USABILITY, used), originality });

const top = (v: (number | null)[]) => {
  const n = v.filter((x): x is number => x !== null);
  return n.length === 0 ? null : Math.max(...n);
};

/** Ours against the floor sites shown (LEDGER 4mw): on every point at
 * least the highest floor score, and on each of the three summaries at
 * least the best floor site's plus the margin. Each fall names the
 * point, ours and the score to reach. */
export function marketingFloorCompare(ours: MarketingFloorScores,
  floor: MarketingFloorScores[], originality: MarketingFloorOriginality =
  { ours: null, floor: [] }): MarketingFloorComparison {
  const used = judged(ours);
  const best = Object.fromEntries(MARKETING_FLOOR_CRITERIA.map(
    (c) => [c, null])) as MarketingFloorScores;
  const falls: MarketingFloorFall[] = [];
  for (const c of used) {
    const hi = top(floor.map((f) => f[c]));
    if (hi === null) continue;
    best[c] = hi;
    if ((ours[c] as number) < hi) falls.push({ criterion: c,
      ours: ours[c] as number, floor: hi });
  }
  const mine = summaryOf(ours, used, originality.ours);
  const theirs = floor.map((f, i) => summaryOf(f, used,
    originality.floor[i] ?? null));
  const hi = Object.fromEntries(MARKETING_FLOOR_SUMMARIES.map((k) =>
    [k, top(theirs.map((t) => t[k]))])) as MarketingFloorSummary;
  for (const k of MARKETING_FLOOR_SUMMARIES) {
    const need = hi[k] === null ? null : Math.round((hi[k] as number
      + MARKETING_FLOOR_MARGIN) * 100) / 100;
    if (mine[k] !== null && need !== null && (mine[k] as number) < need) {
      falls.push({ criterion: k, ours: mine[k] as number, floor: need });
    }
  }
  return { best, summary: { ours: mine, best: hi }, falls,
    oursOverall: mean(used.map((c) => ours[c]).filter(
      (x): x is number => x !== null)),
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
export const MarketingFloorJob = z.string()
  .regex(/^(C-\d{4}-J\d{3}|INT-[a-z0-9][a-z0-9-]*)$/);
const shape = {
  jobNumber: MarketingFloorJob,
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
  // bound: rule: ours and the three sites of the floor
  shown: z.array(z.union([z.literal("ours"), Url])).length(4),
  ours: MarketingFloorScores,
  /** Originality is the judge's own score for each candidate (LEDGER
   * 4mw); null where nothing was judged (the layout fingerprint). */
  oursOriginality: Score,
  /** Why ours has no score on a point the judge could have scored: the
   * judge's short reason that what it scores is absent from the piece
   * (LEDGER 4mw). Only for a point that is null in `ours`. */
  absent: z.partialRecord(z.enum(MARKETING_FLOOR_CRITERIA),
    text(1, 200)).optional(),
  floor: z.array(z.strictObject({ url: Url, scores: MarketingFloorScores,
    // bound: rule: the floor is the sites the judge was shown
    originality: Score })).length(MARKETING_FLOOR_SITES_SHOWN),
  /** The highest floor score on each point. */
  best: MarketingFloorScores,
  summary: z.strictObject({ ours: Summary, best: Summary }),
  oursOverall: z.number().min(0).max(10),
  /** What fell short: the point (or summary), ours and the score to
   * reach (the highest floor score; for a summary, the best plus the
   * margin). */
  falls: z.array(z.strictObject({
    criterion: z.enum([...MARKETING_FLOOR_CRITERIA,
      ...MARKETING_FLOOR_SUMMARIES]),
    ours: z.number(), floor: z.number() })),
  skipped: z.array(z.enum(MARKETING_FLOOR_CRITERIA)),
  /** The sector's guidelines, each met or not met (LEDGER 4mj). Empty
   * only where none are written yet. Any not met sends the work back
   * like a low score: the outcome follows from the falls and these. */
  guidelines: z.array(z.strictObject({ id: boundedText(1, 40, "id"),
    met: z.boolean(),
    note: text(1, 300).optional() })),
  /** Where ours is the picture of a concept (LEDGER 4qh): the judge's
   * mark on whether it shows the concept's layout, section order,
   * palette and hero. One not met sends ours back like a guideline. */
  matches: z.array(z.strictObject({
    point: z.enum(["layout", "order", "palette", "hero"]),
    // bound: id: one entry for each of the four points
    met: z.boolean(), note: text(1, 300).optional() })).max(4).optional(),
  /** The floor sites ours re-skins (LEDGER 4mt): the judge's "yes" on
   * a site shown, or the layout fingerprint's match with any floor
   * site. Any one sends the work back whatever the scores; the reason
   * goes to the makers. */
  reskin: z.array(z.strictObject({ url: Url,
    by: z.enum(["judge", "layout"]), reason: text(1, 300) }))
    .default([]),
  /** What the judge was not given (a film too large to send). */
  notes: z.array(text(1, 300)),
  outcome: z.enum(["pass", "back", "held"]),
  at: Timestamp,
  /** The judge's talk with the maker (channel `floor-judge`). */
  talk: MarketingConsult.optional(),
  /** The order the piece was judged for: a release reads it here. */
  orderFile: text(1, 500).optional(),
};
type Shape = z.infer<z.ZodObject<typeof shape>>;

/** Why the reasons for ours being absent on a point are not allowed. */
export function marketingFloorAbsentProblems(ours: MarketingFloorScores,
  absent: Partial<Record<MarketingFloorCriterion, string>>): string[] {
  const keys = Object.keys(absent) as MarketingFloorCriterion[];
  const out: string[] = [];
  if (keys.some((c) => ours[c] !== null)) {
    out.push("a reason is given for a point ours was scored on");
  }
  if (keys.length > MARKETING_FLOOR_ABSENT_MAX) {
    out.push(`more than ${MARKETING_FLOOR_ABSENT_MAX} points are absent`);
  }
  if (keys.some((c) => (MARKETING_FLOOR_ALWAYS_PRESENT as readonly string[])
    .includes(c))) out.push("layout and colour are never absent");
  return out;
}

/** Why a verdict's figures do not follow from its scores; []. */
export function marketingFloorFigureProblems(v: Shape): string[] {
  const c = marketingFloorCompare(v.ours, v.floor.map((f) => f.scores),
    { ours: v.oursOriginality, floor: v.floor.map((f) => f.originality) });
  const out: string[] = [];
  if (!marketingSameValues(c.best, v.best)) out.push("best is not the highest");
  if (!marketingSameValues(c.summary, v.summary)) out.push("summary is not what the "
    + "scores give");
  if (c.oursOverall !== v.oursOverall) out.push("overall is not the mean");
  if (!marketingSameValues(c.falls, v.falls)) out.push("falls are not what falls short");
  if (!marketingSameValues(c.skipped, v.skipped)) out.push("skipped is not what was "
    + "not judged");
  // the outcome comes from what was measured and nothing else: a hard
  // rule held by code stands above a manager's ruling on the floor talk
  const unmet = v.guidelines.filter((g) => !g.met).length
    + (v.matches ?? []).filter((x) => !x.met).length;
  if (v.outcome !== marketingFloorOutcome(c.falls, v.round, unmet,
    v.reskin.length)) {
    out.push("the outcome does not follow from the falls, the guidelines "
      + "not met, the re-skins and the round");
  }
  if (judged(v.ours).length > 0 && [v.oursOriginality,
    ...v.floor.map((f) => f.originality)].some((o) => o === null)) {
    out.push("a candidate has no originality score");
  }
  if (judged(v.ours).length === 0 && v.reskin.length === 0) {
    out.push("ours was not judged on any point and no re-skin sends it "
      + "back");
  }
  out.push(...marketingFloorAbsentProblems(v.ours, v.absent ?? {}));
  if (new Set(v.guidelines.map((g) => g.id)).size !== v.guidelines.length) {
    out.push("a guideline is listed twice");
  }
  const want = ["ours", ...v.floor.map((f) => f.url)].sort();
  if (!marketingSameValues([...v.shown].sort(), want) || new Set(v.shown).size !== 4) {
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
  | "outcome"> & { at?: string };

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
  if (same.some((p) => p.outcome !== "back"
    && marketingVerdictCounts(p))) {
    out.push(`floor gate: ${next.subject} was already passed or held`);
  }
  return out;
}

/** Why work may not be shown: each subject needs a verdict that passed.
 * `at` says what is about to happen ("shown to the client"). */
export function marketingFloorShownProblems(verdicts: Row[],
  kind: Row["kind"], subjects: string[], at: string): string[] {
  return subjects.filter((s) => !verdicts.some((v) => v.kind === kind
    && v.subject === s && v.outcome === "pass"
    && marketingVerdictCounts(v))).map((s) =>
    `floor gate: ${s} has no passing floor verdict; it is not ${at}`);
}
