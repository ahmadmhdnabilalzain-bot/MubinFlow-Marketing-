// Sets the lines of a client group's seat record into the store, where
// the writer changed them (the record holds the text it approved).
//   node tools/lib/arabic-apply-record.mjs <group>...
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)),
  "../..");
const DIR = path.join(ROOT, "org/client-arabic");
const un = (v) => Array.isArray(v) ? (v.length > 0 && v.every((x) =>
  typeof x === "string") ? v.join("") : v.map(un)) : v && typeof v ===
  "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) =>
    [k, un(x)])) : v;
const wrap = (s) => {
  if ([...s].length <= 64) return s;
  const out = []; let cur = "";
  for (const w of s.split(/(?<= )/)) {
    if ([...(cur + w)].length > 64 && cur) { out.push(cur); cur = ""; }
    cur += w;
  }
  out.push(cur); return out;
};

/** Sets the changed lines of one group's record into its store. A line
 * whose id is not of this group, or whose key the store does not hold,
 * is refused (it would write a line to a key nothing reads): nothing is
 * written then. `dir` is org/client-arabic (a copy, in tests). */
export function applyRecord(g, dir = DIR) {
  const rec = un(JSON.parse(fs.readFileSync(path.join(dir, "records",
    `client_${g}.json`), "utf8")));
  const guide = g.startsWith("guide-");
  const file = guide ? path.join(dir, "groups", `${g}.json`)
    : path.join(dir, "ar.json");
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
    if (!Object.hasOwn(store, key)) {
      throw new Error(`line ${l.id} has no key ${key} in the store`);
    }
    const cur = Array.isArray(store[key]) ? store[key].join("")
      : store[key];
    if (cur !== l.ar) { store[key] = wrap(l.ar); n++; }
  }
  fs.writeFileSync(file, `${JSON.stringify(j, null, 2)}\n`);
  return n;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const g of process.argv.slice(2)) {
    console.log(`${g}: ${applyRecord(g)} line(s) set from the record`);
  }
}
