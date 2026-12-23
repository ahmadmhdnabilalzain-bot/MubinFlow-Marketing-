// The one shape every web block is listed in (LEDGER 4vy, R1). A block
// is something an order may place on a page by id, with JSON props: the
// model never writes script for it. Each package lists its own blocks as
// `WEB_BLOCKS` from its src/index.ts; tools/gen-web-blocks.mjs reads
// them all into org/web-blocks.json and skills/web-blocks. This file
// holds only the type and the small schema checks; it has no imports,
// so a package can take the type without taking this package.

export type WebNeed = "none" | "picture" | "video" | "model" | "font";

/** How the block gets onto the page.
 *  mount: a function that mounts it on an element at run time.
 *  markup: a function that returns HTML or CSS to paste in.
 *  bake: runs at build time; its output (picture, video, file) is placed. */
export type WebBlockKind = "mount" | "markup" | "bake";

export interface JsonSchema {
  type?: "object" | "string" | "number" | "integer" | "boolean" | "array";
  description?: string;
  default?: unknown;
  enum?: readonly (string | number)[];
  minimum?: number;
  maximum?: number;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  items?: JsonSchema;
  minItems?: number;
  maxItems?: number;
  properties?: Record<string, JsonSchema>;
  required?: readonly string[];
  additionalProperties?: boolean;
}

export interface WebBlockBudget {
  /** Gzip bytes of the block's own runtime share (shared engines such
   *  as three.js are not counted; the page loads them once). For a
   *  markup or bake block it is the gzip size of what the block makes
   *  with its default props, which is what the page carries. */
  gzipBytes: number;
  /** Milliseconds a frame may take where the block animates. */
  frameMs?: number;
}

export interface WebBlockDescriptor {
  /** Kebab case, unique across every package. */
  id: string;
  /** The workspace package that holds the code. */
  package: string;
  /** Group the catalogue pages are made from. */
  family: string;
  kind: WebBlockKind;
  /** The exported function that mounts, returns or bakes it. */
  mount: string;
  /** One plain sentence. */
  what: string;
  /** An object schema; every property carries a default. */
  props: JsonSchema;
  budget: WebBlockBudget;
  /** What shows instead of motion when the visitor asks for less. */
  reducedMotion: string;
  rtl: { supported: boolean; how: string };
  /** The no-script HTML the page keeps underneath the mount. */
  fallback: string;
  needs: WebNeed[];
}

const KEYWORDS = new Set(["type", "description", "default", "enum",
  "minimum", "maximum", "minLength", "maxLength", "pattern", "items",
  "minItems", "maxItems", "properties", "required",
  "additionalProperties"]);
const TYPES = new Set(["object", "string", "number", "integer", "boolean",
  "array"]);

/** Problems with a schema itself; an empty list means it is usable. */
export function checkSchema(s: JsonSchema, path = "props"): string[] {
  const bad: string[] = [];
  for (const k of Object.keys(s)) {
    if (!KEYWORDS.has(k)) bad.push(`${path}: keyword "${k}" not supported`);
  }
  if (s.type !== undefined && !TYPES.has(s.type)) {
    bad.push(`${path}: unknown type "${s.type}"`);
  }
  if (s.pattern !== undefined) {
    try { new RegExp(s.pattern); } catch { bad.push(`${path}: bad pattern`); }
  }
  if (s.minimum !== undefined && s.maximum !== undefined &&
    s.minimum > s.maximum) bad.push(`${path}: minimum above maximum`);
  for (const [k, v] of Object.entries(s.properties ?? {})) {
    bad.push(...checkSchema(v, `${path}.${k}`));
  }
  if (s.items) bad.push(...checkSchema(s.items, `${path}[]`));
  for (const r of s.required ?? []) {
    if (!s.properties?.[r]) bad.push(`${path}: required "${r}" unknown`);
  }
  return bad;
}

const kind = (v: unknown): string => Array.isArray(v) ? "array" :
  v === null ? "null" : typeof v;

/** Problems with a value against a schema; empty means it fits. */
export function validateValue(s: JsonSchema, v: unknown,
  path = "value"): string[] {
  const bad: string[] = [];
  const t = s.type;
  const ok = t === undefined || kind(v) === t ||
    (t === "integer" && Number.isInteger(v));
  if (!ok) return [`${path}: expected ${t}, got ${kind(v)}`];
  if (s.enum && !s.enum.includes(v as string | number)) {
    bad.push(`${path}: not one of the listed values`);
  }
  if (typeof v === "number") {
    if (s.minimum !== undefined && v < s.minimum) bad.push(`${path}: low`);
    if (s.maximum !== undefined && v > s.maximum) bad.push(`${path}: high`);
  }
  if (typeof v === "string") {
    if (s.minLength !== undefined && v.length < s.minLength) {
      bad.push(`${path}: short`);
    }
    if (s.maxLength !== undefined && v.length > s.maxLength) {
      bad.push(`${path}: long`);
    }
    if (s.pattern !== undefined && !new RegExp(s.pattern).test(v)) {
      bad.push(`${path}: does not match the pattern`);
    }
  }
  if (Array.isArray(v)) {
    if (s.minItems !== undefined && v.length < s.minItems) {
      bad.push(`${path}: too few items`);
    }
    if (s.maxItems !== undefined && v.length > s.maxItems) {
      bad.push(`${path}: too many items`);
    }
    if (s.items) {
      v.forEach((x, i) => bad.push(...validateValue(s.items!, x,
        `${path}[${i}]`)));
    }
  }
  if (kind(v) === "object") {
    const o = v as Record<string, unknown>;
    for (const r of s.required ?? []) {
      if (!(r in o)) bad.push(`${path}.${r}: missing`);
    }
    for (const [k, x] of Object.entries(o)) {
      // own names only: "constructor" is not a listed property
      const sub = s.properties && Object.hasOwn(s.properties, k)
        ? s.properties[k] : undefined;
      if (sub) bad.push(...validateValue(sub, x, `${path}.${k}`));
      else if (s.additionalProperties === false) {
        bad.push(`${path}.${k}: not allowed`);
      }
    }
  }
  return bad;
}

/** The defaults of an object schema, as one object. */
export function defaultsOf(s: JsonSchema): Record<string, unknown> {
  const o: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(s.properties ?? {})) {
    if (v.default !== undefined) o[k] = v.default;
    else if (v.type === "object") o[k] = defaultsOf(v);
  }
  return o;
}

const ID = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;

/** Everything wrong with one descriptor; empty means it is listable. */
export function checkDescriptor(d: WebBlockDescriptor): string[] {
  const bad: string[] = [];
  const at = `${d.id}`;
  if (!ID.test(d.id)) bad.push(`${at}: id is not kebab case`);
  for (const k of ["package", "family", "mount", "what", "reducedMotion",
    "fallback"] as const) {
    if (typeof d[k] !== "string" || d[k].trim() === "") {
      bad.push(`${at}: ${k} is empty`);
    }
  }
  if (!["mount", "markup", "bake"].includes(d.kind)) {
    bad.push(`${at}: kind`);
  }
  if (typeof d.budget?.gzipBytes !== "number" || !(d.budget.gzipBytes > 0)) {
    bad.push(`${at}: budget.gzipBytes is not a number`);
  }
  if (d.budget?.frameMs !== undefined && !(d.budget.frameMs > 0)) {
    bad.push(`${at}: budget.frameMs is not a number`);
  }
  if (typeof d.rtl?.supported !== "boolean" || !d.rtl.how) {
    bad.push(`${at}: rtl needs supported and how`);
  }
  if (!Array.isArray(d.needs) || d.needs.length === 0) {
    bad.push(`${at}: needs is empty`);
  }
  if (d.props?.type !== "object") bad.push(`${at}: props is not an object`);
  else {
    bad.push(...checkSchema(d.props, `${at}.props`));
    for (const [k, v] of Object.entries(d.props.properties ?? {})) {
      if (v.default === undefined && v.type !== "object") {
        bad.push(`${at}.props.${k}: no default`);
      }
    }
    bad.push(...validateValue(d.props, defaultsOf(d.props), `${at}.defaults`));
  }
  return bad;
}

// Small builders so a descriptor stays short and every prop has a default.
export const str = (d: string, description: string,
  more: Partial<JsonSchema> = {}): JsonSchema =>
  ({ type: "string", default: d, description, ...more });
export const num = (d: number, minimum: number, maximum: number,
  description: string, type: "number" | "integer" = "number"): JsonSchema =>
  ({ type, default: d, minimum, maximum, description });
export const bool = (d: boolean, description: string): JsonSchema =>
  ({ type: "boolean", default: d, description });
export const pick = (d: string, values: readonly string[],
  description: string): JsonSchema =>
  ({ type: "string", default: d, enum: values, description });
export const obj = (properties: Record<string, JsonSchema>,
  description?: string): JsonSchema =>
  ({ type: "object", properties, additionalProperties: false,
    ...(description ? { description } : {}) });
