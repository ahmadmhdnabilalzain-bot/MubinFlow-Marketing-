import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const DIR = join(HERE, "fixtures", "marketing");

/** Joins `$lines` pieces: a space between pieces, "" is a blank line. */
export function joinLines(parts: string[]): string {
  let out = "";
  let blank = false;
  for (const p of parts) {
    if (p === "") blank = true;
    else {
      out += out === "" ? p : blank ? `\n\n${p}` : ` ${p}`;
      blank = false;
    }
  }
  return out;
}

/** Replaces `{ "$lines": [..] }` by the prose it holds, recursively. */
export function joinParts(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(joinParts);
  if (v && typeof v === "object") {
    const o = v as Record<string, unknown>;
    if (Array.isArray(o["$lines"])) return joinLines(o["$lines"] as string[]);
    return Object.fromEntries(
      Object.entries(o).map(([k, x]) => [k, joinParts(x)]));
  }
  return v;
}

/** Reads a fixture as it is on disk, `_from` included. */
export function loadRawFixture(id: string): Record<string, any> {
  return JSON.parse(readFileSync(join(DIR, `${id}.json`), "utf8"));
}

/** Reads a fixture, drops its `_from` note and joins `$lines` prose. */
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

/** The dotted path of the first issue, or "" when the value parses. */
export function firstIssuePath(
  schema: { safeParse(v: unknown): { success: boolean; error?: any } },
  value: unknown,
): string {
  const r = schema.safeParse(value);
  return r.success ? "" : (r.error.issues[0].path as unknown[]).join(".");
}
