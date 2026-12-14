// Proves unit J5 (community channels, tools and insight) landed.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";

const OWN =
  /needs?\s+the\s+owner|ask the owner|until the owner|managing-director agent/i;

const PACK = "skills/community-manager";
const LIB = join(PACK, "library", "j5");
const read = (p) => readFileSync(p, "utf8");
const flat = (s) => s.replace(/\s+/g, " ");

const FRAMEWORKS = [
  "discord-setup-and-moderation", "telegram-groups-and-bots",
  "slack-communities", "forums-discourse", "chatbot-handoff",
  "ticketing-routing", "inbox-suites-and-studios",
  "whatsapp-business-setup", "moderation-settings-by-platform",
  "comment-coding", "rumour-correction",
  "value-narrative-and-spot-checks", "minors-in-community",
  "gulf-dialect-guide", "seasonal-moderation", "answer-bank",
];
const PLAYBOOKS = ["open-a-channel", "code-and-report-comments",
  "rumour-response"];
const EXAMPLES = ["opening-the-majlis-server",
  "month-of-comments-hayat-clinic", "ramadan-rumour-tamar-bakery"];

test("1 every topic has a file at the bar, with sources", () => {
  for (const n of FRAMEWORKS) {
    const p = join(LIB, `${n}.md`);
    assert.ok(existsSync(p), `${n} missing`);
    const t = flat(read(p));
    assert.ok(t.includes("Choosing"), `${n} has no Choosing part`);
    assert.ok(/Decision rule:/.test(t), `${n} has no decision rule`);
    assert.ok(/\[S81\d\d\]|\[judgment\]/.test(t), `${n} cites nothing`);
    assert.ok(/Trap|Failure modes/.test(t), `${n} names no trap`);
  }
  const src = read(join(PACK, "sources.md"));
  const ids = [...src.matchAll(/^## S(81\d\d)$/gm)].map((m) => m[1]);
  assert.ok(ids.length >= 10, `only ${ids.length} S81xx sources`);
  const first = src.slice(src.indexOf("## S8100"));
  assert.ok(!/retrieved: (?!2026-12-14)/.test(first));
});

test("2 runs are stated and paid tools marked", () => {
  assert.ok(flat(read(join(LIB, "comment-coding.md")))
    .includes("Own run on 2026-12-14"));
  for (const n of ["ticketing-routing", "inbox-suites-and-studios",
    "forums-discourse"]) {
    assert.ok(flat(read(join(LIB, `${n}.md`))).match(OWN));
  }
  assert.ok(flat(read(join(LIB, "discord-setup-and-moderation.md")))
    .includes("Not run here"));
});

test("3 playbooks have a gate; examples are invented UAE firms", () => {
  for (const n of PLAYBOOKS) {
    const t = flat(read(join(LIB, `${n}.md`)));
    assert.ok(t.includes("Quality gate"), `${n} has no quality gate`);
    assert.ok(t.includes("Trigger:") && t.includes("Failure modes"));
  }
  for (const n of EXAMPLES) {
    const t = flat(read(join(LIB, `${n}.md`)));
    assert.ok(/invented/.test(t), `${n} not marked invented`);
    assert.ok(/Dubai|Sharjah|Abu Dhabi|AED/.test(t), `${n} not UAE`);
  }
});

test("4 script runs and its test passes", () => {
  const s = join(PACK, "scripts", "coding-agreement");
  assert.ok(existsSync(`${s}.mjs`));
  const tt = read(`${s}.test.mjs`);
  assert.ok((tt.match(/^test\(/gm) || []).length >= 2);
  assert.ok(/edge/.test(tt));
  execFileSync("node", ["--test", `${s}.test.mjs`], { stdio: "pipe" });
});

test("5 at least 30 questions: a third expert, 6 selection", () => {
  const dir = "evals/community-manager";
  const files = readdirSync(dir).filter((f) => /^j5-questions/.test(f));
  assert.ok(files.length >= 1);
  let qs = 0, expert = 0, sel = 0;
  for (const f of files) {
    const t = read(join(dir, f));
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
  assert.ok(sel >= 6, `${sel} selection`);
});

test("6 index links every file; one router item", () => {
  const index = read(join(LIB, "index.md"));
  const files = readdirSync(LIB).filter((f) => f !== "index.md");
  for (const f of files) assert.ok(index.includes(`(${f})`), `lacks ${f}`);
  for (const n of [...FRAMEWORKS, ...PLAYBOOKS, ...EXAMPLES]) {
    assert.ok(files.includes(`${n}.md`), `${n} not in library/j5`);
  }
  const skill = read(join(PACK, "SKILL.md")).trimEnd().split("\n");
  assert.ok(skill.length <= 250);
  const hits = skill.filter((l) => l.includes("library/j5/index.md"));
  assert.equal(hits.length, 1);
});

test("8 craft map marks the filled topics held with a file", () => {
  const map = flat(read("docs/assessment/craft-map/community-manager.md"));
  for (const w of ["Live chat and chatbots with human hand-off: held",
    "Rumours and misinformation in comments: held",
    "Discord, Telegram and Slack administration: held",
    "Discourse and forum software: held",
    "Questions and the answer library: held"]) {
    assert.ok(map.includes(w), `map lacks "${w}"`);
  }
  assert.ok(map.includes("library/j5/"));
});
