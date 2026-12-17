// The judge of motion, interaction, speed and the phone (LEDGER 4nt,
// 4nu, 4ny). Facts first (floor-live.ts): they cap what a model may
// give. Motion and the phone are then shown to the Claude seat: ours,
// blind and in a random order, beside the recordings' contact sheets or
// the phone pictures of up to three references a call; ours keeps its
// lowest score. Interaction and speed are measured, never asked. A
// reference that cannot be judged on an aspect (no recording held, no
// figures) is named a gap, and a gap fails the verdict; the evidence's
// own "absent, with a reason" is the only excuse.
import {
  MARKETING_LIVE_ASPECTS, marketingAspectsOf,
  type MarketingLiveAspect, type MarketingVisualEvidence,
  type MarketingFloorPieceKind,
} from "@payroll/contract";
import type { MarketingFloorFile } from "./floor-judge";
import {
  marketingInteractionScore, marketingMotionCap, marketingMotionWhy,
  marketingPhoneCap, marketingPhoneWhy, marketingSpeedScores,
  type MarketingInteractionFacts, type MarketingMotionFacts,
  type MarketingPhoneFacts, type MarketingSpeedMeasure,
} from "./floor-live";
import {
  MARKETING_PHONE_SET_NOTE, marketingPhoneSetFair, marketingPhoneSetFiles,
  marketingPhoneSetLine, type MarketingPhoneSet,
} from "./floor-phone-set";
import { marketingEnsureReferences } from "./references";

/** `set`: the phone as a person scrolls it (floor-phone-set.ts); given
 * to every side or to none. */
type Shot<F> = { facts: F; files: MarketingFloorFile[];
  set?: MarketingPhoneSet };
type Per<T> = { ours: T | null; refs: Record<string, T | null> };
export type MarketingLiveInput = {
  motion?: Per<Shot<MarketingMotionFacts>>;
  interaction?: Per<MarketingInteractionFacts>;
  speed?: Per<MarketingSpeedMeasure>;
  phone?: Per<Shot<MarketingPhoneFacts | null>>;
  /** Why the evidence marks an aspect absent on every reference. */
  absent?: Partial<Record<MarketingLiveAspect, string>>;
};
export type MarketingLiveDeps = {
  judge: (i: { task: string; files: MarketingFloorFile[] }) =>
    Promise<{ text: string; costUsd: number; model: string }>;
  shuffle: <T>(items: T[]) => T[];
};
type Scores = Partial<Record<MarketingLiveAspect, number | null>>;
export type MarketingLiveResult = { ours: Scores;
  refs: Record<string, Scores>; gaps: string[]; excused: string[];
  absent: Partial<Record<MarketingLiveAspect, string>>; notes: string[];
  costUsd: number; model: string };

const LABELS = ["A", "B", "C", "D"] as const;
const BATCH = LABELS.length - 1;
const ASK: Record<string, string> = {
  motion: "motion: the contact sheet is 36 frames of one recording, "
    + "left to right and down. Judge easing (movement that starts and "
    + "ends softly), timing, purpose (movement that guides the eye) and "
    + "smoothness. Measured facts follow; they are true.",
  phone: "phone: the first screen of the phone view. Judge whether the "
    + "main message and the main action are in the first screen, the "
    + "reading size of type, spacing and how well it uses a small "
    + "screen. Measured facts follow; they are true.",
};
const ASK_SET = "phone: each piece's phone view is an ordered set of "
  + "pictures, in the order a person scrolls it (below). Judge whether "
  + "the main message and the main action are in the first screen, the "
  + "reading size of type, spacing, how well a small screen is used, and "
  + "how the strips (swiped) and folds (opened) read once seen. Measured "
  + "facts follow; they are true.";

const ok = (v: unknown): v is number => typeof v === "number" && v >= 0
  && v <= 10;
function parse(answer: string, letters: string[], a: string) {
  const m = /\{[\s\S]*\}/.exec(answer);
  if (!m) throw new Error("live judge: the answer had no scores");
  const j = JSON.parse(m[0]) as Record<string, Record<string, unknown>>;
  for (const l of letters) {
    if (!ok(j[l]?.[a])) throw new Error(`live judge: ${l}.${a} is missing `
      + "or not 0 to 10");
  }
  return j as Record<string, Record<string, number>>;
}

type Cand = { who: string; files: MarketingFloorFile[]; facts: string;
  set?: MarketingPhoneSet };
async function askBatch(d: MarketingLiveDeps, a: MarketingLiveAspect,
  group: Cand[]) {
  const order = d.shuffle(group);
  const letters = order.map((_, k) => LABELS[k] as string);
  const files = order.flatMap((c, k) => c.set
    ? marketingPhoneSetFiles(LABELS[k] as string, c.set)
    : c.files.map((f, n) => ({
      name: `${LABELS[k]}-${n + 1}.${f.name.split(".").pop()}`,
      bytes: f.bytes })));
  const sets = order.some((c) => c.set);
  const task = [`${order.length} pieces of one kind, unlabelled; you are `
    + "not told whose any is. Score each from 0 to 10, as a senior "
    + `practitioner would, never as a beginner. ${sets ? ASK_SET
      : ASK[a]}`, ...(sets ? [MARKETING_PHONE_SET_NOTE] : []),
  ...order.map((c, k) => `${LABELS[k]}: ${c.facts}`
    + (c.set ? `\n${marketingPhoneSetLine(LABELS[k] as string, c.set)}`
      : "")),
  `Reply with one JSON object only: {"A": {"${a}": n}, ...} for every `
    + "letter."].join("\n");
  const r = await d.judge({ task, files });
  let at: { text: string; costUsd: number; model: string } = r;
  let j: Record<string, Record<string, number>>;
  try { j = parse(r.text, letters, a); } catch (e) {
    at = await d.judge({ files, task: `${task}\n\nYour last answer broke `
      + `the shape asked for: ${String((e as Error).message)
        .slice(0, 400)}\nAnswer again with the whole JSON object only.` });
    j = parse(at.text, letters, a);
  }
  return { cost: r.costUsd + (at === r ? 0 : at.costUsd), model: at.model,
    scores: new Map(order.map((c, k) => [c.who,
      (j[LABELS[k] as string] as Record<string, number>)[a] as number])) };
}

const lower = (a: number | undefined, b: number) => a === undefined ? b
  : Math.min(a, b);

/** Judges the aspects of a kind that a still cannot score. */
export async function marketingLiveJudge(d: MarketingLiveDeps,
  kind: MarketingFloorPieceKind, ids: string[],
  evidence: MarketingVisualEvidence, i: MarketingLiveInput):
  Promise<MarketingLiveResult> {
  marketingEnsureReferences({ pack: ["creative-director"],
    guidelines: true, evidence: true });
  const res: MarketingLiveResult = { ours: {}, refs: Object.fromEntries(
    ids.map((id) => [id, {}])), gaps: [], excused: [], absent: {},
  notes: [], costUsd: 0, model: "" };
  const want = MARKETING_LIVE_ASPECTS.filter((a) => marketingAspectsOf(kind)
    .includes(a));
  for (const a of want) {
    const excused = ids.filter((id) => evidence[id]?.aspects?.[a]
      === "absent");
    res.excused.push(...excused.map((id) => `${id}:${a}`));
    const left = ids.filter((id) => !excused.includes(id));
    if (left.length === 0 && i.absent?.[a]) {
      res.absent[a] = i.absent[a];
      continue;
    }
    if (a === "interaction") interaction(res, left, i);
    else if (a === "speed") speed(res, left, i);
    else await asked(d, res, a, left, i);
    for (const id of left) {
      if ((res.refs[id] as Scores)[a] == null
        && !res.gaps.includes(`${id}:${a}`)) gap(res, id, a, "was not judged");
    }
  }
  return res;
}

const gap = (r: MarketingLiveResult, who: string, a: string, why: string) => {
  r.gaps.push(`${who}:${a}`);
  r.notes.push(`${a}: ${who} ${why}`);
};

function interaction(r: MarketingLiveResult, ids: string[],
  i: MarketingLiveInput) {
  const p = i.interaction;
  if (!p?.ours) gap(r, "ours", "interaction", "has no probe facts");
  else r.ours.interaction = marketingInteractionScore(p.ours, true);
  for (const id of ids) {
    const f = p?.refs[id];
    if (!f) gap(r, id, "interaction", "has no interaction facts");
    else (r.refs[id] as Scores).interaction = marketingInteractionScore(f,
      false);
  }
}

function speed(r: MarketingLiveResult, ids: string[],
  i: MarketingLiveInput) {
  const refs = Object.fromEntries(ids.map((id) => [id,
    i.speed?.refs[id] ?? null]));
  const s = marketingSpeedScores(i.speed?.ours ?? null, refs);
  r.ours.speed = s.ours;
  if (s.ours === null) gap(r, "ours", "speed", "has no lab figures "
    + `(${s.unmeasured.join(", ") || "none"})`);
  if (s.worse.length > 0) r.notes.push("speed: ours is worse than the "
    + `best reference on ${s.worse.join(", ")}`);
  for (const id of ids) {
    (r.refs[id] as Scores).speed = s.refs[id] ?? null;
    if ((s.refs[id] ?? null) === null) gap(r, id, "speed", "has no figures");
  }
}

type Asked = Per<Shot<MarketingMotionFacts & MarketingPhoneFacts | null>>;

/** The most ours can score on what was measured, or null. */
function capOf(a: "motion" | "phone", ours: Asked["ours"] | undefined) {
  if (!ours || ours.files.length === 0) return null;
  return a === "motion" ? marketingMotionCap(ours.facts as
    MarketingMotionFacts) : marketingPhoneCap(ours.facts);
}

async function asked(d: MarketingLiveDeps, r: MarketingLiveResult,
  a: "motion" | "phone", ids: string[], i: MarketingLiveInput) {
  const p = i[a] as Asked | undefined;
  const ours = p?.ours;
  const cap = capOf(a, ours);
  if (!ours || cap === null) return gap(r, "ours", a, "was not measured");
  const held = ids.filter((id) => (p?.refs[id]?.files.length ?? 0) > 0);
  for (const id of ids.filter((x) => !held.includes(x))) {
    gap(r, id, a, a === "motion" ? "has no recording held"
      : "has no phone picture held");
  }
  const setOf = (id: string) => (p?.refs[id] as Shot<unknown> | null)?.set;
  const sets = a === "phone" && marketingPhoneSetFair(ours.set,
    Object.fromEntries(held.map((id) => [id, setOf(id)])), held);
  const why = factsOf(a, ours.facts, "");
  if (why) r.notes.push(`${a}: ours holds at ${cap}: ${why}`);
  let low: number | undefined;
  for (let at = 0; at < Math.max(held.length, 1); at += BATCH) {
    const group = held.slice(at, at + BATCH);
    const got = await askBatch(d, a, [{ who: "ours", files: ours.files,
      facts: factsOf(a, ours.facts, "nothing measured is wrong"),
      ...(sets && ours.set ? { set: ours.set } : {}) },
    ...group.map((id) => ({ who: id, files: (p?.refs[id] as Shot<unknown>)
      .files, facts: "no measured facts held for this one",
    ...(sets && setOf(id) ? { set: setOf(id) as MarketingPhoneSet }
      : {}) }))]);
    r.costUsd += got.cost; r.model = got.model;
    low = lower(low, got.scores.get("ours") as number);
    for (const id of group) (r.refs[id] as Scores)[a] = got.scores.get(id)
      ?? null;
  }
  r.ours[a] = Math.min(low as number, cap);
}

/** What the measures hold against ours, in words; `none` if nothing. */
const factsOf = (a: string, f: unknown, none: string) => (a === "motion"
  ? marketingMotionWhy(f as MarketingMotionFacts)
  : (f as MarketingPhoneFacts).widths.flatMap(marketingPhoneWhy))
  .join("; ") || none;
