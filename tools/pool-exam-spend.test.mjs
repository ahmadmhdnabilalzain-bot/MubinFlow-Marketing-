// The pool exam files a spend line with every usage line of its job, so
// no sit leaves a usage line the spend check cannot find (4ui).
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileSpend } from "./lib/pool-exam-run.mjs";
import { readSpend } from "./lib/spend.mjs";

const line = (callId, outcome) => ({ at: "2026-12-20T10:00:00.000+04:00",
  job: "INT-pool-exam-x", step: "exam-1", role: "r", provider: "anthropic",
  model: "m", units: {}, costUsd: 0.01, outcome, callId });

test("fileSpend writes the spend line of each usage line, once", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "pes-"));
  const root = path.join(tmp, "jobs"), spend = path.join(tmp, "spend");
  const dir = path.join(root, "internal", "INT-pool-exam-x");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "usage.jsonl"), [line("a", "pending"),
    line("a", "ok"), line("b", "ok")].map((l) => JSON.stringify(l))
    .join("\n") + "\n");
  const ctx = { root, job: "INT-pool-exam-x", repo: tmp };
  process.env.MF_SPEND_ROOT = spend;
  try {
    assert.equal(fileSpend(ctx), 3);
    assert.equal(fileSpend(ctx), 0);
    const keys = readSpend(spend).map((r) => `${r.callId} ${r.outcome}`);
    assert.deepEqual(keys.sort(), ["a ok", "a pending", "b ok"]);
  } finally { delete process.env.MF_SPEND_ROOT; }
});
