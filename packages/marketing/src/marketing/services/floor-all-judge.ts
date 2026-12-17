// The judge of the floor beside the whole reference list (LEDGER 4nt,
// 4mg). Ours is shown, blind and in a random order, beside the pictures
// of the references three at a time (the seat sees four candidates a
// call); every reference of the kind that has pictures is judged, none
// is skipped. Ours is scored again in each call and keeps its lowest
// score on each point, so it is never judged easier than the hardest
// call. Code compares (the contract), so the verdict is the same
// whoever reads it; a reference with no pictures is "not seen" and
// blocks the pass. The judge is a port: the model call is given in.
import {
  MARKETING_EXTRA_ASPECTS, MARKETING_FLOOR_CRITERIA,
  MARKETING_FLOOR_PICTURE_POINTS, MarketingVisualVerdict,
  marketingAspectFalls, marketingAspectsOf, marketingFloorCompare,
  marketingVisualState,
  type MarketingFloorPieceKind, type MarketingFloorScores,
  type MarketingVisualEvidence,
} from "@payroll/contract";
import type { MarketingFloorFile } from "./floor-judge";
import {
  MARKETING_PHONE_SET_NOTE, marketingPhoneSetFair, marketingPhoneSetFiles,
  type MarketingPhoneSet,
} from "./floor-phone-set";
import { marketingEnsureReferences } from "./references";
import {
  marketingLiveJudge, type MarketingLiveInput, type MarketingLiveResult,
} from "./floor-live-judge";

export type MarketingVisualJudgeDeps = {
  /** The judge seat: one call, metered by the caller. */
  judge: (i: { task: string; files: MarketingFloorFile[] }) =>
    Promise<{ text: string; costUsd: number; model: string }>;
  shuffle: <T>(items: T[]) => T[];
  now: () => string;
};
export type MarketingVisualJudgeInput = {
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
};

const LABELS = ["A", "B", "C", "D"] as const;
/** What a still picture can show: the five points and the menu. */
const POINTS = [...MARKETING_FLOOR_PICTURE_POINTS, "navigation"] as const;
const BATCH = LABELS.length - 1;
/** The aspects of a kind scored beside the points (LEDGER 4nu). */
const extrasOf = (kind: string) => marketingAspectsOf(kind).filter((a) =>
  (MARKETING_EXTRA_ASPECTS as readonly string[]).includes(a));

type Row = Record<string, number | null>;
const num = (v: unknown) => typeof v === "number" && v >= 0 && v <= 10;

/** The judge's scores by letter; throws when one is missing or wrong.
 * Navigation may be null (no menu drawn); nothing else may. */
export function marketingVisualParse(answer: string,
  letters: readonly string[], extras: readonly string[] = []):
  Record<string, Row> {
  const m = /\{[\s\S]*\}/.exec(answer);
  if (!m) throw new Error("floor judge: the answer had no scores");
  const j = JSON.parse(m[0]) as Record<string, Row>;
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

/** The brief for a client app screen: product UI beside product UI,
 * never a website beside an app (the first comparison, set against
 * marketing pages, is superseded; LEDGER 4nt, 4nz). */
export const MARKETING_APP_BRIEF = [
  "These are screens of software products (product UI), not websites. "
    + "Ours is a screenshot of one screen of a client app; the others "
    + "are product screens or renders the products publish themselves, "
    + "cropped to the interface. Judge as a senior product designer "
    + "would: hierarchy, density, legibility of data, the one primary "
    + "action, states, spacing, type and colour discipline, craft of "
    + "surfaces and icons, and how it holds on a phone. Do not reward "
    + "marketing polish that is not interface, and do not punish a "
    + "screen for having no hero picture.",
];

/** The task: the candidates, blind, and the form of the answer. */
export function marketingVisualTask(kind: string, n: number,
  names: string[], phoneSets = false): string {
  const more = extrasOf(kind);
  const form = [...POINTS.map((c) => `"${c}": n${c === "navigation"
    ? " or null" : ""}`), ...more.map((c) => `"${c}": n or null`)]
    .join(", ");
  return [...(kind === "app-screen" ? MARKETING_APP_BRIEF : []),
    `${n} pieces of one kind (${kind}), unlabelled; you are not `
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
      + "forms: fields and their states; arabic: right-to-left set "
      + "well; null only where that reference shows none). Score ours "
      + "low, not null, where it lacks one") + ". Judge only what you "
    + "see, as a senior practitioner "
    + "of this kind of work would, never as a beginner. "
    + '"originality" (0 to 10) is how far it goes beyond what is common '
    + "in its field; a copy of another scores low. Reply with one JSON "
    + `object only: {"A": {${form}, "originality": n}, ...} for every `
    + "letter.", ...(phoneSets ? [MARKETING_PHONE_SET_NOTE + " The files "
    + "named -pNN- are that set, in order, after each piece's own "
    + "pictures; judge the piece's phone from them."] : [])]
    .join("\n");
}

type Call = { text: string; costUsd: number };
async function ask(d: MarketingVisualJudgeDeps, task: string,
  files: MarketingFloorFile[], letters: string[],
  extras: readonly string[]):
  Promise<{ j: Record<string, Row>; cost: number; model: string }> {
  const r = await d.judge({ task, files });
  try { return { j: marketingVisualParse(r.text, letters, extras),
    cost: r.costUsd, model: r.model }; } catch (e) {
    const again: Call & { model: string } = await d.judge({ files,
      task: `${task}\n\nYour last answer broke the shape asked for: `
        + `${String((e as Error).message).slice(0, 500)}\nYOUR ANSWER:\n`
        + `${r.text.slice(0, 20_000)}\nAnswer again with the whole `
        + "corrected JSON object, nothing else." });
    return { j: marketingVisualParse(again.text, letters, extras),
      cost: r.costUsd + again.costUsd, model: again.model };
  }
}

type PhoneSets = Map<string, MarketingPhoneSet> | null;

/** The phone sets given to the judge (the same ones the live judge
 * reads), by candidate; null when no one has one. Ours and every
 * reference are given one, or none is: a mix throws. A reference the
 * evidence marks absent on the phone has none to give. */
function phoneSets(i: MarketingVisualJudgeInput, ids: string[]): PhoneSets {
  const p = i.live?.phone;
  const shown = ids.filter((id) => i.evidence[id]?.aspects?.phone
    !== "absent");
  const refs = Object.fromEntries(shown.map((id) => [id,
    p?.refs[id]?.set]));
  if (!marketingPhoneSetFair(p?.ours?.set, refs, shown)) return null;
  return new Map([["ours", p?.ours?.set as MarketingPhoneSet],
    ...shown.map((id): [string, MarketingPhoneSet] => [id,
      p?.refs[id]?.set as MarketingPhoneSet])]);
}
const setFiles = (s: PhoneSets, who: string, letter: string) => {
  const one = s?.get(who);
  return one ? marketingPhoneSetFiles(letter, one) : [];
};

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
  const extras = extrasOf(i.kind);
  const sets = phoneSets(i, ids);
  const refs = new Map<string, { scores: MarketingFloorScores;
    originality: number | null; extra: Row }>();
  let ours: Row = {}; let oursOr: number | null = null;
  let cost = 0; let model = "";
  for (let at = 0; at < ids.length; at += BATCH) {
    const group = ids.slice(at, at + BATCH);
    const order = d.shuffle([{ who: "ours", files: i.ours },
      ...group.map((id) => ({ who: id, files: i.pictures[id] ?? [] }))]);
    const letters = order.map((_, k) => LABELS[k] as string);
    const files = order.flatMap((e, k) => [...e.files.map((f, n) => ({
      name: `${LABELS[k]}-${n + 1}.${f.name.split(".").pop()}`,
      bytes: f.bytes })), ...setFiles(sets, e.who, LABELS[k] as string)]);
    const task = marketingVisualTask(i.kind, order.length, order.map(
      (_, k) => `${LABELS[k]}: ${files.filter((f) => f.name.startsWith(
        `${LABELS[k]}-`)).map((f) => f.name).join(", ")}`), sets !== null);
    const r = await ask(d, task, files, letters, extras);
    cost += r.cost; model = r.model;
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
  return finish(d, i, { ids, refs, ours, oursOr, extras,
    cost: cost + live.costUsd, model: model || live.model, live,
    notSeen: st.notSeen });
}

function finish(d: MarketingVisualJudgeDeps, i: MarketingVisualJudgeInput,
  r: { ids: string[]; refs: Map<string, { scores: MarketingFloorScores;
    originality: number | null; extra: Row }>; ours: Row;
  oursOr: number | null; extras: string[]; cost: number; model: string;
  notSeen: string[]; live: MarketingLiveResult }) {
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
  const pass = c.falls.length === 0 && aspectFalls.length === 0
    && r.notSeen.length === 0 && references.length > 0
    && r.live.gaps.length === 0;
  return MarketingVisualVerdict.parse({ kind: i.kind, subject: i.subject,
    version: i.version, judge: r.model, costUsd: r.cost, references,
    notSeen: r.notSeen, ours: mine, oursOriginality: r.oursOr, ...c,
    aspects, aspectFalls, liveAbsent: r.live.absent,
    liveGaps: r.live.gaps, liveExcused: r.live.excused,
    notes: r.live.notes.slice(0, 12).map((n) => n.slice(0, 300)),
    outcome: pass ? "pass" : "fail", at: d.now() });
}
