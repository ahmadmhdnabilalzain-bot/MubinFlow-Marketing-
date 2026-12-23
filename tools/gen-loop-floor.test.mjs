// LEDGER 4ty: a floor-guidelines run files its loop record.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { floorLoopRecord } from "./lib/gen-loop-floor.mjs";
import { recordProblems, sha } from "./lib/gen-loop-record.mjs";

const M = { writer: "claude-sonnet-5-5", checker: "claude-opus-5-5" };

test("an accepted run is a final record with the files' hash", () => {
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "fl-")), "a.md");
  fs.writeFileSync(f, "guidelines");
  const r = floorLoopRecord("INT-f", { status: "accepted", files: [f],
    guidelines: { rounds: 2 } }, M);
  assert.equal(r.status, "final");
  assert.equal(r.finalHash, sha("guidelines"));
  assert.equal(r.adjustments.length, 2);
  assert.deepEqual(r.steps.map((s) => s.status), ["done", "done", "done",
    "done", "done"]);
  assert.deepEqual(recordProblems(r, "guidelines"), []);
});

test("a held run is not final and carries no hash", () => {
  const r = floorLoopRecord("INT-f", { status: "held", why: "x" }, M);
  assert.equal(r.status, "held");
  assert.equal(r.finalHash, undefined);
  assert.equal(r.steps.at(-1).status, "held");
  assert.ok(recordProblems(r, "").length > 0);
});
