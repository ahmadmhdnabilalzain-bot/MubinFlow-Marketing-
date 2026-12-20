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

for (const g of process.argv.slice(2)) {
  const rec = un(JSON.parse(fs.readFileSync(path.join(DIR, "records",
    `client_${g}.json`), "utf8")));
  const guide = g.startsWith("guide-");
  const file = guide ? path.join(DIR, "groups", `${g}.json`)
    : path.join(DIR, "ar.json");
  const j = JSON.parse(fs.readFileSync(file, "utf8"));
  const store = guide ? j.ar : j[g];
  let n = 0;
  for (const l of rec.lines) {
    const key = l.id.slice(`client.${g}.`.length);
    const cur = Array.isArray(store[key]) ? store[key].join("")
      : store[key];
    if (cur !== l.ar) { store[key] = wrap(l.ar); n++; }
  }
  fs.writeFileSync(file, `${JSON.stringify(j, null, 2)}\n`);
  console.log(`${g}: ${n} line(s) set from the record`);
}
