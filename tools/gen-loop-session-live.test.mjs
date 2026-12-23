// LEDGER 4ty, 4kg: loopSession on a real runner step (fake model).
// The filed output is docs/verification/w-loop-session.txt.
import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const out = execFileSync("node", ["--import", "tsx",
  "tools/gen-loop-session-scenario.mjs"], { cwd: ROOT,
  encoding: "utf8", maxBuffer: 1 << 24 });
const [a, b] = out.split("PART B");

test("held (4ts): the run fails and nothing reaches the filing tool", () => {
  assert.match(a, /run failed \(model session: review held \(4ts\)/);
  assert.match(a, /host tool calls .*: none/);
  assert.match(a, /Opus reviews: none/);
});

test("open: Sonnet, Opus review, Sonnet, one filing of the adjusted", () => {
  assert.match(b, /model runs: claude-sonnet-5-6, claude-sonnet-5-6/);
  assert.match(b, /Opus reviews: claude-opus-5-6/);
  assert.match(b, /: artifact_submit:checklist v2\n/);
  assert.doesNotMatch(b, /checklist v1/);
  assert.match(b, /run done/);
  assert.match(b, /sink: \["answer v2"\]/);
});
