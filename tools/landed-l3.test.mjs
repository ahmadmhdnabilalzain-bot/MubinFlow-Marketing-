// Proves unit L3 (B2B, retail, PR and loyalty) landed.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { runScriptTests } from './lib/script-test.mjs';
import { nonEmpty } from './lib/non-empty.mjs';

const OWN =
  /needs?\s+the\s+owner|ask the owner|until the owner|managing-director agent/i;

const PACK = "skills/marketing-strategist";
const LIB = join(PACK, "library", "l3");
const read = (p) => readFileSync(p, "utf8");
const flat = (s) => s.replace(/\s+/g, " ");

const FRAMEWORKS = ["abm", "trade-marketing", "pr-and-comms",
  "loyalty-design", "multi-location", "behaviour-change-campaigns",
  "regulated-sector-routine", "operating-model"];
const PLAYBOOKS = ["abm-programme", "pr-plan", "store-plan",
  "public-awareness-campaign"];
const EXAMPLES = ["loyalty-reset-hayat-bakeries", "abm-najd-fleet-leasing",
  "awareness-bahr-logistics"];

test("1 every topic has a file with choosing, rule, trap, source", () => {
  for (const n of FRAMEWORKS) {
    const p = join(LIB, `${n}.md`);
    assert.ok(existsSync(p), `${n} missing`);
    const t = flat(read(p));
    assert.ok(t.includes("## Choosing"), `${n} has no Choosing part`);
    assert.ok(/Decision rule:/.test(t), `${n} has no decision rule`);
    assert.ok(/Trap|Failure modes/.test(t), `${n} names no trap`);
  }
  const src = read(join(PACK, "sources.md"));
  const ids = [...src.matchAll(/^## S(92\d\d)$/gm)].map((m) => m[1]);
  assert.ok(ids.length >= 10, `only ${ids.length} S92xx sources`);
  const block = src.slice(src.indexOf("## S9200"));
  assert.ok(!/retrieved: (?!2026-12-14)/.test(block));
  const cited = new Set();
  for (const n of FRAMEWORKS) {
    for (const m of read(join(LIB, `${n}.md`)).matchAll(/\[S(92\d\d)\]/g)) {
      cited.add(m[1]);
      assert.ok(ids.includes(m[1]), `${n} cites unknown S${m[1]}`);
    }
  }
  assert.ok(cited.size >= 8, `only ${cited.size} sources cited`);
});

test("2 runs are stated and paid tools marked", () => {
  const l = flat(read(join(LIB, "loyalty-design.md")));
  assert.ok(l.includes("Own run on 2026-12-14"));
  assert.ok(flat(read(join(LIB, "abm.md"))).match(OWN));
  assert.ok(l.match(OWN));
  for (const n of FRAMEWORKS) {
    assert.ok(/Not run here/.test(flat(read(join(LIB, `${n}.md`)))
      + flat(read(join(LIB, "index.md")))), `${n}`);
  }
});

test("3 playbooks have a gate; examples are invented UAE firms", () => {
  for (const n of PLAYBOOKS) {
    const t = flat(read(join(LIB, `${n}.md`)));
    assert.ok(t.includes("Quality gate"), `${n} has no quality gate`);
    assert.ok(t.includes("Trigger:") && t.includes("Failure modes"));
    assert.ok(t.includes("## Choosing"), `${n} has no Choosing`);
  }
  for (const n of EXAMPLES) {
    const t = flat(read(join(LIB, `${n}.md`)));
    assert.ok(/nvented/.test(t), `${n} not marked invented`);
    assert.ok(/Dubai|Sharjah|Abu Dhabi|AED/.test(t), `${n} not UAE`);
  }
});

test("4 the script runs and its tests pass", () => {
  const s = "loyalty-liability";
  assert.ok(existsSync(join(PACK, "scripts", `${s}.mjs`)));
  const tt = read(join(PACK, "scripts", `${s}.test.mjs`));
  assert.ok((tt.match(/^test\(/gm) || []).length >= 2);
  assert.ok(/edge/.test(tt), "no edge case");
  runScriptTests(join(PACK, "scripts", `${s}.test.mjs`));
  const out = execFileSync("node", [join(PACK, "scripts", `${s}.mjs`),
    "liability", "2000000", "0.01", "0.7"]).toString().trim();
  assert.equal(out, "14000");
});

test("5 at least 30 questions: a third expert, 8 selection", () => {
  const files = readdirSync("evals/marketing-strategist")
    .filter((f) => /^l3-questions/.test(f));
  assert.ok(files.length >= 1);
  let qs = 0, expert = 0, sel = 0;
  for (const f of files) {
    const t = read(join("evals/marketing-strategist", f));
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

test("6 index links every file; one router item", () => {
  const index = read(join(LIB, "index.md"));
  const files = readdirSync(LIB).filter((f) => f !== "index.md");
  for (const f of files) assert.ok(index.includes(`(${f})`), `no ${f}`);
  for (const n of [...FRAMEWORKS, ...PLAYBOOKS, ...EXAMPLES]) {
    assert.ok(files.includes(`${n}.md`), `${n} not in library/l3`);
  }
  const skill = read(join(PACK, "SKILL.md")).trimEnd().split("\n");
  assert.ok(skill.length <= 250);
  const hits = skill.filter((l) => l.includes("library/l3/index.md"));
  assert.equal(hits.length, 1);
});

test("7 UAE only: no other country's regulator or market named", () => {
  const bad = /\b(GDPR|FCA|Ofcom|FTC|Saudi|Qatar|Kuwait|Egypt)\b/;
  for (const f of nonEmpty(readdirSync(LIB))) {
    assert.ok(!bad.test(read(join(LIB, f))), `${f} names a foreign body`);
  }
});

test("8 craft map marks the filled topics held with a file", () => {
  const map = flat(read("docs/assessment/craft-map/marketing-strategist.md"));
  for (const w of ["Account-based marketing and sales alignment: held",
    "Loyalty, membership and referral design: held",
    "Retail, trade and shopper marketing: held",
    "Public relations and corporate communications: held",
    "Multi-location, franchise and local-market planning: held",
    "Marketing operating model: team, agency roster, martech stack: held",
    "Public-sector and government campaign strategy: held",
    "Regulated-sector strategy (health, finance, education): held"]) {
    assert.ok(map.includes(w), `map lacks "${w}"`);
  }
  assert.ok(map.includes("library/l3/"));
});
