#!/usr/bin/env node
// Chance-corrected agreement between two coders.
// usage: node agreement-kappa.mjs <file>
// The file has two columns of codes, one item a line, split by comma,
// tab or spaces. Lines starting with # are skipped. No header row.
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const LINE = 0.6;

export function kappa(a, b) {
  if (a.length !== b.length || !a.length) {
    throw new Error("both coders must cover the same items");
  }
  const n = a.length;
  const raw = a.filter((x, i) => x === b[i]).length / n;
  const codes = [...new Set([...a, ...b])];
  const share = (xs, c) => xs.filter((x) => x === c).length / n;
  const chance = codes.reduce((s, c) => s + share(a, c) * share(b, c), 0);
  const k = chance === 1 ? null : (raw - chance) / (1 - chance);
  let verdict = "kappa undefined";
  if (k !== null) verdict = k >= LINE ? "reliable" : "not reliable";
  return { n, raw, chance, kappa: k, verdict };
}

export function readCodes(text) {
  const a = [], b = [];
  for (const line of text.split("\n")) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const [x, y] = t.split(/[,\t ]+/);
    if (y === undefined) throw new Error(`need two codes on: ${t}`);
    a.push(x); b.push(y);
  }
  return [a, b];
}

function show(r, a, b) {
  const f = (x) => (x === null ? "undefined" : x.toFixed(3));
  const lines = [`n ${r.n}`, `raw agreement ${f(r.raw)}`,
    `chance agreement ${f(r.chance)}`, `kappa ${f(r.kappa)}`,
    `verdict: ${r.verdict}` + (r.verdict === "not reliable"
      ? " (below 0.6: fix the codes before ranking causes)" : "")];
  const miss = a.map((x, i) => (x === b[i] ? 0 : i + 1)).filter(Boolean);
  lines.push(`disagreeing items: ${miss.join(", ") || "none"}`);
  return lines.join("\n");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [a, b] = readCodes(fs.readFileSync(process.argv[2], "utf8"));
  console.log(show(kappa(a, b), a, b));
}
