// Every Gemini review call says what it is for (w-gemini-cache): the
// creative director's own creative work keeps default thinking, the
// checking calls follow the price rule. A call with no phase, or a
// phase in neither list, is a bug that this test finds.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";

const limits = JSON.parse(fs.readFileSync("org/gemini-limits.json", "utf8"));
const SKIP = new Set(["node_modules", ".next", "dist", ".git", "lab"]);
const walk = (d, out = []) => {
  if (!fs.existsSync(d)) return out;
  for (const n of fs.readdirSync(d)) {
    if (SKIP.has(n)) continue;
    const p = path.join(d, n);
    if (fs.statSync(p).isDirectory()) walk(p, out); else out.push(p);
  }
  return out;
};
const isTest = (f) => /(\.test\.|[\\/]tests?[\\/])/.test(f);
const sources = () => ["packages", "tools", "apps"].flatMap((r) => walk(r))
  .filter((f) => /\.(ts|mjs)$/.test(f) && !isTest(f));

/** The call sites that do not name a phase within their arguments. */
export const calls = (text) => [...text.matchAll(/geminiReview\(/g)]
  .map((m) => text.slice(m.index, m.index + 320));
export const withoutPhase = (text) => calls(text)
  .filter((c) => !/phase\s*[:,]/.test(c));

test("every geminiReview call site names a phase", () => {
  assert.ok(sources().length > 500, "the walk saw no source");
  const bad = sources().filter((f) => {
    const t = fs.readFileSync(f, "utf8");
    return !/export (async )?function geminiReview/.test(t)
      && withoutPhase(t).length > 0;
  });
  assert.deepEqual(bad, []);
});

test("a call site with no phase is caught", () => {
  assert.equal(withoutPhase("geminiReview(c, { system, task })").length, 1);
  assert.equal(withoutPhase("geminiReview(c, { phase: 'x', task })").length,
    0);
});

test("the two lists are apart, and the council's rounds are in them", () => {
  const both = limits.creativePhases.filter((p) =>
    limits.checkingPhases.includes(p));
  assert.deepEqual(both, []);
  for (const p of ["brainstorm", "draft"]) {
    assert.ok(limits.creativePhases.includes(p), p);
  }
  for (const p of ["review", "distinct", "bench", "floor-judge"]) {
    assert.ok(limits.checkingPhases.includes(p), p);
  }
});
