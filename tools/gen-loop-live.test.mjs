// LEDGER 4ty, 4kg: the live scenario (real seat command, gateway, door
// and picture maker; fake model command) shows the hold and the five
// steps. The filed output is docs/verification/w-loop.txt.
import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import path from "node:path";

const cat = (...r) => new RegExp(r.map((x) => x.source).join(""));
const ROOT = path.resolve(import.meta.dirname, "..");
const out = execFileSync("node", ["tools/fixtures/gen-loop-scenario.mjs"],
  { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 24 });

test("under the shipped hold the text job stops after the draft", () => {
  const a = out.split("PART B")[0];
  assert.match(a, /status: review-held/);
  assert.match(a, /calls made: draft@claude-sonnet-5-6\n/);
  assert.match(a, /delivery: refused: .*step review is held/);
});

test("under the shipped hold the picture job is not made", () => {
  const a = out.split("PART B")[0];
  // turned (24 December): nothing is bought while the sheet is held
  assert.match(a, /renders: \n/);
  assert.match(a, /not made, "review held \(4ts\)"/);
});

test("with the hold flipped (test config) all five steps run", () => {
  const b = out.split("PART B")[1];
  assert.match(b, cat(/calls made: draft@claude-sonnet-5-6 /,
    /review@claude-opus-5-6 adjust@claude-sonnet-5-6/));
  assert.match(b, cat(/steps: pool:done draft:done review:done /,
    /adjust:done final:done/));
  assert.match(b, /renders: final/);
  assert.match(b, /name the brand once -> refused \(/);
  assert.match(b, /delivery: accepted/);
});

test("the Opus review passes the gateway like every seat", () => {
  assert.match(out, cat(/models claude-sonnet-5-6, claude-opus-5-6; /,
    // each review is followed by the reviewer's own confirmation
    /opus calls 4/));
});
