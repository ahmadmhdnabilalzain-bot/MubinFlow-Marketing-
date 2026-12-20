// THE effect interface: later fx units register an `Effect` and the
// stack runs it as one or more full-canvas passes on a layer, between
// two ping-pong buffers. Nothing else in the stack knows any effect.
import { parseColour } from "./colour";
import type { ParamValue } from "./types";

export type ParamDef =
  | { key: string; kind: "float"; default: number; min: number;
    max: number }
  | { key: string; kind: "colour"; default: string }
  | { key: string; kind: "vec2"; default: readonly [number, number] };

/** GLSL ES 3.00 source of one pass is the function
 *   vec4 fx(vec4 c, vec2 uv)
 * c is the layer at uv (0 to 1, y up), straight alpha. It may call
 * px(vec2) for any other point, and read u_res (canvas pixels),
 * u_time (seconds), u_pass (0 up to passes - 1) and u_<key> for each
 * param (float, vec3 for a colour, vec2). */
export interface Effect {
  id: string;
  label: string;
  params: readonly ParamDef[];
  /** Full-canvas passes this effect takes; default 1, at most 8. */
  passes?: number;
  glsl: string;
}

export type Uniform = number | [number, number] | [number, number, number];
export type Resolved =
  { ok: true; values: Record<string, Uniform> }
  | { ok: false; reason: string };

const registry = new Map<string, Effect>();
const ID = /^[a-z][a-z0-9-]*$/;
const KEY = /^[a-z][A-Za-z0-9]*$/;

/** Adds an effect; throws when it is not well formed or the id is
 * taken (a programming error, caught the first time it loads). */
export function registerEffect(e: Effect): void {
  if (!ID.test(e.id)) throw new Error(`effect id "${e.id}" is not kebab`);
  if (registry.has(e.id)) throw new Error(`effect "${e.id}" exists`);
  if (!/vec4\s+fx\s*\(\s*vec4\s+\w+\s*,\s*vec2\s+\w+\s*\)/.test(e.glsl))
    throw new Error(`effect "${e.id}" has no vec4 fx(vec4, vec2)`);
  const n = e.passes ?? 1;
  if (!Number.isInteger(n) || n < 1 || n > 8)
    throw new Error(`effect "${e.id}" passes must be 1 to 8`);
  for (const p of e.params) if (!KEY.test(p.key))
    throw new Error(`effect "${e.id}" param "${p.key}" is not a name`);
  registry.set(e.id, e);
}

export const getEffect = (id: string): Effect | undefined =>
  registry.get(id);
export const listEffects = (): Effect[] => [...registry.values()];
export const passesOf = (e: Effect): number => e.passes ?? 1;

function one(id: string, p: ParamDef, v: ParamValue):
Uniform | string {
  const at = `effect ${id}: ${p.key}`;
  if (p.kind === "float") {
    if (typeof v !== "number" || !Number.isFinite(v))
      return `${at} must be a number`;
    return v < p.min || v > p.max
      ? `${at} ${v} is outside ${p.min} to ${p.max}` : v;
  }
  if (p.kind === "colour") {
    const c = typeof v === "string" ? parseColour(v) : null;
    return c ? [c[0], c[1], c[2]] : `${at} must be a hex colour`;
  }
  return typeof v === "object" && v.length === 2
    && v.every((n) => Number.isFinite(n))
    ? [v[0]!, v[1]!] : `${at} must be two numbers`;
}

/** Fills defaults, checks each given value; names the first fault. */
export function resolveParams(e: Effect,
  given: Record<string, ParamValue> = {}): Resolved {
  const known = new Set(e.params.map((p) => p.key));
  for (const k of Object.keys(given)) if (!known.has(k))
    return { ok: false, reason: `effect ${e.id} has no param "${k}"` };
  const values: Record<string, Uniform> = {};
  for (const p of e.params) {
    const r = one(e.id, p, given[p.key] ?? p.default);
    if (typeof r === "string")
      return { ok: false, reason: r };
    values[p.key] = r;
  }
  return { ok: true, values };
}

/** The `uniform` lines for an effect's params. */
export function uniformDecls(e: Effect): string {
  return e.params.map((p) => `uniform ${p.kind === "float" ? "float"
    : p.kind === "colour" ? "vec3" : "vec2"} u_${p.key};`).join("\n");
}
