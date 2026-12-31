// The usage report reads the usage file whole and leaves nothing out.
import assert from "node:assert/strict";
import { test } from "node:test";
import { groupBy, renderReport, summarise } from "./usage-report.mjs";

const line = (o) => ({ at: "2026-12-16T10:00:00.000+04:00", job: "INT-t",
  step: "a", role: "r", provider: "google", model: "m", costUsd: 0.01,
  outcome: "ok", status: 200, requestId: "q", ...o });

test("totals by group add up, unknown calls counted apart", () => {
  const lines = [line({}), line({ step: "b", costUsd: "unknown",
    outcome: "timeout", status: null }), line({ step: "b" })];
  const s = summarise(lines, 1);
  assert.equal(s.calls, 3);
  assert.equal(s.unknown.length, 1);
  assert.equal(Number(s.costUsd.toFixed(4)), 0.02);
  const b = groupBy(lines, "step").find((g) => g.name === "b");
  assert.deepEqual([b.calls, b.unknown], [2, 1]);
});

test("the report lists every unknown call and the verdict", async () => {
  const lines = [line({ costUsd: "unknown", outcome: "timeout",
    status: null, requestId: "lost-1" })];
  const text = await renderReport({ job: "INT-t", at: "delivery",
    balance: false }, lines, 0.001);
  assert.match(text, /lost-1/);
  assert.match(text, /Within cap: yes/);
  assert.match(text, /Unknown to resolve: 1/);
});
