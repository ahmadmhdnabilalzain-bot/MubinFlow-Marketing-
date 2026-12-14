// Proves unit L7 (analyst tooling depth, reporting for UAE readers).
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";

const OWN =
  /needs?\s+the\s+owner|ask the owner|until the owner|managing-director agent/i;

const PACK = "skills/marketing-analyst";
const LIB = join(PACK, "library", "l7");
const read = (p) => readFileSync(p, "utf8");
const flat = (s) => s.replace(/\s+/g, " ");

const TOPICS = ["python-recipes", "gtm-reference",
  "bigquery-cost-and-schema", "pipelines-and-scheduling",
  "duckdb-local-analysis", "mmm-run-guide", "clarity-setup",
  "looker-blends", "report-data-protection", "ecommerce-reporting-pack"];
const PLAYBOOKS = ["playbook-warehouse-build", "playbook-ecommerce-report"];
const EXAMPLES = ["example-warehouse-sidra-books",
  "example-ecommerce-mirsal-fresh"];

test("1 every topic has a file at the bar, with sources", () => {
  for (const n of TOPICS) {
    const p = join(LIB, `${n}.md`);
    assert.ok(existsSync(p), `${n} missing`);
    const t = flat(read(p));
    assert.ok(t.includes("## Choosing"), `${n} has no Choosing part`);
    assert.ok(/Decision rule:/.test(t), `${n} has no decision rule`);
    assert.ok(/\[S96\d\d\]/.test(t), `${n} cites no S96xx source`);
    assert.ok(/Traps?/.test(t), `${n} names no trap`);
  }
  const src = read(join(PACK, "sources.md"));
  const ids = [...src.matchAll(/^## S(96\d\d)$/gm)].map((m) => m[1]);
  assert.ok(ids.length >= 16, `only ${ids.length} S96xx sources`);
});

test("2 runs are stated; unrun tools say so", () => {
  for (const n of ["python-recipes", "bigquery-cost-and-schema",
    "pipelines-and-scheduling", "duckdb-local-analysis", "looker-blends"]) {
    assert.ok(flat(read(join(LIB, `${n}.md`)))
      .includes("Own run on 2026-12-14"), `${n} states no run`);
  }
  for (const n of ["gtm-reference", "mmm-run-guide", "clarity-setup",
    "report-data-protection", "ecommerce-reporting-pack"]) {
    assert.ok(/Not run here/.test(flat(read(join(LIB, `${n}.md`)))), n);
  }
  assert.ok(flat(read(join(LIB, "clarity-setup.md")))
    .match(OWN));
});

test("3 playbooks have a gate; examples are invented UAE firms", () => {
  for (const n of PLAYBOOKS) {
    const t = flat(read(join(LIB, `${n}.md`)));
    assert.ok(t.includes("Quality gate") && t.includes("Trigger:"));
    assert.ok(t.includes("Failure modes") && t.includes("## Choosing"));
  }
  for (const n of EXAMPLES) {
    const t = flat(read(join(LIB, `${n}.md`)));
    assert.ok(/invented/.test(t), `${n} not marked invented`);
    assert.ok(/Dubai|Sharjah|Abu Dhabi|AED/.test(t), `${n} not UAE`);
  }
});

test("4 the script runs and its test passes", () => {
  const s = join(PACK, "scripts", "export-checks");
  assert.ok(existsSync(`${s}.mjs`));
  const tt = read(`${s}.test.mjs`);
  assert.ok((tt.match(/^test\(/gm) || []).length >= 2);
  assert.ok(/edge/.test(tt), "test has no edge case");
  execFileSync("node", ["--test", `${s}.test.mjs`], { stdio: "pipe" });
});

test("5 at least 30 questions: a third expert, 8 selection", () => {
  const files = readdirSync("evals/marketing-analyst")
    .filter((f) => /^l7-questions/.test(f));
  assert.ok(files.length >= 1);
  let qs = 0, expert = 0, sel = 0;
  for (const f of files) {
    const t = read(join("evals/marketing-analyst", f));
    assert.ok(t.split("\n").length <= 300, `${f} over 300 lines`);
    const heads = t.match(/^### Q\d+.*$/gm) || [];
    qs += heads.length;
    expert += heads.filter((h) => h.includes("(expert)")).length;
    sel += heads.filter((h) => h.includes("(selection)")).length;
    assert.equal((t.match(/^Expected:/gm) || []).length, heads.length);
    assert.equal((t.match(/^File:/gm) || []).length, heads.length);
  }
  assert.ok(qs >= 30, `${qs} questions`);
  assert.ok(expert * 3 >= qs, `${expert} expert of ${qs}`);
  assert.ok(sel >= 8, `${sel} selection`);
});

test("6 index links every file; one router item at the end", () => {
  const index = read(join(LIB, "index.md"));
  const files = readdirSync(LIB).filter((f) => f !== "index.md");
  for (const f of files) assert.ok(index.includes(`(${f})`), `no ${f}`);
  for (const n of [...TOPICS, ...PLAYBOOKS, ...EXAMPLES]) {
    assert.ok(files.includes(`${n}.md`), `${n} not in library/l7`);
  }
  const skill = read(join(PACK, "SKILL.md")).split("\n");
  assert.ok(skill.length <= 250);
  const hits = skill.filter((l) => l.includes("library/l7/index.md"));
  assert.equal(hits.length, 1);
  const last = skill.filter((l) => /^- /.test(l)).pop();
  assert.equal(last, hits[0]);
});

test("8 craft map marks the filled topics held with a file", () => {
  const map = flat(read("docs/assessment/craft-map/marketing-analyst.md"));
  for (const w of ["Tag management (GTM): **held**",
    "Python and R for analysis: **held**",
    "Data warehouse and pipelines (ETL): **held**",
    "UAE data protection in analytics: **held**"]) {
    assert.ok(map.includes(w), `map lacks "${w}"`);
  }
  assert.ok(map.includes("library/l7/"));
});
