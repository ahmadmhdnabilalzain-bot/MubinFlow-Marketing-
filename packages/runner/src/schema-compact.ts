// A tool's input schema without its repeats. artifact_submit repeats
// the list of agents eight times and the list of documents three; the
// same text goes to the model on every turn. A subtree that appears
// twice or more is written once under `$defs` and pointed to with
// `$ref`. The schema means exactly what it did: `expandSchema` gives
// the original back, and the tests prove it for every tool.
type Json = null | boolean | number | string | Json[] | { [k: string]: Json };
type Obj = { [k: string]: Json };

const MIN_CHARS = 120;
const REF = "#/$defs/";
const MAPS = ["properties", "patternProperties", "$defs", "definitions"];
const ONE = ["items", "additionalProperties", "not", "propertyNames",
  "contains", "if", "then", "else"];
const MANY = ["anyOf", "oneOf", "allOf", "prefixItems"];

const isObj = (v: Json | undefined): v is Obj =>
  typeof v === "object" && v !== null && !Array.isArray(v);

/** Calls `fn(parent, key)` for each schema node under `node`: a place
 * where a schema stands, never a plain list such as `enum`. */
function eachChild(node: Obj, fn: (p: Obj | Json[], k: string | number) =>
  void): void {
  for (const m of MAPS) {
    const map = node[m];
    if (isObj(map)) for (const k of Object.keys(map)) fn(map, k);
  }
  for (const k of ONE) {
    const v = node[k];
    if (isObj(v)) fn(node, k);
    else if (Array.isArray(v)) v.forEach((_, i) => fn(v, i));
  }
  for (const k of MANY) {
    const v = node[k];
    if (Array.isArray(v)) v.forEach((_, i) => fn(v, i));
  }
}

const canon = (v: Json): string => JSON.stringify(v, (_k, x) =>
  isObj(x) ? Object.fromEntries(Object.entries(x).sort(([a], [b]) =>
    a < b ? -1 : 1)) : x);

type Seen = Map<string, { n: number; node: Obj; size: number }>;

function count(node: Obj, seen: Seen, top: boolean): void {
  if (!top) {
    const key = canon(node);
    const e = seen.get(key);
    if (e) e.n += 1; else seen.set(key, { n: 1, node, size: key.length });
  }
  eachChild(node, (p, k) => {
    const c = (p as Obj)[k as string] ?? (p as Json[])[k as number];
    if (isObj(c as Json)) count(c as Obj, seen, false);
  });
}

function replace(node: Obj, key: string, name: string, defs: Obj): void {
  eachChild(node, (p, k) => {
    const slot = p as Record<string | number, Json>;
    const c = slot[k] as Json;
    if (!isObj(c) || (p === defs && k === name)) return;
    if (canon(c) === key) slot[k] = { $ref: `${REF}${name}` };
    else replace(c, key, name, defs);
  });
}

const done = new WeakMap<object, Record<string, unknown>>();

/** The schema with each repeated subtree written once. A schema that
 * has no repeat worth the pointer is returned as it was. */
export function compactSchema(schema: Record<string, unknown>):
  Record<string, unknown> {
  const had = done.get(schema);
  if (had) return had;
  const out = compact(schema);
  done.set(schema, out);
  return out;
}

function compact(schema: Record<string, unknown>):
  Record<string, unknown> {
  const root = structuredClone(schema) as Obj;
  const defs: Obj = isObj(root["$defs"]) ? root["$defs"] : {};
  let n = 0;
  for (;;) {
    const seen: Seen = new Map();
    count(root, seen, true);
    const best = [...seen.entries()].filter(([, e]) => e.n >= 2
      && e.size >= MIN_CHARS && !("$ref" in e.node)
      && e.size * (e.n - 1) > 40 + 20 * e.n)
      .sort((a, b) => b[1].size * b[1].n - a[1].size * a[1].n)[0];
    if (!best) break;
    let name = `dup${n += 1}`;
    while (name in defs) name = `dup${n += 1}`;
    defs[name] = structuredClone(best[1].node);
    root["$defs"] = defs;
    replace(root, best[0], name, defs);
    if (n > 200) throw new Error("schema-compact did not settle");
  }
  return n === 0 ? schema : root;
}

const OURS = /^dup\d+$/;

/** The original schema back: each `$ref` to a definition made here
 * written in place, and those definitions dropped (a definition the
 * schema had of its own stays). For proof; the model gets the compact
 * form. */
export function expandSchema(schema: Record<string, unknown>):
  Record<string, unknown> {
  const root = structuredClone(schema) as Obj;
  const defs = root["$defs"];
  if (!isObj(defs)) return root;
  const mine = Object.fromEntries(Object.entries(defs)
    .filter(([k]) => OURS.test(k)));
  for (const k of Object.keys(mine)) delete defs[k];
  if (Object.keys(defs).length === 0) delete root["$defs"];
  const open = (v: Json): Json => {
    if (Array.isArray(v)) return v.map(open);
    if (!isObj(v)) return v;
    const ref = v["$ref"];
    const name = typeof ref === "string" && ref.startsWith(REF)
      ? ref.slice(REF.length) : "";
    if (OURS.test(name)) return open(mine[name] as Json);
    return Object.fromEntries(Object.entries(v).map(([k, x]) =>
      [k, open(x)]));
  };
  return open(root) as Obj;
}
