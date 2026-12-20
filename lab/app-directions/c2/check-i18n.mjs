// node check-i18n.mjs : every key used exists in both languages, and
// no English letters sit in an Arabic string (except brand and units).
import fs from "node:fs";
import { AR_A } from "./js/i18n-ar-a.js";
import { AR_B } from "./js/i18n-ar-b.js";
import { AR_C } from "./js/i18n-ar-c.js";
import { EN_A } from "./js/i18n-en-a.js";
import { EN_B } from "./js/i18n-en-b.js";
import { EN_C } from "./js/i18n-en-c.js";

const ar = { ...AR_A, ...AR_B, ...AR_C },
  en = { ...EN_A, ...EN_B, ...EN_C };
const used = new Set();
for (const f of fs
  .readdirSync("js/views")
  .map((x) => "js/views/" + x)
  .concat(["js/main.js"])) {
  const s = fs.readFileSync(f, "utf8");
  for (const m of s.matchAll(/\bt\("([a-z0-9.]+)"\)/g)) used.add(m[1]);
  for (const m of s.matchAll(/\$\{t\("([a-z0-9.]+)" \+ [^)]*\)/g)) {
    const base = m[1];
    for (const k of Object.keys(en)) if (k.startsWith(base)) used.add(k);
  }
}
let bad = 0;
for (const k of used)
  for (const [n, d] of [
    ["ar", ar],
    ["en", en],
  ])
    if (!(k in d)) {
      console.log("MISSING", n, k);
      bad++;
    }
for (const k of Object.keys(en))
  if (!(k in ar)) {
    console.log("NO AR", k);
    bad++;
  }
for (const k of Object.keys(ar))
  if (!(k in en)) {
    console.log("NO EN", k);
    bad++;
  }
const ok = new Set([
  "Stripe",
  "MF-2412",
  "name@company.example",
  "GoDaddy",
  "Namecheap",
  "Cloudflare",
  "English",
  "MubinFlow",
]);
for (const [k, v0] of Object.entries(ar)) {
  if (/\.h$/.test(k)) continue;
  const v = v0.replace(/\{[a-z]\}/g, "").replace(/example\.$/, "example");
  const w = (v.match(/[A-Za-z][A-Za-z0-9@.\-]*/g) || []).filter(
    (x) => !ok.has(x),
  );
  if (w.length) {
    console.log("LATIN IN AR", k, w);
    bad++;
  }
}
console.log(
  bad ? "FAIL " + bad : "i18n ok: " + Object.keys(en).length + " keys",
);
process.exit(bad ? 1 : 0);
