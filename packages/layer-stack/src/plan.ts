// Checks a stack (refusing with a reason) and turns it into the list
// of passes to run. Layer results and the running composite each use
// a pair of buffers, so any number of layers and effects needs four.
import { BLEND_MODES, type LayerSpec, type SourceSpec, type StackSpec }
  from "./types";
import { sizingProblem } from "./sizing";
import { parseColour } from "./colour";
import { getEffect, passesOf, resolveParams } from "./effect";
import { ensureBuiltins } from "./effects-builtin";

export const LIMITS = { layers: 16, effectsPerLayer: 8, passes: 64,
  size: 4096, textSize: 1024, textChars: 2000 } as const;

export type Buf = "L0" | "L1" | "A0" | "A1";
export type Step =
  | { op: "clear"; write: Buf }
  | { op: "layer"; layer: number; write: Buf }
  | { op: "effect"; layer: number; effect: number; pass: number;
    read: Buf; write: Buf }
  | { op: "composite"; layer: number; top: Buf; read: Buf; write: Buf }
  | { op: "present"; read: Buf };

export type Plan = { steps: Step[]; passes: number; final: Buf };
export type Verdict = { ok: true } | { ok: false; reason: string };
const no = (reason: string): Verdict => ({ ok: false, reason });

function sourceProblem(s: SourceSpec | undefined, of = ""):
string | null {
  if (s?.kind === "solid" && !parseColour(s.colour))
    return `${of}"${s.colour}" is not a hex colour`;
  if (s?.kind === "canvas" && !(s.canvas && s.canvas.width > 0
    && s.canvas.height > 0))
    return `${of}the canvas has no size yet`;
  if (s?.kind !== "text") return null;
  const { size, weight } = s;
  if (size !== undefined && !(typeof size === "number" && size >= 1
    && size <= LIMITS.textSize))
    return `${of}text size ${size} is outside 1 to ${LIMITS.textSize}`;
  if (weight !== undefined && !(typeof weight === "number"
    && weight >= 1 && weight <= 1000))
    return `${of}text weight ${weight} is outside 1 to 1000`;
  return s.text.length > LIMITS.textChars
    ? `${of}text of ${s.text.length} characters; at most ${
      LIMITS.textChars}` : null;
}

function layerProblem(l: LayerSpec): string | null {
  const at = `layer "${l.id}"`;
  if (l.blend !== undefined && !BLEND_MODES.includes(l.blend))
    return `${at}: blend "${l.blend}" is not one of ${
      BLEND_MODES.join(", ")}`;
  if (l.opacity !== undefined && !(l.opacity >= 0 && l.opacity <= 1))
    return `${at}: opacity ${l.opacity} is outside 0 to 1`;
  const src = sourceProblem(l.source) ?? sourceProblem(l.mask?.source,
    "mask ");
  if (src) return `${at}: ${src}`;
  const sz = sizingProblem(l.sizing)
    ?? sizingProblem(l.mask?.sizing);
  if (sz) return `${at}: ${sz}`;
  return effectsProblem(l, at);
}

function effectsProblem(l: LayerSpec, at: string): string | null {
  const fx = l.effects ?? [];
  if (fx.length > LIMITS.effectsPerLayer)
    return `${at}: ${fx.length} effects; at most ${
      LIMITS.effectsPerLayer}`;
  for (const u of fx) {
    const e = getEffect(u.id);
    if (!e) return `${at}: no effect "${u.id}"`;
    const r = resolveParams(e, u.params);
    if (!r.ok) return `${at}: ${r.reason}`;
  }
  return null;
}

/** Says yes, or why the stack is refused. */
export function checkStack(s: StackSpec): Verdict {
  ensureBuiltins();
  const bad = (n: number) => !Number.isInteger(n) || n < 1
    || n > LIMITS.size;
  if (bad(s.width) || bad(s.height))
    return no(`size ${s.width} x ${s.height}: each side is a whole `
      + `number from 1 to ${LIMITS.size}`);
  if (s.layers.length === 0) return no("the stack has no layers");
  if (s.layers.length > LIMITS.layers)
    return no(`${s.layers.length} layers; at most ${LIMITS.layers}`);
  const ids = new Set<string>();
  for (const l of s.layers) {
    if (ids.has(l.id)) return no(`two layers are called "${l.id}"`);
    ids.add(l.id);
    const p = layerProblem(l);
    if (p) return no(p);
  }
  if (s.background && !parseColour(s.background))
    return no(`background "${s.background}" is not a hex colour`);
  return buildPlan(s).passes > LIMITS.passes
    ? no(`${buildPlan(s).passes} passes; at most ${LIMITS.passes}`)
    : { ok: true };
}

const other = (b: Buf): Buf =>
  b === "L0" ? "L1" : b === "L1" ? "L0" : b === "A0" ? "A1" : "A0";

/** The passes, in order. Hidden layers are skipped. */
export function buildPlan(s: StackSpec): Plan {
  ensureBuiltins();
  const steps: Step[] = [{ op: "clear", write: "A0" }];
  let acc: Buf = "A0";
  s.layers.forEach((l, layer) => {
    if (l.visible === false) return;
    let cur: Buf = "L0";
    steps.push({ op: "layer", layer, write: cur });
    (l.effects ?? []).forEach((u, effect) => {
      const n = passesOf(getEffect(u.id)!);
      for (let pass = 0; pass < n; pass++) {
        steps.push({ op: "effect", layer, effect, pass, read: cur,
          write: other(cur) });
        cur = other(cur);
      }
    });
    steps.push({ op: "composite", layer, top: cur, read: acc,
      write: other(acc) });
    acc = other(acc);
  });
  steps.push({ op: "present", read: acc });
  return { steps, passes: steps.length - 1, final: acc };
}
