#!/usr/bin/env node
// Extracts the client messages written in code (Words functions) into
// gated groups of org/client-arabic/groups/, with each argument shown
// as a {slot}. The code is not moved: a test keeps the group equal to
// what the code says (tools/arabic-extract-groups.test.mjs). The social
// and scheduling groups are moved: the code reads their files, which
// are now the only copy.
//   node tools/arabic-extract-groups.mjs [--check]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
export const SOURCES = {
  "ads-order": "packages/worker-service/src/ads-order-texts.ts",
};
const slots = () => new Proxy({}, { get: (_, k) => typeof k === "string"
  ? `{${k}}` : undefined });
const argFor = (name) => name === "links" ? ["{links}"]
  : /^[gr]$|^(range|figures)$/.test(name) ? slots() : `{${name}}`;
const wrap = (s) => {
  if ([...s].length <= 40) return s;
  const out = []; let cur = "";
  for (const w of s.split(/(?<= )/)) {
    if ([...(cur + w)].length > 56 && cur) { out.push(cur); cur = ""; }
    cur += w;
  }
  out.push(cur);
  return out.flatMap((p) => [...p].length <= 56 ? [p]
    : [...p].reduce((a, c, i) => { if (i % 60 === 0) a.push(""); a[a.length
      - 1] += c; return a; }, []));
};

export async function extract(group) {
  const mod = await import(pathToFileURL(path.join(ROOT, SOURCES[group]))
    .href);
  return extractModule(mod, heldOf(group));
}

/** The names of a group's lines held in English (LEDGER 4wa): they are
 * read from org/client-arabic/held.json, never written to the group. */
export const heldOf = (group) => Object.keys(JSON.parse(fs.readFileSync(
  path.join(ROOT, "org/client-arabic/held.json"), "utf8")).lines[group]
  ?? {});

/** The Words functions of a module. A function that cannot be read (it
 * throws, or takes a destructured argument that a slot cannot fill) is
 * listed in `skipped`, never written with "undefined" in its text. */
export function extractModule(mod, held = []) {
  const file = { en: {}, ar: {} }; const skipped = [];
  for (const [name, fn] of Object.entries(mod)) {
    if (typeof fn !== "function" || held.includes(name)) continue;
    const head = fn.toString().split("=>")[0].trim();
    const params = head.replace(/^(async\s*)?\(?|\)?$/g, "")
      .split(",").map((p) => p.trim().split(/[:=\s]/)[0]).filter(Boolean);
    try {
      if (params.some((p) => /^[{[]/.test(p))) throw new Error("pattern");
      const w = fn(...params.map(argFor));
      if (typeof w?.en !== "string" || typeof w?.ar !== "string") {
        throw new Error("not words");
      }
      file.en[name] = wrap(w.en); file.ar[name] = wrap(w.ar);
    } catch { skipped.push(name); }
  }
  return { file, skipped };
}

export const GROUPS = Object.keys(SOURCES);
export const groupFile = (g) => path.join(ROOT, "org/client-arabic/groups",
  `${g}.json`);

/** Writes a group's file from its source (the code is not moved). */
export async function writeGroup(g) {
  const { file } = await extract(g);
  fs.writeFileSync(groupFile(g), `${JSON.stringify(file, null, 2)}\n`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { register } = await import("tsx/esm/api");
  register();
  let bad = 0;
  for (const g of GROUPS) {
    const { file, skipped } = await extract(g);
    const text = `${JSON.stringify(file, null, 2)}\n`;
    if (process.argv.includes("--check")) {
      // a message left out of its group is never gated: that fails too
      if (skipped.length > 0 || !fs.existsSync(groupFile(g))
        || fs.readFileSync(groupFile(g), "utf8") !== text) bad++;
    } else fs.writeFileSync(groupFile(g), text);
    console.log(`${g}: ${Object.keys(file.en).length} message(s)`
      + `${skipped.length ? `; not extracted: ${skipped.join(", ")}` : ""}`);
  }
  process.exit(bad ? 1 : 0);
}
