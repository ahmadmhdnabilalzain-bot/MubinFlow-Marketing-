// A tool's JSON schema in the subset Gemini's function declarations
// take: `$ref` and `$defs` expanded, the keys it does not know left
// out, `const` and a type list rewritten. The meaning is kept; the
// text is the same every turn, so it stays in the cached prefix.
type Json = null | boolean | number | string | Json[] | { [k: string]: Json };
type Obj = { [k: string]: Json };

const KEEP = ["type", "format", "title", "description",
  "minItems", "maxItems", "minimum", "maximum", "minLength", "maxLength",
  "pattern", "default", "required"];
const MAX_DEPTH = 24;

const isObj = (v: Json | undefined): v is Obj =>
  typeof v === "object" && v !== null && !Array.isArray(v);

function pointer(root: Obj, ref: string): Obj | undefined {
  if (!ref.startsWith("#/")) return undefined;
  let at: Json | undefined = root;
  for (const k of ref.slice(2).split("/")) {
    at = isObj(at) ? at[k.replace(/~1/g, "/").replace(/~0/g, "~")]
      : undefined;
  }
  return isObj(at) ? at : undefined;
}

/** `type` as Gemini wants it: one name, with `nullable` for a list. */
function typeOf(s: Obj, out: Obj): void {
  const t = s["type"];
  if (typeof t === "string") out["type"] = t;
  else if (Array.isArray(t)) {
    const some = t.filter((x) => x !== "null");
    if (some.length > 0) out["type"] = some[0] as Json;
    if (some.length < t.length) out["nullable"] = true;
  }
}

/** An enum of strings stays one. Gemini takes no other kind, so a
 * list of numbers or other values becomes words in the description. */
function enumOf(s: Obj, out: Obj): void {
  const list = s["enum"] ?? (s["const"] === undefined ? undefined
    : [s["const"] as Json]);
  if (!Array.isArray(list)) return;
  if (list.every((v) => typeof v === "string")) out["enum"] = list;
  else out["description"] = `${out["description"] ?? ""} (one of: ${
    list.map((v) => JSON.stringify(v)).join(", ")})`.trim();
}

function walk(root: Obj, s: Obj, depth: number): Obj {
  if (depth > MAX_DEPTH) return { type: "object",
    description: "(nested too deep to show)" };
  const ref = s["$ref"];
  if (typeof ref === "string") {
    const hit = pointer(root, ref);
    if (!hit) throw new Error(`gemini schema: ${ref} points nowhere`);
    return walk(root, hit, depth + 1);
  }
  const out: Obj = {};
  for (const k of KEEP) if (s[k] !== undefined && k !== "type") {
    out[k] = s[k] as Json;
  }
  typeOf(s, out);
  enumOf(s, out);
  const props = s["properties"];
  if (isObj(props)) out["properties"] = Object.fromEntries(Object.entries(
    props).map(([k, v]) => [k, walk(root, isObj(v) ? v : {}, depth + 1)]));
  const items = s["items"];
  if (isObj(items)) out["items"] = walk(root, items, depth + 1);
  const any = s["anyOf"] ?? s["oneOf"];
  if (Array.isArray(any)) out["anyOf"] = any.map((v) =>
    walk(root, isObj(v) ? v : {}, depth + 1));
  return out;
}

/** The schema of one tool for a function declaration. */
export function geminiSchema(schema: Record<string, unknown>): Obj {
  const root = schema as Obj;
  return walk(root, root, 0);
}
