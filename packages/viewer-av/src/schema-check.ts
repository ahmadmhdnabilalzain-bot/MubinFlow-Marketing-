// Reads a model answer as data: strips a code fence, parses JSON and
// checks it against the JSON Schema subset the provider accepts.
// Pages read on 2026-12-10 (Google's own):
//   https://ai.google.dev/gemini-api/docs/structured-output
// Said there: types string, number, integer, boolean, object, array
// and null (as a type list); object: properties, required,
// additionalProperties; string: enum; number: enum, minimum, maximum;
// array: items, minItems, maxItems. minLength, maxLength,
// uniqueItems and the like are NOT enforced by the provider, so this
// file checks them here. "Always validate values in your application."
export type Schema = {
  type?: string | string[]; properties?: Record<string, Schema>;
  required?: string[]; additionalProperties?: boolean | Schema;
  items?: Schema; enum?: unknown[]; minimum?: number; maximum?: number;
  minItems?: number; maxItems?: number; minLength?: number;
  maxLength?: number; uniqueItems?: boolean; description?: string;
};
export type Read = { ok: true; value: unknown } | { ok: false; why: string };

/** The JSON of an answer: the whole text, or the inside of a fence. */
export function parseAnswer(text: string): Read {
  const t = text.trim();
  const m = /^```(?:json)?\s*([\s\S]*?)\s*```$/i.exec(t);
  try { return { ok: true, value: JSON.parse(m ? m[1]! : t) }; } catch {
    return { ok: false, why: "the answer is not JSON" };
  }
}

function kind(v: unknown): string {
  if (v === null) return "null";
  if (Array.isArray(v)) return "array";
  if (typeof v === "number" && Number.isInteger(v)) return "integer";
  return typeof v;
}

function typeOk(v: unknown, want: string[]): boolean {
  const k = kind(v);
  return want.includes(k) || (k === "integer" && want.includes("number"));
}

function numberErrors(v: number, s: Schema, at: string): string[] {
  const out: string[] = [];
  if (s.minimum !== undefined && v < s.minimum) out.push(`${at} is low`);
  if (s.maximum !== undefined && v > s.maximum) out.push(`${at} is high`);
  return out;
}

function listErrors(v: unknown[], s: Schema, at: string): string[] {
  const out: string[] = [];
  if (s.minItems !== undefined && v.length < s.minItems) {
    out.push(`${at} has too few items`);
  }
  if (s.maxItems !== undefined && v.length > s.maxItems) {
    out.push(`${at} has too many items`);
  }
  if (s.uniqueItems && new Set(v.map((x) => JSON.stringify(x))).size
    !== v.length) out.push(`${at} repeats an item`);
  if (s.items) v.forEach((x, i) => out.push(...check(x, s.items!,
    `${at}[${i}]`)));
  return out;
}

function objectErrors(v: Record<string, unknown>, s: Schema,
  at: string): string[] {
  const out: string[] = [];
  const props = s.properties ?? {};
  for (const r of s.required ?? []) {
    if (!(r in v)) out.push(`${at}.${r} is missing`);
  }
  for (const [k, x] of Object.entries(v)) {
    const sub = props[k]
      ?? (typeof s.additionalProperties === "object"
        ? s.additionalProperties : undefined);
    if (sub) out.push(...check(x, sub, `${at}.${k}`));
    else if (s.additionalProperties === false) {
      out.push(`${at}.${k} is not allowed`);
    }
  }
  return out;
}

function stringErrors(v: string, s: Schema, at: string): string[] {
  const out: string[] = [];
  if (s.minLength !== undefined && v.length < s.minLength) {
    out.push(`${at} is too short`);
  }
  if (s.maxLength !== undefined && v.length > s.maxLength) {
    out.push(`${at} is too long`);
  }
  return out;
}

/** Every way `v` differs from the schema, as short sentences. */
export function check(v: unknown, s: Schema, at = "$"): string[] {
  const want = s.type === undefined ? [] : [s.type].flat();
  if (want.length && !typeOk(v, want)) {
    return [`${at} is ${kind(v)}, not ${want.join(" or ")}`];
  }
  if (s.enum && !s.enum.some((e) => JSON.stringify(e) === JSON.stringify(v))) {
    return [`${at} is not one of the allowed values`];
  }
  if (typeof v === "number") return numberErrors(v, s, at);
  if (typeof v === "string") return stringErrors(v, s, at);
  if (Array.isArray(v)) return listErrors(v, s, at);
  if (v !== null && typeof v === "object") {
    return objectErrors(v as Record<string, unknown>, s, at);
  }
  return [];
}

/** The answer as data, or why it cannot be read as such. */
export function readAs(text: string, s: Schema): Read {
  const p = parseAnswer(text);
  if (!p.ok) return p;
  const bad = check(p.value, s);
  return bad.length ? { ok: false, why: bad.slice(0, 5).join("; ") } : p;
}
