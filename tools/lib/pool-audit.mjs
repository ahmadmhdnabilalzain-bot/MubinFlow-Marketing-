// An audit aid for the lead (LEDGER 4tv): candidates, never verdicts.
// It reads the sources of the pool (not the studies) and lists
//  - duplicates: the same rule line in two files;
//  - stale: a line restated in other words (same opening, near wording);
//  - conflicts: the same line with different numbers, or a "never" in
//    one file against an "always"/"allowed" in another on the same
//    words. Each candidate names file and line; the lead decides.
import fs from "node:fs";
import path from "node:path";
import { REPO, loadPool, flatten } from "./knowledge-pool.mjs";

const NEG = /\b(never|must not|do not|don't|banned|forbidden|no)\b/;
const POS = /\b(always|must|required|allowed|use|may)\b/;
const STOP = new Set(("the a an and or of to in on for with is are be it "
  + "that this as at by from not no never always must do use may any "
  + "every each one two when than then also only your you we our").split(" "));

export const norm = (s) => s.toLowerCase().replace(/[`*_#>|\-]+/g, " ")
  .replace(/[,;:!?()"]+|\.(?=\s|$)/g, " ")
  .replace(/^\s*\d+[.)]\s+/, "").replace(/\s+/g, " ").trim();

function linesOf(root, rel) {
  const out = [];
  fs.readFileSync(path.join(root, rel), "utf8").split("\n")
    .forEach((raw, i) => {
      const n = norm(raw);
      if (n.split(" ").length >= 8 && !raw.startsWith("<!--")) {
        out.push({ file: rel, line: i + 1, text: raw.trim(), n });
      }
    });
  return out;
}

const words = (n) => new Set(n.split(" ").filter((w) => w.length > 2
  && !STOP.has(w)));
const nums = (n) => (n.match(/\d+(?:\.\d+)?/g) ?? []).join(",");
const jacc = (a, b) => {
  let k = 0;
  for (const w of a) if (b.has(w)) k++;
  return k / (a.size + b.size - k || 1);
};
const cand = (kind, a, b, why) => ({ kind, why,
  at: [`${a.file}:${a.line}`, `${b.file}:${b.line}`],
  text: [a.text.slice(0, 160), b.text.slice(0, 160)] });

function group(lines, key) {
  const g = new Map();
  for (const l of lines) {
    const k = key(l);
    if (!g.has(k)) g.set(k, []);
    g.get(k).push(l);
  }
  return [...g.values()].filter((v) => new Set(v.map((x) => x.file))
    .size > 1);
}

function duplicates(lines) {
  return group(lines, (l) => l.n).flatMap((g) => g.slice(1)
    .filter((x) => x.file !== g[0].file)
    .map((x) => cand("duplicate", g[0], x, "the same line in two files")));
}

function near(lines) {
  const out = [];
  const key = (l) => l.n.split(" ").slice(0, 6).join(" ");
  for (const g of group(lines, key)) {
    for (let i = 0; i < g.length && i < 12; i++) {
      for (let j = i + 1; j < g.length && j < 12; j++) {
        const [a, b] = [g[i], g[j]];
        if (a.file === b.file || a.n === b.n) continue;
        const sim = jacc(words(a.n), words(b.n));
        if (sim < 0.5) continue;
        out.push(nums(a.n) !== nums(b.n)
          ? cand("conflict", a, b, `same line, numbers ${nums(a.n)} v `
            + `${nums(b.n)}`)
          : cand("stale", a, b, "same opening, different wording"));
      }
    }
  }
  return out;
}

function againsts(rules, lines) {
  const idx = new Map();
  for (const l of lines) {
    for (const w of words(l.n)) {
      if (!idx.has(w)) idx.set(w, []);
      idx.get(w).push(l);
    }
  }
  const out = [];
  for (const a of rules.filter((l) => NEG.test(l.n))) {
    const aw = words(a.n), seen = new Set();
    for (const w of [...aw].sort((x, y) => (idx.get(x)?.length ?? 0)
      - (idx.get(y)?.length ?? 0)).slice(0, 2)) {
      for (const b of (idx.get(w) ?? []).slice(0, 150)) {
        if (b.file === a.file || seen.has(b) || NEG.test(b.n)
          || !POS.test(b.n)) continue;
        seen.add(b);
        if (jacc(aw, words(b.n)) >= 0.4) out.push(cand("conflict", a, b,
          "a 'never' against an 'always' or allowance"));
      }
    }
  }
  return out;
}

/** The candidates, capped per kind by `limit`. */
export function audit(opts = {}) {
  const root = opts.root ?? REPO, limit = opts.limit ?? 40;
  const files = flatten(loadPool(root).tree).filter((f) =>
    f.segment !== "studies");
  const all = files.flatMap((f) => linesOf(root, f.path));
  const rules = all.filter((l) => files.find((f) => f.path === l.file)
    ?.segment === "rules");
  const found = [...duplicates(all), ...near(all), ...againsts(rules, all)];
  const by = {};
  for (const c of found) (by[c.kind] ??= []).push(c);
  for (const k of Object.keys(by)) by[k] = by[k].slice(0, limit);
  return { lines: all.length, ...by };
}

export function format(r) {
  const out = [`audit: ${r.lines} lines read; candidates for the lead`];
  for (const k of ["conflict", "duplicate", "stale"]) {
    out.push("", `== ${k} (${(r[k] ?? []).length} shown) ==`);
    for (const c of r[k] ?? []) {
      out.push(`${c.at[0]}  |  ${c.at[1]}  (${c.why})`,
        `  A: ${c.text[0]}`, `  B: ${c.text[1]}`);
    }
  }
  return out.join("\n");
}
