import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const DIR = join(HERE, "fixtures", "marketing");

/** Joins `{ "$join": [..] }` parts: JSON lines stay under 80 characters. */
export function joinParts(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(joinParts);
  if (v && typeof v === "object") {
    const o = v as Record<string, unknown>;
    if (Array.isArray(o["$join"])) return (o["$join"] as string[]).join("");
    return Object.fromEntries(
      Object.entries(o).map(([k, x]) => [k, joinParts(x)]));
  }
  return v;
}

/** Reads a fixture, drops its `_from` note and joins long strings. */
export function loadFixture(id: string): Record<string, any> {
  const raw = JSON.parse(readFileSync(join(DIR, `${id}.json`), "utf8"));
  delete raw["_from"];
  return joinParts(raw) as Record<string, any>;
}

/** Sets a dotted path on a deep copy: for the broken variants. */
export function withPath(v: unknown, path: string, value: unknown) {
  const copy = structuredClone(v) as Record<string, any>;
  const keys = path.split(".");
  let node = copy;
  for (const k of keys.slice(0, -1)) node = node[k];
  const last = keys[keys.length - 1] as string;
  if (value === undefined) delete node[last];
  else node[last] = value;
  return copy;
}
