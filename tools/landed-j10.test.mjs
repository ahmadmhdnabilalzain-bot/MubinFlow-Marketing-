// Proves unit J10 (web quality depth, graphic environmental work) landed.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { execFileSync } from "node:child_process";

const read = (p) => readFileSync(p, "utf8");
const PACKS = {
  web: {
    pack: "skills/web-developer", src: /\[S86[0-2]\d\]/,
    ids: /^## (S86[0-2]\d)$/gm, script: "scripts/csp-check.test.mjs",
    topics: ["csp-and-hardening", "edge-caching", "screen-reader-tests",
      "secrets-and-config", "award-jury-model"],
    playbook: "web-quality-to-handoff",
    examples: ["souq-launch-hardening", "nakheel-gallery-entry"],
    map: "docs/assessment/craft-map/web-developer.md",
    evals: "evals/web-developer/j10-questions.md",
    note: "Engineering note",
  },
  gd: {
    pack: "skills/graphic-designer", src: /\[S86[34]\d\]/,
    ids: /^## (S86[34]\d)$/gm, script: null, // sign checks left with signage
    topics: ["printer-and-proofs",
      "wide-gamut", "lettering-method", "seasonal-visual-codes",
      "design-ethics"],
    playbook: null,
    sources: ["S8630", "S8631", "S8632", "S8633", "S8634", "S8635",
      "S8636", "S8637", "S8638", "S8639", "S8643", "S8644", "S8645",
      "S8646", "S8647", "S8648", "S8649"],
    examples: ["marsa-card-proof-and-lettering"],
    map: "docs/assessment/craft-map/graphic-designer.md",
    evals: "evals/graphic-designer/j10-questions.md",
    note: "Design note",
  },
};

for (const [k, u] of Object.entries(PACKS)) {
  const LIB = join(u.pack, "library/j10");
  const lib = (n) => read(join(LIB, `${n}.md`));

  test(`${k} 1 topic files have the bar's parts and cite sources`, () => {
    for (const t of u.topics) {
      assert.ok(existsSync(join(LIB, `${t}.md`)), `${t} missing`);
      const s = lib(t);
      for (const part of ["Verified: 2026-12-14", "## Choosing",
        "## Quality gate", "Misfit", "Rule:"]) {
        assert.ok(s.includes(part), `${t} lacks "${part}"`);
      }
      assert.ok(u.src.test(s), `${t} cites no source of this unit`);
      assert.ok(s.split("\n").length <= 300, `${t} over 300 lines`);
    }
  });

  test(`${k} 1 sources exist, were read today, and are cited`, () => {
    const src = read(join(u.pack, "sources.md"));
    const all = [...u.topics, u.playbook, ...u.examples]
      .filter(Boolean).map(lib).join("\n");
    const ids = [...src.matchAll(u.ids)].map((m) => m[1]);
    if (u.sources) assert.deepEqual(ids, u.sources);
    else assert.ok(ids.length >= 20, `only ${ids.length} sources`);
    for (const id of ids) {
      assert.ok(all.includes(`[${id}]`), `${id} is never cited`);
    }
  });

  test(`${k} 2 what ran is stated, what did not is stated`, () => {
    const ran = u.topics.filter((t) => /## Ran here/.test(lib(t)));
    assert.ok(ran.length >= 3, `only ${ran.length} say Ran here`);
    assert.ok(u.topics.some((t) => /Not run|Not read/.test(lib(t))));
  });

  if (u.playbook) test(`${k} 3 playbook, gate and fictional examples`, () => {
    const pb = lib(u.playbook);
    for (const p of ["**Trigger**", "## Steps", "## Quality gate", u.note]) {
      assert.ok(pb.includes(p), `playbook lacks ${p}`);
    }
    for (const ex of u.examples) {
      const s = lib(ex);
      assert.ok(s.includes("Why the near"), ex);
      assert.ok(/fictional|invented/i.test(s), `${ex} not fictional`);
    }
  });

  if (u.script) test(`${k} 4 the script test passes`, () => {
    const env = { ...process.env };
    delete env.NODE_TEST_CONTEXT;
    const out = execFileSync("node", ["--test",
      join(u.pack, u.script)], { encoding: "utf8", env });
    assert.ok(/# fail 0/.test(out), out.slice(-300));
  });

  test(`${k} 5 questions have keys, experts and selections`, () => {
    const s = read(u.evals);
    assert.ok(s.split("\n").length <= 300);
    const n = (s.match(/^### Q\d+/gm) || []).length;
    const ex = (s.match(/^Level: expert/gm) || []).length;
    assert.ok(n >= 30 || k === "gd", `${n} questions`);
    assert.ok(ex * 3 >= n, `${ex} expert of ${n}`);
    for (const blk of s.split(/^### Q/m).slice(1)) {
      assert.ok(/Expected:/.test(blk) && /File:/.test(blk), "no key");
    }
    assert.ok((s.match(/\(selection\)/g) || []).length >= 3);
  });

  test(`${k} 6 index links every file; one Router item`, () => {
    const idx = lib("index");
    for (const f of readdirSync(LIB).filter((x) => x !== "index.md")) {
      assert.ok(idx.includes(`(${f})`), `${f} unlinked`);
    }
    const skill = read(join(u.pack, "SKILL.md")).trimEnd().split("\n");
    assert.ok(skill.length <= 250, `SKILL.md has ${skill.length} lines`);
    const hits = skill.filter((l) => l.startsWith("- ")
      && l.includes("library/j10/index.md"));
    assert.equal(hits.length, 1, "one Router item");
  });

  test(`${k} 8 craft map marks topics held with files`, () => {
    const map = read(u.map);
    for (const t of u.topics) {
      assert.ok(map.includes(`library/j10/${t}.md`), `map lacks ${t}`);
    }
  });
}

test("1 the two evals total at least 30 questions", () => {
  const n = ["evals/web-developer/j10-questions.md",
    "evals/graphic-designer/j10-questions.md"].map((f) =>
    (read(f).match(/^### Q\d+/gm) || []).length);
  assert.ok(n[0] + n[1] >= 30);
});
