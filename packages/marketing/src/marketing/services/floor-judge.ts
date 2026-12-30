// The floor gate's judge (LEDGER 4mg): our picture or page is shown to the
// creative director's seat (the model of org/runtime.json, metered;
// LEDGER 4ly, 4mk) beside live captures of three floor sites of its
// sector, unlabelled and in a random order that a caller can fix. The
// seat scores each on the ten points of the floor (LEDGER 4mi); speed
// comes from the
// capture's own measures, never from the model. Code compares (the
// contract), so the verdict is the same whoever reads it. Everything
// paid or live is a port: the capture and the judge are given in.
import { EYE_QUESTION }
  from "../../../../../tools/lib/eye-question.mjs";
import {
  marketingFloorReskinAsk, marketingFloorReskins,
} from "./floor-reskin";
import {
  MARKETING_FLOOR_ABSENT_MAX, MARKETING_FLOOR_ALWAYS_PRESENT,
  MARKETING_FLOOR_CRITERIA, MARKETING_FLOOR_JUDGED,
  MARKETING_FLOOR_PICTURE_POINTS,
  MARKETING_FLOOR_SITES, MARKETING_FLOOR_SITES_SHOWN, MarketingFloorVerdict,
  marketingFloorCompare, marketingFloorFor, marketingFloorOutcome,
  marketingFloorSectorOf, marketingFloorSpeed,
  type MarketingFloorCriterion, type MarketingFloorScores,
} from "@payroll/contract";
import {
  marketingFloorMatchAsk, marketingFloorMatches,
} from "./floor-match";
import { marketingEnsureReferences } from "./references";
import { marketingStandardsFor } from "./standards";
import {
  MARKETING_JUDGE_WORDS, marketingFloorTalk, marketingFloorTalkId,
  marketingJudgeWords, type MarketingJudgeTalkDeps,
} from "./talks-n-judge";

export type MarketingFloorFile = { name: string; bytes: Uint8Array };
/** A capture: its pictures (and film, where it has one) and measures. */
export type MarketingFloorCapture = {
  files: MarketingFloorFile[]; notes?: string[];
  measures?: { lcpMs: number | null; loadMs: number | null } | null };
export type MarketingFloorJudgeDeps = MarketingJudgeTalkDeps & {
  /** A live capture of a floor site (desktop and phone, and a film). */
  capture: (url: string) => Promise<MarketingFloorCapture>;
  /** The judge seat: one call, metered by the caller. */
  judge: (i: { task: string; files: MarketingFloorFile[] }) =>
    Promise<{ text: string; costUsd: number; model: string }>;
  /** The random order, injectable so a run can be replayed. */
  shuffle: <T>(items: T[]) => T[];
  now: () => string;
};
export type MarketingFloorJudgeInput = {
  /** The maker's own words on the piece it hands in. */
  words?: string;
  job: string; kind: "pictures" | "page"; subject: string; round: number;
  /** The business's sector, in a floor sector's name or its own words. */
  sector: string; ours: MarketingFloorCapture;
  /** The concept ours is the picture of (LEDGER 4qh): the judge says
   * whether ours matches it; a point not met sends ours back. */
  concept?: string;
  /** The agent who made ours; a page's is the web developer. */
  maker?: string;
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
  const order = marketingFloorOrder(sector, d.shuffle);
  const grab = async (s: (typeof order)[number]) => {
    try { return { s, e: { who: s.url, cap: await d.capture(s.url) } }; }
    catch (e) {
      notes.push(`${s.url} was not captured and was replaced: ${String(
        (e as Error).message).split("\n")[0]!}`);
      return null;
    }
  };
  const keep = (x: Awaited<ReturnType<typeof grab>>) => {
    if (x) { got.push(x.e); sites.push(x.s); }
  };
  // The first three are captured together (in order of the list); a
  // failed one is replaced, one at a time, by the next in order.
  const first = order.slice(0, MARKETING_FLOOR_SITES_SHOWN);
  (await Promise.all(first.map(grab))).forEach(keep);
  for (const s of order.slice(MARKETING_FLOOR_SITES_SHOWN)) {
    if (got.length === MARKETING_FLOOR_SITES_SHOWN) break;
    keep(await grab(s));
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

const POINTS = "Type: families, scale, rhythm. Colour: the palette and "
  + "how colours combine (ground, text, accent, contrast). Layout: grid, "
  + "hierarchy, section order, spacing. Navigation: the desktop menu, "
  + "the phone menu, the footer, how a visitor reaches the action; null "
  + "where none is shown. Imagery: the quality and fit of picture, 3D "
  + "and film. Motion: load, scroll, hover and transitions, from the "
  + "film; null where there is no film. Interaction: buttons, links, "
  + "forms and their states, from the film; null where not shown. "
  + "Clarity: how fast a stranger knows what is sold and to whom. "
  + "Phone: the phone experience as a whole, from the phone capture; "
  + "null where there is none. ";

const ABSENT = "Where you give null for a point, add to that candidate's "
  + 'object "absent": {"<point>": "why, in full: what the point '
  + 'scores is not in the piece, e.g. no words in the picture"}; a null '
  + "with no reason is refused. Layout and colour are never null, and "
  + `a candidate has at most ${MARKETING_FLOOR_ABSENT_MAX} nulls. `;

const ORIGINALITY = '"originality" (0 to 10, never null) is how far the '
  + "design goes beyond what is common in its sector; a copy of another "
  + "candidate scores low. ";

/** The judge's task: the four, blind, and the form of the answer. */
export function marketingFloorTask(order: Entry[], kind: string,
  standards = "", concept = ""): string {
  const names = (e: Entry, i: number) => `${LABELS[i]}: ${e.cap.files
    .map((f) => blindName(i, f)).join(", ")}`;
  const form = MARKETING_FLOOR_JUDGED.map((c) => `\"${c}\": n or null`)
    .join(", ");
  return [EYE_QUESTION,
    `Four ${kind === "page" ? "web pages" : "landing-page pictures"}`
    + ", unlabelled; you are not told whose any is. Files by letter:",
  ...order.map(names), "Score each from 0 to 10 on these points, using "
    + `the words: ${MARKETING_FLOOR_JUDGED.join(", ")}. ${POINTS}Judge `
    + "only what you see. Reply with one JSON object only: "
    + `{"A": {${form}, "originality": n}, ...} for every letter. `
    + ABSENT + ORIGINALITY,
  ...marketingFloorMatchAsk(oursLetter(order), concept),
  ...marketingFloorReskinAsk(oursLetter(order),
    floorSites(order).map((f) => f.letter)),
  ...(standards === "" ? [] : [standards])].join("\n");
}

const oursLetter = (order: Entry[]) => LABELS[order.findIndex((e) =>
  e.who === "ours")] as string;
/** Each floor site shown, with the letter it was shown under. */
const floorSites = (order: Entry[]) => order.flatMap((e, i) =>
  e.who === "ours" ? [] : [{ letter: LABELS[i] as string, url: e.who }]);

<<<<<<< HEAD
/** The extra question: each guideline, for the one that is ours. */
function marketingFloorGuidelineAsk(order: Entry[],
  guidelines: { id: string; sentence: string }[]): string[] {
  if (guidelines.length === 0) return [];
  const at = LABELS[order.findIndex((e) => e.who === "ours")];
  return [`Then, for candidate ${at} only, say whether each guideline is `
    + "met, judging only what you see and the measures given. Add to the "
    + 'same JSON object a key "guidelines": {"<id>": {"met": true or '
    + 'false, "note": "why, in full"}, ...} for every id:',
  ...guidelines.map((g) => `- ${g.id}: ${g.sentence}`)];
}

||||||| merged common ancestors
/** The extra question: each guideline, for the one that is ours. */
function marketingFloorGuidelineAsk(order: Entry[],
  guidelines: { id: string; sentence: string }[]): string[] {
  if (guidelines.length === 0) return [];
  const at = LABELS[order.findIndex((e) => e.who === "ours")];
  return [`Then, for candidate ${at} only, say whether each guideline is `
    + "met, judging only what you see and the measures given. Add to the "
    + 'same JSON object a key "guidelines": {"<id>": {"met": true or '
    + 'false, "note": "one short reason"}, ...} for every id:',
  ...guidelines.map((g) => `- ${g.id}: ${g.sentence}`)];
}

=======
>>>>>>> origin/claude/w-fourth-join
type Judged = Record<string, Partial<Record<
  typeof MARKETING_FLOOR_JUDGED[number] | "originality", number | null>>
  & { absent?: Record<string, unknown> }>;
type Absent = Partial<Record<MarketingFloorCriterion, string>>;

/** The judge's scores by letter; throws when one is missing or wrong. */
export function marketingFloorParse(answer: string): Judged {
  const m = /\{[\s\S]*\}/.exec(answer);
  if (!m) throw new Error("floor judge: the answer had no scores");
  const j = JSON.parse(m[0]) as Judged;
  for (const l of LABELS) {
    for (const c of MARKETING_FLOOR_JUDGED) {
      const v = j[l]?.[c];
      if (v !== null && !(typeof v === "number" && v >= 0 && v <= 10)) {
        throw new Error(`floor judge: ${l}.${c} is missing or not 0 to 10`);
      }
    }
    const ab = j[l]?.absent;
    if (ab !== undefined && (typeof ab !== "object" || ab === null)) {
      throw new Error(`floor judge: ${l}.absent is not an object`);
    }
    const o = j[l]?.originality;
    if (!(typeof o === "number" && o >= 0 && o <= 10)) {
      throw new Error(`floor judge: ${l}.originality is missing or not `
        + "0 to 10");
    }
  }
  return j;
}

/** One candidate's ten scores. A still picture of ours keeps only what a
 * picture can show (and navigation where a menu is drawn). */
function scoresOf(j: Judged[string], cap: MarketingFloorCapture,
  still: boolean): MarketingFloorScores {
  const m = cap.measures;
  const keep = (c: typeof MARKETING_FLOOR_JUDGED[number]) =>
    !still || c === "navigation"
    || (MARKETING_FLOOR_PICTURE_POINTS as readonly string[]).includes(c);
  const out = Object.fromEntries(MARKETING_FLOOR_CRITERIA.map((c) => [c,
    c === "speed" ? (still || !m ? null : marketingFloorSpeed(m))
      : keep(c) ? j?.[c] ?? null : null])) as MarketingFloorScores;
  return out;
}

/** The points ours must be judged on: a picture's, or all ten. */
const needed = (still: boolean) => still ? MARKETING_FLOOR_PICTURE_POINTS
  : MARKETING_FLOOR_CRITERIA;

/** The points ours must have a score for, and has none, and gave no
 * reason for: a picture's, or all ten. */
function missing(ours: MarketingFloorScores, still: boolean,
  absent: Absent): string[] {
  return needed(still).filter((c) => ours[c] === null
    && absent[c] === undefined);
}

/** The reasons the judge gave for ours having no score on a point (the
 * ones it was asked for); throws (a slip, asked again once) when a null
 * has no reason, when layout or colour is null, or when ours has more
 * nulls than MARKETING_FLOOR_ABSENT_MAX. */
export function marketingFloorAbsent(j: Judged[string] | undefined,
  still: boolean): Absent {
  const nulls = needed(still).filter((c) => c !== "speed"
    && (j as Record<string, unknown> | undefined)?.[c] === null);
  const given = j?.absent ?? {};
  const out: Absent = {};
  const bad: string[] = [];
  for (const c of nulls) {
    const why = given[c];
    if (typeof why === "string" && why.trim() !== "") {
      out[c] = why.trim();
    } else bad.push(`null for ${c} with no reason that it is absent `
      + `(add "absent": {"${c}": "<reason>"})`);
  }
  const never = nulls.filter((c) => (MARKETING_FLOOR_ALWAYS_PRESENT as
    readonly string[]).includes(c));
  if (never.length > 0) bad.push(`null for ${never.join(", ")}: every `
    + "picture and page has them, so score them");
  if (bad.length > 0) throw new Error(`floor judge: ours has ${bad
    .join("; ")}`);
  if (nulls.length > MARKETING_FLOOR_ABSENT_MAX) {
    throw new Error(`floor judge: ours has ${nulls.length} nulls; at `
      + `most ${MARKETING_FLOOR_ABSENT_MAX} points may be absent`);
  }
  return out;
}

/** One judge call, read. An answer that slips in shape (a score or
 * a re-skin answer missing or wrong) is asked again
 * once, with the same pictures: the judgement's one slip, as the repair
 * turn of LEDGER 4mq; a second slip stops it. Both calls are paid. */
async function askAndRead(d: MarketingFloorJudgeDeps, order: Entry[],
  task: string, still: boolean, asked = false) {
  const files = blindFiles(order);
  const read = (t: string) => ({ j: marketingFloorParse(t),
    absent: marketingFloorAbsent(marketingFloorParse(t)[oursLetter(order)],
      still),
    reskin: marketingFloorReskins(t, floorSites(order)),
    matches: marketingFloorMatches(t, asked), said: said(t) });
  const r = await d.judge({ task, files });
  try { return { ...read(r.text), r }; } catch (e) {
    const again = await d.judge({ files, task: `${task}\n\nYour last `
      + "answer broke the shape asked for: "
      + `${String((e as Error).message)}\nYOUR ANSWER:\n`
      + `${r.text}\nAnswer again with the whole `
      + "corrected JSON object, nothing else." });
    return { ...read(again.text), r: { ...again,
      costUsd: r.costUsd + again.costUsd } };
  }
}

/** The judge's words; a reply without them is asked for again. */
function said(t: string): string {
  const w = marketingJudgeWords(t);
  if (w === null) throw new Error("floor judge: no words");
  return w ?? undefined;
}

/** Judges ours beside three floor sites and returns the verdict. */
export async function marketingFloorJudge(d: MarketingFloorJudgeDeps,
  i: MarketingFloorJudgeInput): Promise<MarketingFloorVerdict> {
  marketingEnsureReferences({});
  const { got: caps, sites, notes } = await captureThree(d, i.sector);
  const order = d.shuffle<Entry>([{ who: "ours", cap: i.ours },
    ...caps]);
  const still = i.kind === "pictures";
  const id = marketingFloorTalkId("floor", i.job, i.kind, i.subject);
  const { j, reskin, absent, r, matches, said: words } =
    await askAndRead(d, order, [marketingFloorTask(order, i.kind,
      marketingStandardsFor(still ? "concept" : "page", true),
      i.concept ?? ""),
    MARKETING_JUDGE_WORDS].join("\n"),
    still, (i.concept ?? "") !== "");
  const by = (who: string) => {
    const at = order.findIndex((e) => e.who === who);
    return scoresOf(j[LABELS[at] as string] ?? {}, order[at]!.cap,
      still && who === "ours");
  };
  const ours = by("ours");
  const gaps = missing(ours, still, absent);
  if (gaps.length > 0) {
    throw new Error(`floor judge: ours has no score for ${gaps.join(", ")}`
      + (still ? "" : "; a page is judged on all ten points, from its "
        + "film, its phone capture and its measures"));
  }
  const original = (who: string) => j[LABELS[order.findIndex((e) =>
    e.who === who)] as string]?.originality ?? null;
  const floor = sites.map((s) => ({ url: s.url, scores: by(s.url),
    originality: original(s.url) }));
  const c = marketingFloorCompare(ours, floor.map((f) => f.scores),
    { ours: original("ours"), floor: floor.map((f) => f.originality) });
  const at = d.now();
  const outcome = marketingFloorOutcome(c.falls, i.round,
    matches.filter((x) => !x.met)
      .length, reskin.length);
  const talk = await marketingFloorTalk(d, {
    id, words, made: i.words,
    maker: i.maker ?? (i.kind === "page" ? "web-developer"
      : "graphic-designer"), version: `round ${i.round}`, at,
    open: outcome === "pass" ? null : [...c.falls.map((f) =>
      `${f.criterion} ${f.ours} under ${f.floor}`),
    ...matches.filter((x) => !x.met).map(() => "a concept point not met"),
    ...reskin.map(() => "a re-skin of a floor site")].join("; ") });
  return MarketingFloorVerdict.parse({ jobNumber: i.job, kind: i.kind,
    subject: i.subject, round: i.round,
    sector: marketingFloorSectorOf(i.sector) ?? "all",
    judge: r.model, costUsd: r.costUsd, reskin,
    shown: order.map((e) => e.who), ours, oursOriginality:
      original("ours"), floor, ...c,
    ...(Object.keys(absent).length > 0 ? { absent } : {}),
    notes: [...notes, ...order.flatMap((e) => e.cap.notes ?? [])],
    outcome, at, ...(talk ? { talk } : {}),
    ...(matches.length > 0 ? { matches } : {}) });
}
<<<<<<< HEAD

/** The judge's mark on each guideline: every id, once; throws when one
 * is missing, unknown or not true or false. */
export function marketingFloorMarks(answer: string,
  want: { id: string }[]): { id: string; met: boolean; note?: string }[] {
  if (want.length === 0) return [];
  const m = /\{[\s\S]*\}/.exec(answer);
  const got = (JSON.parse(m?.[0] ?? "{}") as { guidelines?: Record<string,
    { met?: unknown; note?: unknown }> }).guidelines ?? {};
  return want.map((g) => {
    const x = got[g.id];
    if (typeof x?.met !== "boolean") {
      throw new Error(`floor judge: no met or not met for guideline ${g.id}`);
    }
    const note = typeof x.note === "string"
      ? x.note.trim() : "";
    return { id: g.id, met: x.met, ...(note === "" ? {} : { note }) };
  });
}
||||||| merged common ancestors

/** The judge's mark on each guideline: every id, once; throws when one
 * is missing, unknown or not true or false. */
export function marketingFloorMarks(answer: string,
  want: { id: string }[]): { id: string; met: boolean; note?: string }[] {
  if (want.length === 0) return [];
  const m = /\{[\s\S]*\}/.exec(answer);
  const got = (JSON.parse(m?.[0] ?? "{}") as { guidelines?: Record<string,
    { met?: unknown; note?: unknown }> }).guidelines ?? {};
  return want.map((g) => {
    const x = got[g.id];
    if (typeof x?.met !== "boolean") {
      throw new Error(`floor judge: no met or not met for guideline ${g.id}`);
    }
    const note = typeof x.note === "string"
      ? marketingToldCut(x.note.trim(), 300) : "";
    return { id: g.id, met: x.met, ...(note === "" ? {} : { note }) };
  });
}
=======
>>>>>>> origin/claude/w-fourth-join
