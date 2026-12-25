// The functions of the three allowed models, as typed operations over
// fal.ai (LEDGER 4pa, 4pc; org/gen-models.json names the endpoint of
// each function). The input schemas are fal's own, read from its
// OpenAPI on the day in `fal-schemas.json` (scripts/fal-snapshot.mjs).
// An operation is checked against its schema before any money moves:
// an unknown field, a missing one, a wrong type, a value off its list
// or outside its range, or too many items is refused in words.
import schemas from "./fal-schemas.json";
import list from "../../../org/gen-models.json";

type Param = { t: string; e?: unknown[]; min?: number; max?: number;
  minN?: number; maxN?: number; maxLen?: number; of?: string; d?: unknown;
  null?: boolean; req?: number };
type Endpoint = { model: string; fn: string; params: Record<string, Param> };

export const FAL_ENDPOINTS =
  schemas.endpoints as unknown as Record<string, Endpoint>;
export const FAL_READ_ON: string = schemas.readAt;

const allowed = new Set([...list.picture, ...list.video].map((m) => m.id));

/** The endpoint of a function of an allowed model, or undefined. */
export function falEndpoint(model: string, fn: string): string | undefined {
  const all = [...list.picture, ...list.video];
  return all.find((m) => m.id === model)?.functions
    .find((f) => f.fn === fn)?.endpoint;
}

/** The values fal's schema lists for a field; a missing list throws. */
export function falChoices(endpoint: string, field: string): string[] {
  const list = FAL_ENDPOINTS[endpoint]?.params[field]?.e;
  if (!list) throw new Error(`no listed values: ${endpoint} ${field}`);
  return list as string[];
}

/** The functions an allowed model has on fal. */
export const falFunctions = (model: string): string[] =>
  [...list.picture, ...list.video].find((m) => m.id === model)
    ?.functions.map((f) => f.fn) ?? [];

const URLISH = /(^|_)urls?$/;
const okUrl = (s: string) => /^https:\/\//.test(s) || /^data:/.test(s);

const isObject = (x: unknown): x is Record<string, unknown> =>
  typeof x === "object" && x !== null && !Array.isArray(x);

/** fal's ImageSize: a preset name or whole {width, height} pixels. */
function isSize(presets: unknown[], v: unknown): boolean {
  if (typeof v === "string") return presets.includes(v);
  const side = (n: unknown) => Number.isInteger(n) && (n as number) > 0
    && (n as number) <= 14142;
  return isObject(v) && Object.keys(v).length === 2 && side(v.width)
    && side(v.height);
}

function checkOne(name: string, p: Param, v: unknown): string | null {
  if (v === null) return p.null ? null : `${name} may not be null`;
  const bad = (m: string) => `${name} ${m}`;
  if (p.t === "array") {
    if (!Array.isArray(v)) return bad("is a list");
    if (p.maxN !== undefined && v.length > p.maxN) return bad(
      `takes at most ${p.maxN} items; got ${v.length}`);
    if (p.minN !== undefined && v.length < p.minN) return bad(
      `takes at least ${p.minN} items; got ${v.length}`);
    for (const x of v) {
      if (p.of === "object") {
        if (!isObject(x)) return bad("holds objects only");
        continue;
      }
      if (typeof x !== "string") return bad("holds text items only");
      if (URLISH.test(name) && !okUrl(x)) return bad(
        "holds an https address or a data address");
    }
    return null;
  }
  if (p.t === "size") return isSize(p.e ?? [], v) ? null
    : bad(`is {width, height} or one of ${(p.e ?? []).join(", ")}`);
  if (p.t === "string") {
    if (typeof v !== "string") return bad("is text");
    if (URLISH.test(name) && !okUrl(v)) return bad(
      "is an https address or a data address");
    if (p.e && !p.e.includes(v)) return bad(`is one of ${p.e.join(", ")}`);
    if (p.maxLen !== undefined && v.length > p.maxLen) return bad(
      `is at most ${p.maxLen} characters`);
    return null;
  }
  if (p.t === "boolean") return typeof v === "boolean" ? null
    : bad("is true or false");
  if (p.t === "integer" || p.t === "number") {
    if (typeof v !== "number" || !Number.isFinite(v)) return bad(
      "is a number");
    if (p.t === "integer" && !Number.isInteger(v)) return bad(
      "is a whole number");
    if (p.e && !p.e.includes(v)) return bad(`is one of ${p.e.join(", ")}`);
    if (p.min !== undefined && v < p.min) return bad(`is at least ${p.min}`);
    if (p.max !== undefined && v > p.max) return bad(`is at most ${p.max}`);
    return null;
  }
  return bad(`has a type this code does not know: ${p.t}`);
}

/** Checks an input against the endpoint's schema. Nothing is sent. */
export function validateFal(endpoint: string, input: Record<string, unknown>):
{ ok: true; body: Record<string, unknown> } | { ok: false; message: string } {
  const ep = FAL_ENDPOINTS[endpoint];
  if (!ep) return { ok: false, message: `${endpoint} is not an endpoint of `
    + "an allowed model (LEDGER 4pa, 4pc)" };
  const bad = (m: string) => ({ ok: false as const,
    message: `${endpoint}: ${m}` });
  if (!allowed.has(ep.model)) return bad("is recorded only: its model is "
    + "not allowed (LEDGER 4pa, 4pc)");
  for (const k of Object.keys(input)) {
    if (!ep.params[k]) return bad(`${k} is not a field of this endpoint; it `
      + `takes ${Object.keys(ep.params).join(", ")}`);
  }
  for (const [k, p] of Object.entries(ep.params)) {
    if (p.req && (input[k] === undefined || input[k] === "")) return bad(
      `${k} is required`);
    if (input[k] === undefined) continue;
    const why = checkOne(k, p, input[k]);
    if (why) return bad(why);
  }
  return { ok: true, body: { ...input } };
}

/** How many fields each endpoint takes, for the report. */
export const falParamCount = (endpoint: string): number =>
  Object.keys(FAL_ENDPOINTS[endpoint]?.params ?? {}).length;
