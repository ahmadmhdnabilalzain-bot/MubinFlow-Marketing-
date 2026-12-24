// The ad and video script check (W-AD-SCRIPTS). The script step's output
// carries the fields of `skills/copywriter/frameworks/ad-script-fields.md`;
// this checks them. Pure: no calls.
//
// EXPORTED INTERFACE (stable; W-PLAN-TRACE reads it):
//   type AdScript, ScriptLine, ProofRef, ScriptFault, ScriptRule,
//     ScriptShape, ExplainerSpec, LaunchSpec;
//   SHAPES: "ad" | "explainer" | "launch" | "testimonial" | "short-film";
//   checkScript(s): ScriptFault[]       every fault, base rules plus the
//     rules of `s.shape` (ad-script-shapes.ts); [] when it passes;
//   scriptReasons(s): string[]          the faults as sentences;
//   requiredScriptReasons(shape, s?)    when a piece NAMES a shape the
//     check is REQUIRED: a missing or mismatched script is a fault; with
//     no shape the check stays optional (a script is checked if present).
// Base rules: missing-field, no-proof, many-asks, no-picture,
//   bad-picture-source, onscreen-length.
// Explainer rules: beat-order, explainer-length, words-per-second,
//   scene-idea. Launch rules: launch-sequence, reveal-beat, off-beat,
//   launch-cta, calendar-order, cutdown. Shapes `ad`, `testimonial`
//   and `short-film` take the base rules only for now.
import { shapeFaults } from "./ad-script-shapes";

export const SHAPES = ["ad", "explainer", "launch", "testimonial",
  "short-film"] as const;
export type ScriptShape = typeof SHAPES[number];
export type Beat = "problem" | "solution" | "step" | "proof" | "cta";
export type ExplainerSpec = { type: string; seconds: number;
  scenes: { id: string; idea: string }[] };
export type LaunchSpec = { master: number; bpm: number;
  pieces: { kind: string; seconds: number }[];
  reveal: { t: number; heroShots: string[] };
  cutdowns: { seconds: number; from: string[] }[];
  calendar: { teaser: string; reveal: string; launch: string;
    preroll: string };
  availableFrom: string; where: string };

export type ProofRef = { id: string; file: string;
  status: "quotable" | "not-yet" | "never" };
export type Pic = "own" | "licensed" | "built";
export type ScriptLine = { id?: string; t0: number; t1: number; say: string;
  beat?: Beat; scene?: string;
  picture?: string; from?: string; claim?: boolean; proof?: string;
  open?: boolean; ask?: boolean };
export type Hook = { say: string; visual: string; onScreen: string };
export type AdScript = {
  job?: string; person?: { trade?: string; place?: string;
    thisWeek?: string; feel?: string; want?: string; whyNow?: string };
  shape?: ScriptShape; explainer?: ExplainerSpec; launch?: LaunchSpec;
  stage?: string; concept?: { persona?: string; angle?: string;
    offer?: string; format?: string };
  proofRefs?: ProofRef[]; bigQuestion?: string; guess?: string;
  turn?: string; hooks?: Record<string, Hook | undefined>;
  onScreen?: string; firstFrame?: string; lead?: ScriptLine[];
  body?: ScriptLine[];
  cta?: { say?: string; place?: string; after?: string };
  versions?: { name?: string }; lang?: "en" | "ar" };

export type ScriptFault = { rule: ScriptRule; where: string; why: string };
export type ScriptRule = "missing-field" | "no-proof"
  | "many-asks" | "no-picture" | "bad-picture-source"
  | "onscreen-length" | "beat-order" | "explainer-length"
  | "words-per-second" | "scene-idea" | "launch-sequence" | "reveal-beat"
  | "off-beat" | "launch-cta" | "calendar-order" | "cutdown";

export const JOBS = ["reach", "revenue"];
export const STAGES = ["unaware", "problem", "solution", "product",
  "most-aware"];
const PIC: string[] = ["own", "licensed", "built"];

/** Verbs that ask the viewer to act; an ask is a clause that starts
 * with one ("Call now", "then book"), not a noun ("your order"). */
const ASK_VERBS = ["call", "book", "tap", "click", "order", "visit",
  "message", "whatsapp", "dm", "sign up", "register", "download", "shop",
  "follow", "subscribe", "reserve", "apply", "buy", "text"];
const ASK_START = new RegExp(`^(?:please |just |now |then )*`
  + `(${ASK_VERBS.join("|")})\\b`, "i");

const words = (s: string) => s.trim().split(/\s+/).filter(Boolean);
const pick = (o: object | undefined, k: string): unknown =>
  (o as Record<string, unknown> | undefined)?.[k];
const blank = (s: unknown) => typeof s !== "string" || s.trim() === "";

/** The spoken sentences of a line, split on . ! ? and Arabic ؟ ، full
 * stops; a line of one long run counts as one sentence. */
export function sentences(text: string): string[] {
  return text.split(/(?<=[.!?؟])\s+|\n+/).map((x) => x.trim())
    .filter(Boolean);
}

function missing(s: AdScript): ScriptFault[] {
  const out: ScriptFault[] = [];
  const need = (where: string, v: unknown) => {
    if (blank(v)) out.push({ rule: "missing-field", where,
      why: `\`${where}\` is empty or absent` });
  };
  if (!JOBS.includes(s.job ?? "")) out.push({ rule: "missing-field",
    where: "job", why: "`job` is reach or revenue, one only" });
  for (const k of ["trade", "place", "thisWeek", "feel", "want", "whyNow"]) {
    need(`person.${k}`, pick(s.person, k));
  }
  if (!STAGES.includes(s.stage ?? "")) out.push({ rule: "missing-field",
    where: "stage", why: `\`stage\` is one of ${STAGES.join(", ")}` });
  for (const k of ["persona", "angle", "offer", "format"]) {
    need(`concept.${k}`, pick(s.concept, k));
  }
  for (const k of ["bigQuestion", "guess", "turn", "onScreen",
    "firstFrame"]) need(k, (s as Record<string, unknown>)[k]);
  if (!Array.isArray(s.proofRefs)) out.push({ rule: "missing-field",
    where: "proofRefs", why: "`proofRefs` is a list (empty if no claim)" });
  for (const h of ["H1", "H2", "H3"]) {
    const hk = s.hooks?.[h];
    for (const k of ["say", "visual", "onScreen"]) {
      need(`hooks.${h}.${k}`, pick(hk, k));
    }
  }
  if (!Array.isArray(s.lead) || s.lead.length < 2) out.push({
    rule: "missing-field", where: "lead",
    why: "`lead` has at least two lines (confirm the hook, then proof)" });
  if (!Array.isArray(s.body) || s.body.length < 1) out.push({
    rule: "missing-field", where: "body", why: "`body` has lines" });
  for (const k of ["say", "place", "after"]) {
    need(`cta.${k}`, pick(s.cta, k));
  }
  need("versions.name", s.versions?.name);
  return out;
}

const allLines = (s: AdScript): [string, ScriptLine][] => [
  ...(s.lead ?? []).map((l, i): [string, ScriptLine] => [`lead[${i}]`, l]),
  ...(s.body ?? []).map((l, i): [string, ScriptLine] => [`body[${i}]`, l]),
];

function proofs(s: AdScript): ScriptFault[] {
  const out: ScriptFault[] = [];
  const refs = new Map((s.proofRefs ?? []).map((p) => [p.id, p]));
  for (const [where, l] of allLines(s)) {
    if (!l.claim) continue;
    const p = l.proof ? refs.get(l.proof) : undefined;
    if (!l.proof || !p) out.push({ rule: "no-proof", where,
      why: "a claim names a proof ref listed in `proofRefs`" });
    else if (p.status !== "quotable" || blank(p.file)) out.push({
      rule: "no-proof", where, why: `proof ${p.id} is ${p.status}: `
        + "only a quotable, dated file backs a claim" });
  }
  return out;
}

function asks(s: AdScript): ScriptFault[] {
  const out: ScriptFault[] = [];
  for (const [where, l] of allLines(s)) {
    if (l.ask) out.push({ rule: "many-asks", where,
      why: "an ask sits outside the one call to action" });
  }
  const clauses = (s.cta?.say ?? "").split(/[.!?;,]|\b(?:and|or|then)\b/i);
  const verbs = new Set(clauses.map((c) => ASK_START.exec(c.trim())?.[1]
    ?.toLowerCase()).filter(Boolean));
  if (verbs.size > 1) out.push({ rule: "many-asks", where: "cta",
    why: `${verbs.size} asks in the call to action (${[...verbs]
      .join(", ")}): one ask, one place` });
  if (/\b(or|and then)\b/i.test(s.cta?.place ?? "")) out.push({
    rule: "many-asks", where: "cta.place", why: "one place, not two" });
  return out;
}

function pictures(s: AdScript): ScriptFault[] {
  const out: ScriptFault[] = [];
  for (const [where, l] of allLines(s)) {
    if (blank(l.picture)) out.push({ rule: "no-picture", where,
      why: "every line has a picture" });
    else if (/\bstock\b/i.test(l.picture ?? "")) out.push({
      rule: "bad-picture-source", where, why: "a stock picture is not "
        + "taken as licensed: the picture is the client's own or built" });
    else if (!PIC.includes(l.from ?? "")) out.push({
      rule: "bad-picture-source", where, why: "the picture is own, "
        + `licensed or built, not "${l.from ?? "unknown"}" (no celebrity `
        + "photo, no film still)" });
  }
  return out;
}

function screen(s: AdScript): ScriptFault[] {
  const out: ScriptFault[] = [];
  type T = [string, string | undefined];
  const t: T[] = [["onScreen", s.onScreen],
    ...Object.entries(s.hooks ?? {}).map(([k, h]): T =>
      [`hooks.${k}.onScreen`, h?.onScreen])];
  for (const [where, text] of t) {
    if (blank(text)) continue;
    const n = words(text!).length;
    if (n < 4 || n > 6) out.push({ rule: "onscreen-length", where,
      why: `${n} words on screen (4 to 6)` });
  }
  return out;
}

/** Every fault of a script, in the order the rules are listed above. */
export function checkScript(s: AdScript): ScriptFault[] {
  return [...missing(s), ...proofs(s),
    ...asks(s), ...pictures(s), ...screen(s), ...shapeFaults(s)];
}

/** What a piece that names a shape must pass; with no shape, a script
 * is checked only if it is there (optional for now). */
export function requiredScriptReasons(shape: string | undefined,
  s?: AdScript): string[] {
  if (shape === undefined) return s ? scriptReasons(s) : [];
  if (!(SHAPES as readonly string[]).includes(shape)) return [
    `missing-field at shape: "${shape}" is not one of ${SHAPES.join(", ")}`];
  if (!s) return [`missing-field at adScript: a ${shape} carries its script`];
  const bad = s.shape !== shape ? [`missing-field at shape: the script is `
    + `${s.shape ?? "unnamed"}, the piece is ${shape}`] : [];
  return [...bad, ...scriptReasons(s)];
}

/** The faults as sentences, for the writer's repair loop. */
export const scriptReasons = (s: AdScript): string[] =>
  checkScript(s).map((f) => `${f.rule} at ${f.where}: ${f.why}`);
