// Per-shape beat rules of the script check (W-AD-SCRIPTS, shapes). Pure.
// `explainer`: problem, solution, how it works in 3 steps, proof, call
// to action, timed for 30, 45 or 60 seconds, one idea a scene, at most
// 2.5 spoken words a second. `launch`: teaser, reveal and launch day as
// a short sequence, a reveal beat with hero shots, cuts on the music's
// beat, one "available from / where" ask, cutdowns of 6, 15 and 30
// seconds from one master, and a pre-roll date for the campaign
// calendar. Interface: see the top of ad-script.ts.
import type { AdScript, ScriptFault, ScriptLine, ScriptRule } from
  "./ad-script";

export const EXPLAINER_SECONDS = [30, 45, 60];
export const EXPLAINER_TYPES = ["product", "service", "how-to"];
export const BEATS = ["problem", "solution", "step", "step", "step",
  "proof", "cta"];
export const MAX_WORDS_PER_SECOND = 2.5;
export const MAX_LINE_WORDS_PER_SECOND = 3;
export const MAX_SCENE_SECONDS = 15;
export const CUTDOWNS = [6, 15, 30];
export const BEAT_TOLERANCE = 0.2;
export const REVEAL_BY = 8;

/** The beats of the shapes as the film plan holds them (the form of
 * tools/lib/script-shapes.mjs): `start` is the window, as shares of the
 * stated length, in which a beat may begin; `max` the most seconds it
 * may last. ONE SOURCE: script-shapes.mjs registers these. */
export type PlanBeat = { id: string; start: [number, number]; max?: number };
export const SHAPE_BEATS: Record<string, PlanBeat[]> = {
  explainer: [{ id: "problem", start: [0, 0] },
    { id: "solution", start: [0.15, 0.25] },
    { id: "step-1", start: [0.25, 0.35] },
    { id: "step-2", start: [0.4, 0.5] },
    { id: "step-3", start: [0.55, 0.65] },
    { id: "proof", start: [0.65, 0.8] },
    { id: "cta", start: [0.7, 1], max: 8 }],
  launch: [{ id: "hook", start: [0, 0], max: 4 },
    { id: "reveal", start: [0, 0.27] },
    { id: "product", start: [0.2, 0.7] },
    { id: "proof", start: [0.4, 0.9] },
    { id: "cta", start: [0.7, 1], max: 8 }],
};

const F = (rule: ScriptRule, where: string, why: string): ScriptFault =>
  ({ rule, where, why });
const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
const lines = (s: AdScript): ScriptLine[] => [...(s.lead ?? []),
  ...(s.body ?? [])].sort((a, b) => a.t0 - b.t0);

function explainerFields(s: AdScript): ScriptFault[] {
  const e = s.explainer, out: ScriptFault[] = [];
  if (!e) return [F("missing-field", "explainer",
    "an explainer names its type, length and scenes")];
  if (!EXPLAINER_TYPES.includes(e.type ?? "")) out.push(F("missing-field",
    "explainer.type", `type is ${EXPLAINER_TYPES.join(", ")}`));
  if (!EXPLAINER_SECONDS.includes(e.seconds ?? 0)) out.push(F(
    "explainer-length", "explainer.seconds",
    `${e.seconds ?? "no"} seconds: an explainer runs 30, 45 or 60`));
  if (!Array.isArray(e.scenes) || e.scenes.length < 5) out.push(F(
    "missing-field", "explainer.scenes", "scenes: one idea each, at "
      + "least five (problem, solution, steps, proof, call)"));
  return out;
}

function explainerBeats(s: AdScript): ScriptFault[] {
  const out: ScriptFault[] = [], ls = lines(s);
  const seq = ls.map((l) => l.beat ?? "none");
  const order: string[] = [];
  for (const b of seq) if (b !== order.at(-1)) order.push(b);
  const steps = new Set(ls.filter((l) => l.beat === "step")
    .map((l) => l.scene ?? l.t0)).size;
  if (seq.includes("none")) out.push(F("beat-order", "lines",
    "every line names its beat"));
  const flat = order.filter((b) => b !== "step");
  if (flat.join() !== "problem,solution,proof,cta"
    || order.indexOf("step") !== 2 || order.filter((b) => b === "step")
      .length !== 1) out.push(F("beat-order", "lines", "beats run problem,"
    + ` solution, steps, proof, cta in that order, got ${order.join(", ")}`));
  if (steps !== 3) out.push(F("beat-order", "steps",
    `${steps} step scenes: how it works is exactly 3 steps`));
  return out;
}

function explainerTiming(s: AdScript): ScriptFault[] {
  const e = s.explainer, out: ScriptFault[] = [], ls = lines(s);
  if (!e || !ls.length || !EXPLAINER_SECONDS.includes(e.seconds)) return out;
  const end = Math.max(...ls.map((l) => l.t1));
  if (end > e.seconds || end < e.seconds - 3) out.push(F(
    "explainer-length", "timing", `ends at ${end} s: runs to ${e.seconds}`
      + " s (within 3 s)"));
  const cta = ls.find((l) => l.beat === "cta");
  if (cta && cta.t0 < e.seconds - 8) out.push(F("explainer-length", "cta",
    "the call to action takes the last 8 seconds, once"));
  const total = ls.reduce((n, l) => n + words(l.say ?? ""), 0);
  if (total > MAX_WORDS_PER_SECOND * e.seconds) out.push(F(
    "words-per-second", "script", `${total} words in ${e.seconds} s: at `
      + `most ${MAX_WORDS_PER_SECOND * e.seconds}`));
  for (const [i, l] of ls.entries()) {
    const d = l.t1 - l.t0, n = words(l.say ?? "");
    // a line with words and no time (t1 not after t0) is infinitely fast
    if (n > 0 && (!(d > 0) || n / d > MAX_LINE_WORDS_PER_SECOND)) {
      out.push(F("words-per-second", `line ${i}`, "faster than "
        + `${MAX_LINE_WORDS_PER_SECOND} words a second`));
    }
  }
  return out;
}

function explainerScenes(s: AdScript): ScriptFault[] {
  const out: ScriptFault[] = [], sc = new Map((s.explainer?.scenes ?? [])
    .map((x) => [x.id, x]));
  for (const x of sc.values()) if (!x.idea || /;| and also /.test(x.idea)) {
    out.push(F("scene-idea", x.id, "one idea a scene, in one phrase"));
  }
  const span = new Map<string, [number, number]>();
  for (const [i, l] of lines(s).entries()) {
    if (!l.scene || !sc.has(l.scene)) out.push(F("scene-idea",
      `line ${i}`, "every line sits in a named scene"));
    else {
      const [a, b] = span.get(l.scene) ?? [l.t0, l.t1];
      span.set(l.scene, [Math.min(a, l.t0), Math.max(b, l.t1)]);
    }
  }
  for (const [id, [a, b]] of span) if (b - a > MAX_SCENE_SECONDS) out.push(
    F("scene-idea", id, `a scene runs ${b - a} s (at most `
      + `${MAX_SCENE_SECONDS})`));
  return out;
}

function onBeat(s: AdScript): ScriptFault[] {
  const bpm = s.launch?.bpm ?? 0, out: ScriptFault[] = [];
  if (!(bpm >= 60 && bpm <= 200)) return [F("missing-field", "launch.bpm",
    "bpm of the music, 60 to 200")];
  const bar = 60 / bpm;
  for (const [i, l] of lines(s).entries()) {
    const off = Math.abs(l.t0 / bar - Math.round(l.t0 / bar)) * bar;
    if (off > BEAT_TOLERANCE) out.push(F("off-beat", `line ${i}`,
      `starts at ${l.t0} s, ${off.toFixed(2)} s off the beat of ${bpm} bpm`));
  }
  return out;
}

function launchParts(s: AdScript): ScriptFault[] {
  const l = s.launch, out: ScriptFault[] = [];
  if (!l) return [F("missing-field", "launch", "a launch names its "
    + "master, pieces, reveal, cutdowns, calendar and where")];
  const kinds = (l.pieces ?? []).map((p) => p.kind).join();
  if (kinds !== "teaser,reveal,launch-day") out.push(F("launch-sequence",
    "pieces", `teaser, reveal, launch-day in that order, got ${kinds}`));
  if (!(l.reveal && l.reveal.t <= REVEAL_BY && (l.reveal.heroShots ?? [])
    .length >= 2)) out.push(F("reveal-beat", "reveal", "the reveal is by "
    + `${REVEAL_BY} s with at least two hero product shots`));
  for (const k of ["availableFrom", "where"] as const) {
    if (!l[k] || !String(l[k]).trim()) out.push(F("launch-cta", k,
      `the ask says ${k === "where" ? "where" : "available from when"}`));
  }
  const d = l.calendar;
  if (!d || !(d.teaser < d.reveal && d.reveal <= d.launch && !!d.preroll
    && d.preroll >= d.teaser && d.preroll <= d.launch)) out.push(F(
    "calendar-order", "calendar", "teaser, reveal, launch dates in order "
      + "and a pre-roll date between teaser and launch"));
  return out;
}

function cutdowns(s: AdScript): ScriptFault[] {
  const l = s.launch, out: ScriptFault[] = [], ids = new Map(lines(s)
    .map((x) => [x.id ?? "", x]));
  const got = (l?.cutdowns ?? []).map((c) => c.seconds).sort((a, b) => a - b);
  if (got.join() !== CUTDOWNS.join()) out.push(F("cutdown", "cutdowns",
    `cutdowns of ${CUTDOWNS.join(", ")} seconds from one master`));
  for (const c of l?.cutdowns ?? []) {
    const ls = (c.from ?? []).map((id) => ids.get(id));
    if (ls.length === 0 || ls.some((x) => !x)) out.push(F("cutdown",
      `cut ${c.seconds}`, "a cutdown uses lines of the master, by id"));
    else {
      const dur = ls.reduce((n, x) => n + x!.t1 - x!.t0, 0);
      const w = ls.reduce((n, x) => n + words(x!.say ?? ""), 0);
      if (dur > c.seconds || w > MAX_WORDS_PER_SECOND * c.seconds) out.push(
        F("cutdown", `cut ${c.seconds}`, `${dur} s and ${w} words: too `
          + `long for ${c.seconds} s`));
    }
  }
  return out;
}

/** The faults the script's shape adds to the base check. */
export function shapeFaults(s: AdScript): ScriptFault[] {
  if (s.shape === "explainer") return [...explainerFields(s),
    ...explainerBeats(s), ...explainerTiming(s), ...explainerScenes(s)];
  if (s.shape === "launch") return [...launchParts(s), ...onBeat(s),
    ...cutdowns(s)];
  return [];
}
