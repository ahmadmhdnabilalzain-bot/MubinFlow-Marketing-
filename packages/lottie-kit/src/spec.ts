// A file checked against the official Lottie specification schema
// (vendor/lottie-spec, version 1.0, MIT). A file that fails is refused,
// and each problem is said in words with the place it is found.
import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020";
import type { ErrorObject, ValidateFunction } from "ajv/dist/2020";

const SCHEMA = new URL("../vendor/lottie-spec/lottie.schema.jsonc",
  import.meta.url);
/** The most problems named; a broken file can break in hundreds of places. */
export const MAX_PROBLEMS = 8;

type Schema = { $id: string; $defs: Record<string, Record<string,
  { allOf?: { properties?: { ty?: { const?: unknown } } }[] }>> };
let compiled: { ajv: Ajv2020; check: ValidateFunction; root: Schema }
  | undefined;
function validator(): NonNullable<typeof compiled> {
  if (!compiled) {
    const root = JSON.parse(readFileSync(SCHEMA, "utf8")) as Schema;
    const ajv = new Ajv2020({ strict: false, allErrors: true });
    compiled = { ajv, check: ajv.compile(root), root };
  }
  return compiled;
}

/** The schema's own definition of the shape or layer with this "ty". */
function defFor(ty: unknown): string | undefined {
  const { root } = validator();
  for (const [cat, defs] of Object.entries(root.$defs)) {
    for (const [name, d] of Object.entries(defs)) {
      if (name.startsWith("all-")) continue;
      if (d.allOf?.some((p) => p.properties?.ty?.const === ty))
        return `${root.$id}#/$defs/${cat}/${name}`;
    }
  }
  return undefined;
}

/** "/layers/0/shapes/1" as "layers[0].shapes[1]". */
export function placeOf(pointer: string): string {
  if (!pointer) return "the file";
  return pointer.slice(1).split("/").map((p) => p.replace(/~1/g, "/")
    .replace(/~0/g, "~")).reduce((s, p) =>
    /^\d+$/.test(p) ? `${s}[${p}]` : s ? `${s}.${p}` : p, "");
}

const article = (t: string): string =>
  /^[aeiou]/.test(t) ? `an ${t}` : `a ${t}`;

function say(e: ErrorObject): string {
  const at = placeOf(e.instancePath);
  const p = e.params as Record<string, unknown>;
  switch (e.keyword) {
    case "required": return `${at} has no "${String(p["missingProperty"])}"`;
    case "additionalProperties":
      return `${at} has "${String(p["additionalProperty"])}", which the `
        + "specification does not allow there";
    case "type": return `${at} must be ${article(String(p["type"]))}`;
    case "const": return `${at} must be ${JSON.stringify(p["allowedValue"])}`;
    case "enum": return `${at} must be one of `
      + (p["allowedValues"] as unknown[]).map((v) => JSON.stringify(v))
        .join(", ");
    case "minimum": case "maximum": case "exclusiveMinimum":
    case "exclusiveMaximum":
      return `${at} ${e.message ?? "is out of range"}`;
    default: return `${at} ${e.message ?? "does not fit the specification"}`;
  }
}

// Wrapper keywords only say "one of these did not fit"; the problem is in
// the branches under them, which are listed on their own.
const WRAPPERS = new Set(["oneOf", "anyOf", "allOf", "if", "not", "$ref"]);

const valueAt = (file: unknown, pointer: string): unknown => pointer.split("/")
  .slice(1).reduce<unknown>((o, k) => (o as Record<string, unknown>)?.[
    k.replace(/~1/g, "/").replace(/~0/g, "~")], file);

/** Errors of `file`, where a "one of these types" failure is replaced by
 * the errors of the one type the object says it is (its "ty"). */
function focused(file: unknown, errs: ErrorObject[],
  depth: number): ErrorObject[] {
  const wide = errs.filter((e) => e.keyword === "oneOf");
  if (!wide.length || depth > 6) {
    return errs.filter((e) => !WRAPPERS.has(e.keyword));
  }
  const dead = wide.map((e) => e.instancePath);
  const keep = errs.filter((e) => !WRAPPERS.has(e.keyword) && !dead.some(
    (p) => e.instancePath === p || e.instancePath.startsWith(`${p}/`)));
  const out = [...keep];
  for (const e of wide) {
    const one = valueAt(file, e.instancePath) as { ty?: unknown } | undefined;
    const ref = defFor(one?.ty);
    const sub = ref ? validator().ajv.getSchema(ref) : undefined;
    if (!sub || sub(one)) { out.push(e); continue; }
    const moved = (sub.errors ?? []).map((x) => ({ ...x,
      instancePath: e.instancePath + x.instancePath }));
    out.push(...focused(file, moved, depth + 1));
  }
  return out;
}

/** The problems the official schema finds, in words; empty when it fits. */
export function specProblems(file: unknown): string[] {
  const { check } = validator();
  if (check(file)) return [];
  const errs = focused(file, check.errors ?? [], 0);
  const seen = new Set<string>();
  const out: string[] = [];
  for (const e of errs.length ? errs : check.errors ?? []) {
    const s = say(e);
    if (!seen.has(s)) { seen.add(s); out.push(s); }
  }
  if (out.length > MAX_PROBLEMS) {
    const more = out.length - MAX_PROBLEMS;
    return [...out.slice(0, MAX_PROBLEMS), `and ${more} more`];
  }
  return out;
}
