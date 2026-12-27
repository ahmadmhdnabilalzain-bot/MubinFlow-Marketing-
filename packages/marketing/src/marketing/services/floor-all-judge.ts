// The judge of the floor beside the whole reference list (LEDGER 4nt,
// 4mg). Ours is shown, blind and in a random order, beside the pictures
// of the references three at a time (the seat sees four candidates a
// call); every reference of the kind that has pictures is judged, none
// is skipped. Ours is scored again in each call and keeps its lowest
// score on each point, so it is never judged easier than the hardest
// call. Code compares (the contract), so the verdict is the same
// whoever reads it; a reference with no pictures is "not seen" and
// blocks the pass. The judge is a port: the model call is given in.
import { aloneOf } from "../../../../../tools/lib/strict-answer.mjs";
import {
  MARKETING_EXTRA_ASPECTS, MARKETING_FLOOR_CRITERIA,
  MARKETING_FLOOR_PICTURE_POINTS, MarketingVisualVerdict,
  marketingAspectFalls, marketingAspectsOf, marketingCdGateProblems,
  marketingFloorCompare, marketingVisualState,
  type MarketingCdVerdict, type MarketingFloorPieceKind,
  type MarketingFloorScores, type MarketingVisualEvidence,
} from "@payroll/contract";
import type { MarketingFloorFile } from "./floor-judge";
import { marketingEnsureReferences } from "./references";
import {
  MARKETING_JUDGE_WORDS, marketingFloorTalk, marketingFloorTalkId,
  marketingJudgeWords, type MarketingJudgeTalkDeps,
} from "./talks-n-judge";
import { marketingStandardsFor } from "./standards";
import {
  marketingLiveJudge, type MarketingLiveInput, type MarketingLiveResult,
} from "./floor-live-judge";

export type MarketingVisualJudgeDeps = MarketingJudgeTalkDeps & {
  /** The judge seat: one call, metered by the caller. */
  judge: (i: { task: string; files: MarketingFloorFile[] }) =>
    Promise<{ text: string; costUsd: number; model: string }>;
  shuffle: <T>(items: T[]) => T[];
  now: () => string;
};
/** The visual judge's talk: one for each order, kind and subject. */
export function marketingVisualTalkId(job: string, kind: string,
  subject: string): string {
  if (!job) throw new Error("the visual judge's talk has no job");
  return marketingFloorTalkId("visual", job, kind, subject);
}

export type MarketingVisualJudgeInput = {
  /** The order (or internal run) the piece belongs to. */
  job: string;
  /** The maker's own words on the piece it hands in. */
  words?: string;
  kind: MarketingFloorPieceKind; subject: string; version: string;
  /** Ours: its pictures. */
  ours: MarketingFloorFile[];
  /** The pictures of each reference, by id (the evidence's files read). */
  pictures: Readonly<Record<string, MarketingFloorFile[]>>;
  /** What the evidence file says is seen. */
  evidence: MarketingVisualEvidence;
  unreachable?: readonly string[];
  /** What motion, interaction, speed and the phone are judged from
   * (floor-live-judge.ts); without it each of them is a gap. */
  live?: MarketingLiveInput;
  /** The creative director's rubric of this piece (LEDGER 4oh), judged
   * by the tool beforehand; a pass of a kind it covers needs it. */
  cd?: MarketingCdVerdict;
  /** The order holds Arabic; without it that aspect is not scored. */
  arabic?: boolean;
  /** The agent who made ours; a page's is the web developer. */
  maker?: string;
};

const LABELS = ["A", "B", "C", "D"] as const;
/** What a still picture can show: the five points and the menu. */
const POINTS = [...MARKETING_FLOOR_PICTURE_POINTS, "navigation"] as const;
const BATCH = LABELS.length - 1;
/** The aspects of a kind scored beside the points (LEDGER 4nu). */
const extrasOf = (kind: string, arabic: boolean) =>
  marketingAspectsOf(kind).filter((a) => (arabic || a !== "arabic")
    && (MARKETING_EXTRA_ASPECTS as readonly string[]).includes(a));

type Row = Record<string, number | null>;
const num = (v: unknown) => typeof v === "number" && v >= 0 && v <= 10;

/** The judge's scores by letter; throws when one is missing or wrong.
 * Navigation may be null (no menu drawn); nothing else may. */
export function marketingVisualParse(answer: string,
  letters: readonly string[], extras: readonly string[] = []):
  Record<string, Row> {
  const got = aloneOf(answer);
  if (!got) throw new Error("floor judge: the answer had no scores");
  const j = got as Record<string, Row>;
  for (const l of letters) {
    for (const x of extras) {
      const v = j[l]?.[x];
      if (!(v === null || num(v))) throw new Error(`floor judge: ${l}.${x}`
        + " is missing or not 0 to 10");
    }
    for (const c of [...POINTS, "originality"]) {
      const v = j[l]?.[c];
      const ok = num(v) || (c === "navigation" && v === null);
      if (!ok) throw new Error(`floor judge: ${l}.${c} is missing or `
        + "not 0 to 10");
    }
  }
  return j;
}

const scoresOf = (r: Row): MarketingFloorScores => Object.fromEntries(
  MARKETING_FLOOR_CRITERIA.map((c) => [c, (POINTS as readonly string[])
    .includes(c) ? r[c] ?? null : null])) as MarketingFloorScores;

/** The task: the candidates, blind, and the form of the answer. */
export function marketingVisualTask(kind: string, n: number,
  names: string[], standards = "", arabic = false): string {
  const more = extrasOf(kind, arabic);
  const form = [...POINTS.map((c) => `"${c}": n${c === "navigation"
    ? " or null" : ""}`), ...more.map((c) => `"${c}": n or null`)]
    .join(", ");
  return [`${n} pieces of one kind (${kind}), unlabelled; you are not `
    + "told whose any is. Files by letter:", ...names,
  "Score each from 0 to 10 on type (families, scale, rhythm), colour "
    + "(the palette and how it combines), layout (grid, hierarchy, "
    + "spacing), imagery (quality and fit of picture, 3D and film), "
    + "clarity (how fast a stranger knows what is offered and to whom) "
    + "and navigation (the menu and the way to the action; null where "
    + "none is shown)"
    + (more.length === 0 ? "" : `; also ${more.join(", ")} (copy: the `
      + "words and their voice; icons: the set, weight and consistency; "
      + "texture: surface, grain and depth; templates: repeated formats; "
      + "forms: fields and their states"
      + (arabic ? "; arabic: right-to-left set well" : "")
      + "; null only where that reference shows none). Score ours "
      + "low, not null, where it lacks one") + ". Judge only what you "
    + "see, as a senior practitioner "
    + "of this kind of work would, never as a beginner. "
    + '"originality" (0 to 10) is how far it goes beyond what is common '
    + "in its field; a copy of another scores low. Reply with one JSON "
    + `object only: {"A": {${form}, "originality": n}, ...} for every `
    + "letter.", ...(standards === "" ? [] : [standards])].join("\n");
}

type Call = { text: string; costUsd: number };
async function ask(d: MarketingVisualJudgeDeps, task: string,
  files: MarketingFloorFile[], letters: string[],
  extras: readonly string[]):
  Promise<{ j: Record<string, Row>; cost: number; model: string;
    words: string }> {
  const read = (t: string) => {
    const j = marketingVisualParse(t, letters, extras);
    const words = marketingJudgeWords(t);
    if (words === null) throw new Error("floor judge: no words");
    return { j, words };
  };
  const full = `${task}\n${MARKETING_JUDGE_WORDS}`;
  const r = await d.judge({ task: full, files });
  try { return { ...read(r.text), cost: r.costUsd, model: r.model }; }
  catch (e) {
    const again: Call & { model: string } = await d.judge({ files,
      task: `${full}\n\nYour last answer broke the shape asked for: `
        + `${String((e as Error).message)}\nYOUR ANSWER:\n`
        + `${r.text}\nAnswer again with the whole `
        + "corrected JSON object, nothing else." });
    return { ...read(again.text),
      cost: r.costUsd + again.costUsd, model: again.model };
  }
}

const liveOf = (s: MarketingLiveResult["ours"] | undefined) =>
  Object.fromEntries(Object.entries(s ?? {}).map(([k, v]) => [k, v ?? null]));

const low = (a: number | null, b: number | null) => a === null ? b
  : b === null ? a : Math.min(a, b);

/** Judges ours beside every reference of its kind that has pictures. */
export async function marketingVisualJudge(d: MarketingVisualJudgeDeps,
  i: MarketingVisualJudgeInput): Promise<MarketingVisualVerdict> {
  marketingEnsureReferences({ pack: ["creative-director"],
    guidelines: true, evidence: true });
  const st = marketingVisualState(i.kind, i.evidence, i.unreachable);
  const ids = st.judge;
  const bare = ids.filter((id) => (i.pictures[id] ?? []).length === 0);
  if (bare.length > 0) {
    throw new Error("references missing: pictures of "
      + `${bare.join(", ")} were not given to the judge`);
  }
  if (ids.length === 0) throw new Error("floor judge: no reference of "
    + `${i.kind} has pictures (org/visual-evidence.json): capture them, `
    + "or the lead marks them unreachable; nothing is judged");
  const extras = extrasOf(i.kind, i.arabic === true);
  const refs = new Map<string, { scores: MarketingFloorScores;
    originality: number | null; extra: Row }>();
  let ours: Row = {}; let oursOr: number | null = null;
  let cost = 0; let model = ""; let words: string | undefined;
  const id = marketingVisualTalkId(i.job, i.kind, i.subject);
  for (let at = 0; at < ids.length; at += BATCH) {
    const group = ids.slice(at, at + BATCH);
    const order = d.shuffle([{ who: "ours", files: i.ours },
      ...group.map((id) => ({ who: id, files: i.pictures[id] ?? [] }))]);
    const letters = order.map((_, k) => LABELS[k] as string);
    const files = order.flatMap((e, k) => e.files.map((f, n) => ({
      name: `${LABELS[k]}-${n + 1}.${f.name.split(".").pop()}`,
      bytes: f.bytes })));
    const task = marketingVisualTask(i.kind, order.length, order.map(
      (_, k) => `${LABELS[k]}: ${files.filter((f) => f.name.startsWith(
        `${LABELS[k]}-`)).map((f) => f.name).join(", ")}`),
    marketingStandardsFor(i.kind, undefined, true), i.arabic === true);
    const r = await ask(d, task, files, letters, extras);
    cost += r.cost; model = r.model; words = r.words;
    order.forEach((e, k) => {
      const row = r.j[LABELS[k] as string]!;
      if (e.who === "ours") {
        for (const c of [...POINTS, ...extras]) ours[c] = low(
          ours[c] ?? null, row[c] ?? null) as number | null;
        oursOr = low(oursOr, row.originality ?? null);
      } else refs.set(e.who, { scores: scoresOf(row), extra: row,
        originality: row.originality ?? null });
    });
  }
  const live = await marketingLiveJudge(d, i.kind, ids, i.evidence,
    i.live ?? {});
  return finish(d, i, { ids, refs, ours, oursOr, extras, words,
    cost: cost + live.costUsd + (i.cd?.costUsd ?? 0),
    model: model || live.model, live, notSeen: st.notSeen });
}

async function finish(d: MarketingVisualJudgeDeps,
  i: MarketingVisualJudgeInput,
  r: { ids: string[]; refs: Map<string, { scores: MarketingFloorScores;
    originality: number | null; extra: Row }>; ours: Row;
  oursOr: number | null; extras: string[]; cost: number; model: string;
  notSeen: string[]; live: MarketingLiveResult;
  words: string | undefined }) {
  const found = r.ids.map((id) => ({ id, ...r.refs.get(id)! }));
  const references = found.map(({ extra: _e, ...x }) => ({ ...x,
    scores: { ...x.scores, ...liveOf(r.live.refs[x.id]) } }));
  const mine = { ...scoresOf(r.ours), ...liveOf(r.live.ours) };
  const c = marketingFloorCompare(mine, references.map((x) => x.scores),
    { ours: r.oursOr, floor: references.map((x) => x.originality) });
  const aspects = Object.fromEntries(r.extras.map((a) => [a, {
    ours: r.ours[a] ?? null, refs: Object.fromEntries(references.map(
      (x) => [x.id, found.find((f) => f.id === x.id)!.extra[a]
        ?? null])) }]));
  const aspectFalls = marketingAspectFalls(aspects);
  const at = d.now();
  const pass = c.falls.length === 0 && aspectFalls.length === 0
    && r.notSeen.length === 0 && references.length > 0
    && r.live.gaps.length === 0
    && marketingCdGateProblems({ kind: i.kind, at, cd: i.cd }).length === 0;
  const falls = [...c.falls.map((f) =>
    `${f.criterion} ${f.ours} under ${f.floor}`),
  ...aspectFalls.map((f) => `${f.aspect} falls short`)];
  const talk = await marketingFloorTalk(d, {
    id: marketingVisualTalkId(i.job, i.kind, i.subject),
    version: i.version, words: r.words, made: i.words,
    maker: i.maker ?? (i.kind === "page" ? "web-developer"
      : "graphic-designer"), at,
    open: pass ? null : falls.length ? falls.join("; ") : undefined });
  return MarketingVisualVerdict.parse({ kind: i.kind, subject: i.subject,
    version: i.version, judge: r.model, costUsd: r.cost, references,
    notSeen: r.notSeen, ours: mine, oursOriginality: r.oursOr, ...c,
    aspects, aspectFalls, arabic: i.arabic === true,
    liveAbsent: r.live.absent,
    liveGaps: r.live.gaps, liveExcused: r.live.excused,
    ...(i.cd ? { cd: i.cd } : {}),
    notes: r.live.notes.slice(0, 12),
    outcome: pass ? "pass" : "fail", at, ...(talk ? { talk } : {}) });
}
