// 4iv/4iw: every lab/cap-* has a reference pair. 4jn: every rule of
// the website manual maps to a pack line that exists.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";

const read = (f) => readFileSync(f, "utf8");
const rows = (f) => read(f).split("\n").filter((l) => / \| /.test(l))
  .map((l) => l.split(" | ").map((c) => c.trim()));
const CRAFT = "skills/web-developer/library/craft";
const GUIDE = "skills/website-guide";

// lab/cap-map is the capability-map study folder, not a capability demo,
// so it has no reference pair. Exempt by exact name only.
const STUDY = new Set(["cap-map"]);

test("4iv/4iw: each lab/cap-* has a reference pair", () => {
  const caps = readdirSync("lab")
    .filter((d) => d.startsWith("cap-") && !STUDY.has(d));
  const table = new Map(rows("lab/premium-bar/reference-pairs.md")
    .filter((r) => r[0].startsWith("lab/cap-"))
    .map((r) => [r[0].slice(4), r]));
  assert.ok(caps.length >= 15);
  for (const cap of caps) {
    const r = table.get(cap);
    assert.ok(r, `${cap}: no row in reference-pairs.md`);
    assert.ok(existsSync(`${CRAFT}/${r[1]}`), `${cap}: recipe missing`);
    assert.ok(r[2].length > 3, `${cap}: no reference named`);
    assert.match(r[3], /^(done|gap)$/, `${cap}: pair status`);
    assert.ok(existsSync(`lab/${cap}/shots`), `${cap}: no shots`);
  }
  for (const cap of table.keys()) {
    assert.ok(caps.includes(cap), `${cap}: row for a missing lab`);
  }
});

test("4iv: the shaders README points to the pair index", () => {
  assert.match(read("lab/cap-shaders/README.md"), /reference-pairs\.md/);
});

test("4jn: every manual rule maps to a pack heading", () => {
  const heads = new Map();
  for (const f of readdirSync(GUIDE).filter((x) =>
    /^master-guide(-\d)?\.md$/.test(x))) {
    for (const m of read(`${GUIDE}/${f}`).matchAll(/^### (G\d+)\. /gm)) {
      heads.set(m[1], f);
    }
  }
  const table = new Map(rows("lab/premium-bar/manual-coverage.md")
    .filter((r) => /^G\d+$/.test(r[0])).map((r) => [r[0], r]));
  assert.equal(heads.size, 52);
  for (const [id, f] of heads) {
    const r = table.get(id);
    assert.ok(r, `${id}: not in the coverage table`);
    assert.equal(r[1], f, `${id}: wrong pack file`);
    assert.ok(read(`${GUIDE}/${f}`).includes(`### ${id}. ${r[2]}`),
      `${id}: heading text differs`);
  }
  assert.equal(table.size, heads.size);
});

test("4jn: the web-developer entry links every guide file", () => {
  const skill = read("skills/web-developer/SKILL.md");
  for (const f of ["master-guide.md", "master-guide-2.md",
    "master-guide-3.md"]) {
    assert.ok(skill.includes(f), `${f} not linked`);
  }
});
