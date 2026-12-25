// LEDGER 4ty, 4kg, 4ua: the lifecycle loop on the real make command
// (scripted model). Output filed: docs/verification/w-loop-flow.txt.
import './lib/order-testkit.mjs';
import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const out = execFileSync("node", ["--import", "tsx",
  "tools/fixtures/gen-loop-flow-scenario.mjs"], { cwd: ROOT,
  encoding: "utf8", maxBuffer: 1 << 24 });
const [a, b] = out.split("PART B");

test("held (4ua): the maker files for review, nothing is signed", () => {
  assert.match(a, /review held \(4ua\)/);
  assert.match(a, /stage draft, status filed-for-review/);
  assert.match(a, /signed-off records: 0/);
  assert.doesNotMatch(a, /sign-off\.loop\.json/);
});

test("open: the signer runs on its step and signs; records filed", () => {
  assert.match(b, /make client-brief exit 0/);
  assert.match(b, /stage review, status signed-off/);
  assert.match(b, /signed-off records: 1/);
});

const chat = execFileSync("node", ["--import", "tsx",
  "tools/fixtures/gen-loop-chat-scenario.mjs"], { cwd: ROOT,
  encoding: "utf8", maxBuffer: 1 << 24 });

test("chat under the hold: live reply, Sonnet, segments, no review", () => {
  const [h, o] = chat.split("PART B");
  assert.match(h, /answer said to the sink: \["answer v1"\]/);
  assert.match(h, /Opus reviews: none/);
  assert.match(h, /chat-draft \(review off/);
  assert.match(o, /Opus reviews: claude-opus-5-6/);
  assert.match(o, /sink: \["answer v2"\]/);
});

const more = execFileSync("node", ["--import", "tsx",
  "tools/fixtures/gen-loop-more-scenario.mjs"], { cwd: ROOT,
  encoding: "utf8", maxBuffer: 1 << 24 });

test("more sites under the hold: talk live, plan and model held", () => {
  const h = more.split("PART B")[0];
  assert.match(h, /TALK held: draft@claude-sonnet-5-6;/);
  assert.match(h, /PLAN held: model calls draft; not made: review held/);
  assert.match(h, /3D held: .*held: no model is final/);
});

test("more sites open: Opus reviews, plan and model are final", () => {
  const o = more.split("PART B")[1];
  assert.match(o, /TALK open: draft@claude-sonnet-5-6 review@claude-opus/);
  assert.match(o, /PLAN open: .*plan made/);
  assert.match(o, /3D open: .*final model, record final/);
  assert.match(o, /FLOOR record: final/);
});
