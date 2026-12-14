// Proves unit L6 (local and technical SEO recipes) landed.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";

const OWN =
  /needs?\s+the\s+owner|ask the owner|until the owner|managing-director agent/i;

const PACK = "skills/seo-specialist";
const LIB = join(PACK, "library", "l6");
const read = (p) => readFileSync(p, "utf8");
const flat = (s) => s.replace(/\s+/g, " ");

const TOPICS = [
  "local-pack-weighting", "uae-citation-directories", "reviews-for-seo",
  "service-area-pages", "category-page-craft", "vendor-scorecard",
  "rank-tracking-design", "brand-mentions", "discover-and-news",
  "pagination-and-urls", "arabic-url-design", "image-font-script-recipes",
  "mobile-first-parity", "edge-seo", "open-graph-and-sharing",
  "screaming-frog-reference", "devtools-rich-results-workflow",
];
const PLAYBOOKS = ["local-pack-and-citations", "technical-recipes-brief"];
const EXAMPLES = ["local-example-bait-al-khair",
  "technical-example-souq-basma"];

test("1 every topic has a file at the bar, with sources", () => {
  for (const n of TOPICS) {
    const p = join(LIB, `${n}.md`);
    assert.ok(existsSync(p), `${n} missing`);
    const t = flat(read(p));
    assert.ok(t.includes("## Choosing"), `${n} has no Choosing part`);
    assert.ok(/Decision rule:/.test(t), `${n} has no decision rule`);
    assert.ok(/\[S95\d\d\]/.test(t), `${n} cites no S95xx source`);
    assert.ok(/Trap:/.test(t) || n === "vendor-scorecard", `${n} no trap`);
    assert.ok(t.includes("Verified: 2026-12-14"));
  }
  const src = read(join(PACK, "sources.md"));
  const ids = [...src.matchAll(/^## S(95\d\d)$/gm)].map((m) => m[1]);
  assert.ok(ids.length >= 15, `only ${ids.length} S95xx sources`);
  const first = src.slice(src.indexOf("## S9500"));
  assert.ok(!/retrieved: (?!2026-12-14)/.test(first));
  const cited = TOPICS.map((n) => read(join(LIB, `${n}.md`))).join("\n");
  for (const id of ids) {
    assert.ok(cited.includes(`[S${id}]`), `S${id} never cited`);
  }
});

test("2 runs are stated and paid tools marked", () => {
  assert.ok(flat(read(join(LIB, "edge-seo.md")))
    .includes("Own run on 2026-12-14"));
  assert.ok(flat(read(join(LIB, "pagination-and-urls.md")))
    .includes("Own run on 2026-12-14"));
  const sf = flat(read(join(LIB, "screaming-frog-reference.md")));
  assert.ok(sf.includes("Not run here") && sf.match(OWN));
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
    assert.ok(t.includes("Why not"));
  }
});

test("4 script runs and its tests pass", () => {
  const s = "check-url-design";
  assert.ok(existsSync(join(PACK, "scripts", `${s}.mjs`)));
  const tt = read(join(PACK, "scripts", `${s}.test.mjs`));
  assert.ok((tt.match(/^test\(/gm) || []).length >= 2);
  assert.ok(/edge/.test(tt));
  execFileSync("node", ["--test", join(PACK, "scripts", `${s}.test.mjs`)],
    { stdio: "pipe" });
});

test("5 at least 30 questions: a third expert, 6 selection", () => {
  const files = readdirSync("evals/seo-specialist")
    .filter((f) => /^l6-questions/.test(f));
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
  assert.ok(sel >= 8, `${sel} selection questions`);
});

test("6 index links every file; router has the line", () => {
  const index = read(join(LIB, "index.md"));
  for (const n of [...TOPICS, ...PLAYBOOKS, ...EXAMPLES]) {
    assert.ok(index.includes(`(${n}.md)`), `index misses ${n}`);
  }
  const skill = read(join(PACK, "SKILL.md"));
  assert.ok(skill.includes("(library/l6/index.md)"));
  assert.ok(skill.split("\n").length <= 250);
});

test("7 craft map marks the topics held", () => {
  const map = read("docs/assessment/craft-map/seo-specialist-2.md");
  for (const n of ["local-pack-weighting", "uae-citation-directories",
    "reviews-for-seo", "service-area-pages", "rank-tracking-design",
    "vendor-scorecard", "screaming-frog-reference",
    "devtools-rich-results-workflow"]) {
    assert.ok(map.includes(`library/l6/${n}.md`), `map misses ${n}`);
  }
});
