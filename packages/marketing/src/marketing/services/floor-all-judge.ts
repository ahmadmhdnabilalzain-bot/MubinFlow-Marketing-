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
  MARKETING_FLOOR_CRITERIA, MARKETING_FLOOR_PICTURE_POINTS,
  MarketingVisualVerdict, marketingFloorCompare, marketingVisualState,
  type MarketingFloorPieceKind, type MarketingFloorScores,
  type MarketingVisualEvidence,
} from "@payroll/contract";
import type { MarketingFloorFile } from "./floor-judge";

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
};

const LABELS = ["A", "B", "C", "D"] as const;
/** What a still picture can show: the five points and the menu. */
const POINTS = [...MARKETING_FLOOR_PICTURE_POINTS, "navigation"] as const;
const BATCH = LABELS.length - 1;

type Row = Record<string, number | null>;
const num = (v: unknown) => typeof v === "number" && v >= 0 && v <= 10;

/** The judge's scores by letter; throws when one is missing or wrong.
 * Navigation may be null (no menu drawn); nothing else may. */
export function marketingVisualParse(answer: string,
  letters: readonly string[]): Record<string, Row> {
  const m = /\{[\s\S]*\}/.exec(answer);
  if (!m) throw new Error("floor judge: the answer had no scores");
  const j = JSON.parse(m[0]) as Record<string, Row>;
  for (const l of letters) {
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
  names: string[]): string {
  const form = POINTS.map((c) => `"${c}": n${c === "navigation"
    ? " or null" : ""}`).join(", ");
  return [`${n} pieces of one kind (${kind}), unlabelled; you are not `
    + "told whose any is. Files by letter:", ...names,
  "Score each from 0 to 10 on type (families, scale, rhythm), colour "
    + "(the palette and how it combines), layout (grid, hierarchy, "
    + "spacing), imagery (quality and fit of picture, 3D and film), "
    + "clarity (how fast a stranger knows what is offered and to whom) "
    + "and navigation (the menu and the way to the action; null where "
    + "none is shown). Judge only what you see, as a senior practitioner "
    + "of this kind of work would, never as a beginner. "
    + '"originality" (0 to 10) is how far it goes beyond what is common '
    + "in its field; a copy of another scores low. Reply with one JSON "
    + `object only: {"A": {${form}, "originality": n}, ...} for every `
    + "letter."].join("\n");
}

type Call = { text: string; costUsd: number };
async function ask(d: MarketingVisualJudgeDeps, task: string,
  files: MarketingFloorFile[], letters: string[]):
  Promise<{ j: Record<string, Row>; cost: number; model: string }> {
  const r = await d.judge({ task, files });
  try { return { j: marketingVisualParse(r.text, letters),
    cost: r.costUsd, model: r.model }; } catch (e) {
    const again: Call & { model: string } = await d.judge({ files,
      task: `${task}\n\nYour last answer broke the shape asked for: `
        + `${String((e as Error).message).slice(0, 500)}\nYOUR ANSWER:\n`
        + `${r.text.slice(0, 20_000)}\nAnswer again with the whole `
        + "corrected JSON object, nothing else." });
    return { j: marketingVisualParse(again.text, letters),
      cost: r.costUsd + again.costUsd, model: again.model };
  }
}

const low = (a: number | null, b: number | null) => a === null ? b
  : b === null ? a : Math.min(a, b);

/** Judges ours beside every reference of its kind that has pictures. */
export async function marketingVisualJudge(d: MarketingVisualJudgeDeps,
  i: MarketingVisualJudgeInput): Promise<MarketingVisualVerdict> {
  const st = marketingVisualState(i.kind, i.evidence, i.unreachable);
  const ids = st.judge;
  if (ids.length === 0) throw new Error("floor judge: no reference of "
    + `${i.kind} has pictures (org/visual-evidence.json): capture them, `
    + "or the lead marks them unreachable; nothing is judged");
  const refs = new Map<string, { scores: MarketingFloorScores;
    originality: number | null }>();
  let ours: Row = {}; let oursOr: number | null = null;
  let cost = 0; let model = "";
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
        `${LABELS[k]}-`)).map((f) => f.name).join(", ")}`));
    const r = await ask(d, task, files, letters);
    cost += r.cost; model = r.model;
    order.forEach((e, k) => {
      const row = r.j[LABELS[k] as string]!;
      if (e.who === "ours") {
        for (const c of POINTS) ours[c] = low(ours[c] ?? null,
          row[c] ?? null) as number | null;
        oursOr = low(oursOr, row.originality ?? null);
      } else refs.set(e.who, { scores: scoresOf(row),
        originality: row.originality ?? null });
    });
  }
  return finish(d, i, { ids, refs, ours, oursOr, cost, model,
    notSeen: st.notSeen });
}

function finish(d: MarketingVisualJudgeDeps, i: MarketingVisualJudgeInput,
  r: { ids: string[]; refs: Map<string, { scores: MarketingFloorScores;
    originality: number | null }>; ours: Row; oursOr: number | null;
  cost: number; model: string; notSeen: string[] }) {
  const references = r.ids.map((id) => ({ id, ...r.refs.get(id)! }));
  const mine = scoresOf(r.ours);
  const c = marketingFloorCompare(mine, references.map((x) => x.scores),
    { ours: r.oursOr, floor: references.map((x) => x.originality) });
  const pass = c.falls.length === 0 && r.notSeen.length === 0
    && references.length > 0;
  return MarketingVisualVerdict.parse({ kind: i.kind, subject: i.subject,
    version: i.version, judge: r.model, costUsd: r.cost, references,
    notSeen: r.notSeen, ours: mine, oursOriginality: r.oursOr, ...c,
    notes: [], outcome: pass ? "pass" : "fail", at: d.now() });
}
