// Proves unit F4 (web-developer engineering topics) landed and stays.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { execFileSync } from "node:child_process";

const OWN =
  /needs?\s+the\s+owner|ask the owner|until the owner|managing-director agent/i;

const PACK = "skills/web-developer";
const LIB = join(PACK, "library/f4");
const read = (p) => readFileSync(p, "utf8");
const TOPICS = [
  "modern-css", "typescript-for-sites", "react-and-nextjs",
  "astro-and-svelte", "build-tools", "testing-and-ci",
  "shopify-liquid-hydrogen", "wordpress-theme-code",
  "headless-cms-modelling", "api-and-webhooks",
  "serverless-and-databases", "auth", "email-templates",
  "ai-features", "pwa-and-offline",
];

test("1 every topic file has the bar's parts", () => {
  for (const t of TOPICS) {
    const f = join(LIB, `${t}.md`);
    assert.ok(existsSync(f), `${f} missing`);
    const s = read(f);
    for (const part of ["Verified: 2026-12-13", "## Choosing",
      "## Quality gate", "Misfit", "Trap:", "Rule:"]) {
      assert.ok(s.includes(part), `${t} lacks "${part}"`);
    }
    assert.ok(/\[S54\d\d\]/.test(s), `${t} cites no S54xx source`);
    assert.ok(s.split("\n").length <= 300, `${t} over 300 lines`);
  }
});

test("1 sources S5400+ exist, are read today, and are cited", () => {
  const src = read(join(PACK, "sources.md"));
  const all = TOPICS.map((t) => read(join(LIB, `${t}.md`))).join("\n");
  const ids = [...src.matchAll(/^## (S54\d\d)$/gm)].map((m) => m[1]);
  assert.ok(ids.length >= 60, `only ${ids.length} sources`);
  for (const id of ids) {
    assert.ok(all.includes(`[${id}]`), `${id} is never cited`);
  }
  const block = src.split("## S5400")[1].split(/^## (?!S54\d\d$)/m)[0];
  assert.ok(!/retrieved: (?!2026-12-13)/.test(block), "retrieval date");
});

test("2 methods run here are stated, paid tools marked", () => {
  const ran = TOPICS.filter((t) => /Ran here/.test(
    read(join(LIB, `${t}.md`))));
  assert.ok(ran.length >= 7, `only ${ran.length} files say Ran here`);
  const email = read(join(LIB, "email-templates.md"));
  assert.ok(email.match(OWN), "paid preview unmarked");
});

test("3 playbook, gate and two worked examples", () => {
  const pb = read(join(LIB, "engineering-build-to-handoff.md"));
  for (const p of ["**Trigger**", "## Steps", "## Quality gate",
    "Engineering note"]) assert.ok(pb.includes(p), `playbook lacks ${p}`);
  for (const ex of ["rimal-order-webhook-email",
    "safina-booking-app-engineering"]) {
    const s = read(join(LIB, `${ex}.md`));
    assert.ok(s.includes("Why the near") || s.includes("Not "), ex);
    assert.ok(/fictional/i.test(s), `${ex} not marked fictional`);
  }
});

test("4 the webhook script and its test pass", () => {
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const out = execFileSync("node", ["--test",
    join(PACK, "scripts/webhook-check.test.mjs")],
  { encoding: "utf8", env });
  assert.ok(/# fail 0/.test(out), out.slice(-300));
});

test("5 questions: 30 or more, a third expert, six selection", () => {
  const dir = "evals/web-developer";
  const files = readdirSync(dir).filter((f) => /^f4-questions/.test(f));
  assert.ok(files.length >= 1);
  let n = 0, expert = 0, selection = 0;
  for (const f of files) {
    const s = read(join(dir, f));
    assert.ok(s.split("\n").length <= 300, `${f} over 300 lines`);
    n += (s.match(/^### Q\d+/gm) || []).length;
    expert += (s.match(/^Level: expert/gm) || []).length;
    selection += (s.match(/\(selection\)/g) || []).length;
    for (const blk of s.split(/^### Q/m).slice(1)) {
      assert.ok(/Expected:/.test(blk) && /File:/.test(blk), "no key");
    }
  }
  assert.ok(n >= 30, `${n} questions`);
  assert.ok(expert * 3 >= n, `${expert} expert of ${n}`);
  assert.ok(selection >= 6, `${selection} selection`);
});

test("6 index links every file; one Router item, within 250 lines", () => {
  const idx = read(join(LIB, "index.md"));
  const files = readdirSync(LIB).filter((f) => f !== "index.md");
  for (const f of files) assert.ok(idx.includes(`(${f})`), `${f} unlinked`);
  assert.ok(idx.includes("scripts/webhook-check.mjs"));
  const skill = read(join(PACK, "SKILL.md")).trimEnd().split("\n");
  assert.ok(skill.length <= 250, `SKILL.md has ${skill.length} lines`);
  const items = skill.filter((l) => l.startsWith("- "));
  const hits = items.filter((l) => l.includes("library/f4/index.md"));
  assert.equal(hits.length, 1, "one Router item");
});

test("8 craft map marks the topics held with their files", () => {
  const map = read("docs/assessment/craft-map/web-developer.md");
  for (const t of ["modern-css", "build-tools", "testing-and-ci",
    "shopify-liquid-hydrogen", "wordpress-theme-code",
    "headless-cms-modelling", "api-and-webhooks",
    "serverless-and-databases", "auth", "email-templates",
    "ai-features", "pwa-and-offline"]) {
    assert.ok(map.includes(`library/f4/${t}.md`), `map lacks ${t}`);
  }
});
