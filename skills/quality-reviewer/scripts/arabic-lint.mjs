// Mechanical Arabic text checks a proofreader runs before reading.
// Usage: node arabic-lint.mjs "<text>"   or   node arabic-lint.mjs -f file
// Finds what a machine can see; spelling, grammar and register stay with
// the reader. Output: one line per finding, "CODE index detail".
import fs from "node:fs";
import { pathToFileURL } from "node:url";

const AR = "؀-ۿݐ-ݿ";
const RULES = [
  ["PERSIAN-LETTER", /[کیھہ]/g,
    "extended-script letter where the Arabic one is expected"],
  ["SHAPED-FORM", /[ﭐ-﷿ﹰ-﻿]/g,
    "presentation-form glyph pasted as text; use the base letter"],
  ["LATIN-PUNCT", new RegExp(`[${AR}][ ]?[,;?]`, "g"),
    "Latin , ; ? after Arabic; use ، ؛ ؟"],
  ["SPACE-BEFORE-MARK", /[ ][،؛؟.!:]/g,
    "space before a closing mark"],
  ["TATWEEL", /ـ/g, "tatweel (kashida) inside text"],
  ["DOUBLE-SPACE", /[ ]{2,}/g, "two or more spaces"],
  ["BIDI-CONTROL", /[‎‏‪-‮⁦-⁩]/g,
    "invisible direction control; keep only where a mixed line needs it"],
];

export function lint(text) {
  const out = [];
  for (const [code, re, detail] of RULES) {
    for (const m of text.matchAll(re)) {
      out.push({ code, index: m.index, detail });
    }
  }
  const east = text.match(/[٠-٩]/g) || [];
  const ext = text.match(/[۰-۹]/g) || [];
  const west = text.match(/[0-9]/g) || [];
  if (ext.length) {
    out.push({ code: "EXT-DIGITS", index: text.search(/[۰-۹]/),
      detail: "extended-form digits; the UAE uses 0-9 or ٠-٩" });
  }
  if (east.length && west.length) {
    out.push({ code: "MIXED-DIGITS", index: text.search(/[0-9]/),
      detail: `${east.length} Arabic-Indic and ${west.length} Western digits`
        + " in one text; the sheet picks one" });
  }
  return out.sort((a, b) => a.index - b.index);
}

const main = process.argv[1] && pathToFileURL(process.argv[1]).href;
if (import.meta.url === main) {
  const a = process.argv.slice(2);
  const text = a[0] === "-f" ? fs.readFileSync(a[1], "utf8") : a.join(" ");
  const r = lint(text);
  for (const f of r) console.log(`${f.code} ${f.index} ${f.detail}`);
  console.log(r.length ? `FINDINGS ${r.length}` : "CLEAN");
  process.exit(r.length ? 1 : 0);
}
