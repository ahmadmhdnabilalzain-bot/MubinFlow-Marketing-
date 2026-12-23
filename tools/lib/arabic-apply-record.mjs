// Sets the lines of a client group's seat record into the store, where
// the writer changed them (the record holds the text it approved).
//   node tools/lib/arabic-apply-record.mjs <group>...
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { applySource, isCodeGroup } from "./arabic-apply-source.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)),
  "../..");
const DIR = path.join(ROOT, "org/client-arabic");
const un = (v) => Array.isArray(v) ? (v.length > 0 && v.every((x) =>
  typeof x === "string") ? v.join("") : v.map(un)) : v && typeof v ===
  "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) =>
    [k, un(x)])) : v;
// A string stays whole when its line (key, quotes, indent) fits in 80
// characters; else it is cut at spaces into pieces of at most 64
// (or 30, when the string alone is short, so that it does split).
export const wrap = (s, key = "") => {
  const n = [...s].length;
  if (n + [...key].length + 14 <= 80) return s;
  const max = n <= 64 ? 30 : 64;
  const out = []; let cur = "";
  for (const w of s.split(/(?<= )/)) {
    if ([...(cur + w)].length > max && cur) { out.push(cur); cur = ""; }
    cur += w;
  }
  out.push(cur); return out;
};

/** The keys of a group held in English (org/client-arabic/held.json). */
const heldKeys = (dir, g) => {
  const f = path.join(dir, "held.json");
  return fs.existsSync(f) ? Object.keys(JSON.parse(fs.readFileSync(f,
    "utf8")).lines[g] ?? {}) : [];
};

/** Sets the changed lines of one group's record into its store. A group
 * held in code (social, ads-order, schedule-order) is set in its source,
 * and its group file is then regenerated (`writeGroup`). A line
 * whose id is not of this group, or whose key the store does not hold,
 * is refused (it would write a line to a key nothing reads): nothing is
 * written then. `dir` is org/client-arabic (a copy, in tests). */
export function applyRecord(g, dir = DIR, root = ROOT) {
  const rec = un(JSON.parse(fs.readFileSync(path.join(dir, "records",
    `client_${g}.json`), "utf8")));
  if (isCodeGroup(g)) return applySource(g, rec.lines, root, dir);
  // A group with its own file (groups/<g>.json, holding en and ar) is
  // written there; any other group lives in ar.json.
  const own = path.join(dir, "groups", `${g}.json`);
  const guide = fs.existsSync(own);
  const file = guide ? own : path.join(dir, "ar.json");
  const j = JSON.parse(fs.readFileSync(file, "utf8"));
  const store = guide ? j.ar : j[g];
  if (!store || typeof store !== "object") throw new Error(`no group ${g}`);
  const prefix = `client.${g}.`;
  let n = 0;
  for (const l of rec.lines) {
    if (!l.id.startsWith(prefix)) {
      throw new Error(`line ${l.id} is not of group ${g}`);
    }
    const key = l.id.slice(prefix.length);
    // a line held in English (4wa) is not in the store: nothing to set
    if (heldKeys(dir, g).includes(key)) continue;
    if (!Object.hasOwn(store, key)) {
      throw new Error(`line ${l.id} has no key ${key} in the store`);
    }
    const cur = Array.isArray(store[key]) ? store[key].join("")
      : store[key];
    if (cur !== l.ar) { store[key] = wrap(l.ar, key); n++; }
  }
  fs.writeFileSync(file, `${JSON.stringify(j, null, 2)}\n`);
  return n;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { register } = await import("tsx/esm/api");
  register();
  const { writeGroup } = await import("../arabic-extract-groups.mjs");
  for (const g of process.argv.slice(2)) {
    console.log(`${g}: ${applyRecord(g)} line(s) set from the record`);
    if (isCodeGroup(g)) await writeGroup(g);
  }
}
