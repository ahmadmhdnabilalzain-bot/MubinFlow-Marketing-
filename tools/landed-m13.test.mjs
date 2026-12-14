// Proves unit M13 (web-developer, sixth wave) landed and stays.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { execFileSync } from "node:child_process";

const OWN =
  /needs?\s+the\s+owner|ask the owner|until the owner|managing-director agent/i;

const PACK = "skills/web-developer";
const LIB = join(PACK, "library/m13");
const read = (p) => readFileSync(p, "utf8");
const TOPICS = [
  "ar-and-model-viewer", "web-audio", "fluid-type-and-fonts",
  "js-modules-and-client-data", "physics-on-the-web", "technique-choice",
];

test("1 every topic file has the bar's parts and a source", () => {
  for (const t of TOPICS) {
    const f = join(LIB, `${t}.md`);
    assert.ok(existsSync(f), `${f} missing`);
    const s = read(f);
    for (const part of ["Verified: 2026-12-14", "## Choosing",
      "## Quality gate"]) {
      assert.ok(s.includes(part), `${t} lacks "${part}"`);
    }
    if (t !== "technique-choice") {
      assert.ok(/\[S112\d\d\]/.test(s), `${t} cites no S112xx`);
    }
    assert.ok(s.split("\n").length <= 300, `${t} over 300 lines`);
  }
});

test("1 sources S11200 to S11212 are dated and cited", () => {
  const src = read(join(PACK, "sources.md"));
  const all = TOPICS.map((t) => read(join(LIB, `${t}.md`))).join("\n");
  for (let n = 11200; n <= 11212; n++) {
    const id = `S${n}`;
    const m = src.split(`## ${id}\n`)[1];
    assert.ok(m, `${id} missing`);
    assert.ok(/retrieved: 2026-12-14/.test(m.split("\n## ")[0]), id);
    assert.ok(all.includes(`[${id}]`), `${id} is never cited`);
  }
});

test("2 what ran is stated and paid tools are not assumed", () => {
  const ran = TOPICS.filter((t) => /Ran here/.test(
    read(join(LIB, `${t}.md`))));
  assert.ok(ran.length >= 5, `only ${ran.length} say Ran here`);
  assert.ok(OWN.test(read(join(LIB,
    "ar-and-model-viewer.md"))));
});

test("3 playbook, gate and two fictional examples", () => {
  const pb = read(join(LIB, "playbook-interactive-feature-to-handoff.md"));
  for (const p of ["**Trigger**", "## Steps", "## Quality gate",
    "Engineering note"]) assert.ok(pb.includes(p), `playbook lacks ${p}`);
  for (const ex of ["example-showroom-ar", "example-gallery-sound"]) {
    assert.ok(/fictional|invented/i.test(read(join(LIB, `${ex}.md`))), ex);
  }
});

test("4 the fluid type script and its test pass", () => {
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const out = execFileSync("node", ["--test",
    join(PACK, "scripts/fluid-type.test.mjs")], { encoding: "utf8", env });
  assert.ok(/# fail 0/.test(out), out.slice(-300));
});

test("5 questions: 30 or more, a third expert, six selection", () => {
  const dir = "evals/web-developer";
  const files = readdirSync(dir).filter((f) => /^m13-questions/.test(f));
  let n = 0, expert = 0, selection = 0;
  for (const f of files) {
    const s = read(join(dir, f));
    assert.ok(s.split("\n").length <= 300, `${f} over 300 lines`);
    n += (s.match(/^### Q\d+/gm) || []).length;
    expert += (s.match(/^Level: expert/gm) || []).length;
    selection += (s.match(/\(selection\)/g) || []).length;
  }
  assert.ok(n >= 30, `${n} questions`);
  assert.ok(expert * 3 >= n, `${expert} expert of ${n}`);
  assert.ok(selection >= 6, `${selection} selection`);
});

test("6 index links every file; the Router has its one item", () => {
  const idx = read(join(LIB, "index.md"));
  for (const t of [...TOPICS, "playbook-interactive-feature-to-handoff",
    "example-showroom-ar", "example-gallery-sound"]) {
    assert.ok(idx.includes(`(${t}.md)`), `index misses ${t}`);
  }
  const skill = read(join(PACK, "SKILL.md"));
  assert.ok(skill.includes("(library/m13/index.md)"), "no Router item");
  assert.ok(skill.trimEnd().split("\n").length <= 250);
});

test("8 the craft map marks the filled topics held", () => {
  const map = read("docs/assessment/craft-map/web-developer.md");
  for (const f of ["ar-and-model-viewer", "web-audio",
    "fluid-type-and-fonts", "js-modules-and-client-data",
    "physics-on-the-web", "technique-choice"]) {
    assert.ok(map.includes(f), `map lacks ${f}`);
  }
});
