// Proves unit M17 (rescue, scorecard, tool stack) landed.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";

const OWN =
  /needs?\s+the\s+owner|ask the owner|until the owner|managing-director agent/i;

const PACK = "skills/ppc-specialist";
const LIB = join(PACK, "library", "m17");
const read = (p) => readFileSync(p, "utf8");
const flat = (s) => s.replace(/\s+/g, " ");
const METHODS = ["rescue-an-account", "agency-scorecard",
  "paid-tool-stack", "options-rejected-record"];
const EXAMPLES = ["example-sama-rescue", "example-noor-scorecard"];

test("1 every topic has a file with Choosing, a trap and sources", () => {
  for (const n of METHODS) {
    const p = join(LIB, `${n}.md`);
    assert.ok(existsSync(p), `${n} missing`);
    const t = flat(read(p));
    assert.ok(t.includes("## Choosing"), `${n} has no Choosing`);
    assert.ok(/Failure modes|Traps/.test(t), `${n} names no trap`);
  }
  const src = read(join(PACK, "sources.md"));
  const from = src.indexOf("## S11600");
  assert.ok(from > 0);
  const mine = src.slice(from);
  const ids = [...mine.matchAll(/^## S(116\d\d)$/gm)].map((m) => m[1]);
  assert.ok(ids.length >= 6, `${ids.length} sources`);
  assert.ok(!/retrieved: (?!2026-12-14)/.test(mine));
});

test("2 paid tools are marked and the run is stated", () => {
  const t = flat(read(join(LIB, "paid-tool-stack.md")));
  assert.ok(t.match(OWN));
  assert.ok(t.includes("Nothing here was run"));
  const r = flat(read(join(LIB, "rescue-an-account.md")));
  assert.ok(r.includes("Quality gate") && r.includes("Hand-in"));
});

test("3 examples are invented UAE firms", () => {
  for (const n of EXAMPLES) {
    const t = flat(read(join(LIB, `${n}.md`)));
    assert.ok(/invented/.test(t), `${n} not invented`);
    assert.ok(/Dubai|Abu Dhabi|Sharjah/.test(t) && /AED/.test(t));
  }
});

test("4 the script runs and its test passes", () => {
  const s = join(PACK, "scripts", "triage-account");
  assert.ok(existsSync(`${s}.mjs`));
  const tt = read(`${s}.test.mjs`);
  assert.ok((tt.match(/^test\(/gm) || []).length >= 2);
  assert.ok(/edge/.test(tt));
  execFileSync("node", ["--test", `${s}.test.mjs`], { stdio: "pipe" });
});

test("5 at least 30 questions: a third expert, 6 selection", () => {
  const t = read(join("evals", "ppc-specialist", "m17-questions.md"));
  assert.ok(t.split("\n").length <= 300);
  const heads = t.match(/^### Q\d+.*$/gm) || [];
  const n = (k) => heads.filter((h) => h.includes(k)).length;
  assert.ok(heads.length >= 30);
  assert.ok(n("(expert)") * 3 >= heads.length);
  assert.ok(n("(selection)") >= 6);
  assert.equal((t.match(/^Expected:/gm) || []).length, heads.length);
  assert.equal((t.match(/^File:/gm) || []).length, heads.length);
});

test("6 index links every file; my router item exists; 250 cap", () => {
  const index = read(join(LIB, "index.md"));
  for (const f of readdirSync(LIB).filter((f) => f !== "index.md")) {
    assert.ok(index.includes(`(${f})`), `index lacks ${f}`);
  }
  assert.ok(index.includes("triage-account.mjs"));
  const skill = read(join(PACK, "SKILL.md"));
  assert.ok(skill.trimEnd().split("\n").length <= 250);
  assert.equal(skill.split("library/m17/index.md").length - 1, 1);
});

test("7 craft map marks the three topics held", () => {
  const map = flat(read("docs/assessment/craft-map/ppc-specialist-2.md"));
  for (const w of ["Rescue of failing accounts: **held**",
    "Agency scorecards and benchmarks: **held**",
    "Recording why other options were rejected: **held**"]) {
    assert.ok(map.includes(w), `map lacks "${w}"`);
  }
  assert.ok(map.includes("library/m17/"));
});
