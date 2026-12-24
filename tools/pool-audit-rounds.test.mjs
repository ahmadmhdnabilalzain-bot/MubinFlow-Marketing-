// FIX-EXAM-3: audit check 10 fails when two sources in one service
// give different revision-round counts (LEDGER 4qr: two, no more).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { roundCounts, roundItems } from "./lib/pool-audit-rounds.mjs";
import { runFull } from "./lib/pool-audit-full.mjs";
import { REPO } from "./lib/knowledge-pool.mjs";

const planted = (files) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "rounds-"));
  for (const [f, t] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(root, f)), { recursive: true });
    fs.writeFileSync(path.join(root, f), t);
  }
  return { root, map: { scoped: [] }, services: ["social-content"],
    entries: Object.keys(files).map((source) => ({ source,
      segment: "craft", services: ["social-content"] })) };
};

test("the phrasings that give a count are read", () => {
  const n = (t) => roundCounts(t).map((c) => c.n);
  assert.deepEqual(n("get two revision rounds per piece"), [2]);
  assert.deepEqual(n("revisions (one round); approval"), [1]);
  assert.deepEqual(n("Two rounds of changes are included"), [2]);
  assert.deepEqual(n("two rounds with clear, workable feedback"), [2]);
  assert.deepEqual(n("1 revision round, no more"), [1]);
  assert.deepEqual(n("a route swap counts as one round"), []);
});

test("planted: one playbook says one round, another two: fails", () => {
  const ctx = planted({
    "skills/a/creator.md": "Contract points: revisions (one round).\n",
    "skills/a/programme.md": "Review: two rounds with clear feedback.\n" });
  const items = roundItems(ctx);
  assert.equal(items.length, 1);
  assert.match(items[0], /creator\.md:1: 1 revision round, but .*programme/);
});

test("one round on a social piece is right, on a website it is not", () => {
  const of = (t) => roundCounts(t).map((c) => c.n);
  assert.deepEqual(of("each social post: one round of changes"), []);
  assert.deepEqual(of("a website has one round of changes"), [1]);
});

test("the ledger's count is the reference", () => {
  const ctx = planted({
    "LEDGER.md": "- 4qr: every order includes two revision rounds.\n",
    "skills/a/x.md": "revisions (three rounds)\n",
    "skills/a/y.md": "three revision rounds\n" });
  const items = roundItems(ctx);
  assert.equal(items.length, 2);
  assert.ok(items.every((i) => /gives 2 /.test(i)));
});

test("sources that agree, or none that say, pass", () => {
  assert.deepEqual(roundItems(planted({ "a.md": "two revision rounds\n",
    "b.md": "Two rounds of changes\n", "c.md": "nothing here\n" })), []);
  assert.deepEqual(roundItems(planted({ "a.md": "plain\n" })), []);
});

test("the real pool: no service carries two different counts", () => {
  const r = runFull({ root: REPO, only: [10] }).find((x) => x.n === 10);
  assert.deepEqual(r.items, []);
});
