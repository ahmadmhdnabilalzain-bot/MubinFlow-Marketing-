// Proves unit M3 (seo-specialist research depth) landed.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";

const OWN =
  /needs?\s+the\s+owner|ask the owner|until the owner|managing-director agent/i;

const PACK = "skills/seo-specialist";
const LIB = join(PACK, "library", "s3");
const read = (p) => readFileSync(p, "utf8");
const flat = (s) => s.replace(/\s+/g, " ");

const TOPICS = [
  "demand-forecasting", "google-trends-craft", "question-mining",
  "scaled-content-policy", "python-for-seo", "bigquery-for-seo",
  "log-analyser-tools",
];
const PLAYBOOKS = ["research-depth-brief"];
const EXAMPLES = ["research-example-hamsa-cooling"];

function mySources() {
  const src = read(join(PACK, "sources.md"));
  const at = src.indexOf("## S10200");
  assert.ok(at >= 0, "S10200 missing");
  const rest = src.slice(at);
  const next = rest.search(/^## S(?!102\d\d$)/m);
  const block = next > 0 ? rest.slice(0, next) : rest;
  return [...block.matchAll(/^## S(102\d\d)$/gm)].map((m) => m[1]);
}

test("1 every topic has a file at the bar, with sources", () => {
  for (const n of TOPICS) {
    const p = join(LIB, `${n}.md`);
    assert.ok(existsSync(p), `${n} missing`);
    const t = flat(read(p));
    assert.ok(t.includes("## Choosing"), `${n} has no Choosing part`);
    assert.ok(/Decision rule:/.test(t), `${n} has no decision rule`);
    assert.ok(/\[S102\d\d\]/.test(t), `${n} cites no S102xx source`);
    assert.ok(/Trap:/.test(t), `${n} no trap`);
    assert.ok(t.includes("Verified: 2026-12-14"));
  }
  const ids = mySources();
  assert.ok(ids.length >= 10, `only ${ids.length} S102xx sources`);
  const src = read(join(PACK, "sources.md"));
  const mine = src.slice(src.indexOf("## S10200"));
  assert.ok(!/retrieved: (?!2026-12-14)/.test(mine));
  const cited = [...TOPICS, ...PLAYBOOKS]
    .map((n) => read(join(LIB, `${n}.md`))).join("\n");
  for (const id of ids) {
    assert.ok(cited.includes(`[S${id}]`), `S${id} never cited`);
  }
});

test("2 runs are stated and paid tools marked", () => {
  for (const n of ["demand-forecasting", "question-mining",
    "python-for-seo", "bigquery-for-seo", "log-analyser-tools"]) {
    assert.ok(flat(read(join(LIB, `${n}.md`)))
      .includes("Own run on 2026-12-14") || /### Own run on 2026-12-14/
      .test(read(join(LIB, `${n}.md`))), `${n} states no run`);
  }
  const bq = flat(read(join(LIB, "bigquery-for-seo.md")));
  assert.ok(bq.match(OWN) && bq.includes("was not run"));
  assert.ok(flat(read(join(LIB, "log-analyser-tools.md")))
    .match(OWN));
});

test("3 playbook has a gate; example is an invented UAE firm", () => {
  for (const n of PLAYBOOKS) {
    const t = flat(read(join(LIB, `${n}.md`)));
    assert.ok(t.includes("Quality gate") && t.includes("Trigger"));
    assert.ok(t.includes("Failure modes") && t.includes("## Choosing"));
  }
  for (const n of EXAMPLES) {
    const t = flat(read(join(LIB, `${n}.md`)));
    assert.ok(/invented/i.test(t), `${n} not marked invented`);
    assert.ok(/Dubai|Sharjah|Abu Dhabi/.test(t), `${n} not UAE`);
    assert.ok(t.includes("Why not"));
  }
});

test("4 script runs and its tests pass", () => {
  const s = "check-demand-series";
  assert.ok(existsSync(join(PACK, "scripts", `${s}.mjs`)));
  const tt = read(join(PACK, "scripts", `${s}.test.mjs`));
  assert.ok((tt.match(/^test\(/gm) || []).length >= 2);
  assert.ok(/edge/.test(tt));
  execFileSync("node", ["--test", join(PACK, "scripts", `${s}.test.mjs`)],
    { stdio: "pipe" });
});

test("5 at least 30 questions: a third expert, 6 selection", () => {
  const files = readdirSync("evals/seo-specialist")
    .filter((f) => /^m3-questions/.test(f));
  assert.ok(files.length >= 1);
  let qs = 0, expert = 0, sel = 0;
  for (const f of files) {
    const t = read(join("evals/seo-specialist", f));
    assert.ok(t.split("\n").length <= 300, `${f} over 300 lines`);
    const heads = t.match(/^### Q\d+.*$/gm) || [];
    qs += heads.length;
    expert += heads.filter((h) => h.includes("(expert)")).length;
    sel += heads.filter((h) => h.includes("(selection)")).length;
    assert.equal((t.match(/^Expected:/gm) || []).length, heads.length);
  }
  assert.ok(qs >= 30, `${qs} questions`);
  assert.ok(expert * 3 >= qs, `${expert} expert of ${qs}`);
  assert.ok(sel >= 6, `${sel} selection questions`);
});

test("6 index links every file; router has the line", () => {
  const index = read(join(LIB, "index.md"));
  for (const n of [...TOPICS, ...PLAYBOOKS, ...EXAMPLES]) {
    assert.ok(index.includes(`(${n}.md)`), `index misses ${n}`);
  }
  const skill = read(join(PACK, "SKILL.md"));
  assert.ok(skill.includes("(library/s3/index.md)"));
  assert.ok(skill.trimEnd().split("\n").length <= 250);
});

test("7 craft maps mark the topics held", () => {
  const map = read("docs/assessment/craft-map/seo-specialist.md")
    + read("docs/assessment/craft-map/seo-specialist-2.md");
  for (const n of ["demand-forecasting", "question-mining",
    "scaled-content-policy", "python-for-seo", "google-trends-craft",
    "log-analyser-tools"]) {
    assert.ok(map.includes(`library/s3/${n}.md`), `map misses ${n}`);
  }
});
