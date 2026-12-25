// The table of what each step asks: it fails on a step no reachable
// tool serves, on a gap that has closed, and on an artifact unlisted.
import test from "node:test";
import assert from "node:assert/strict";
import { stepFaults, stepRows, stepTable } from "./lib/step-tools.mjs";

const data = (over = {}) => ({
  needs: { base: ["read"], review: {}, loops: {}, proofs: {}, gaps: [],
    artifacts: { brief: ["walk"] },
    abilities: { read: { tools: ["artifact_read"], does: "read" },
      walk: { tools: ["order_pictures"], does: "walk the app" } },
    ...over.needs },
  artifacts: [{ id: "brief", producer: "client-onboarding", signOff: null }],
  services: { services: [{ artifacts: ["brief"] }] },
  contractTools: ["artifact_read", "order_pictures"],
  toolNames: () => ["artifact_read", "order_pictures"], ...over.top });

test("passes when every need has a tool the step has", () => {
  const d = data();
  assert.deepEqual(stepFaults(d, stepRows(d)), []);
});

test("fails on a step the agent cannot reach", () => {
  const d = data({ top: { toolNames: () => ["artifact_read"] } });
  const f = stepFaults(d, stepRows(d));
  assert.equal(f.length, 1);
  assert.match(f[0], /walk the app.*cannot-reach/);
});

test("fails on a tool that does not exist", () => {
  const d = data({ top: { contractTools: ["artifact_read"] } });
  assert.match(stepFaults(d, stepRows(d))[0], /missing/);
});

test("a listed gap passes, a closed one fails", () => {
  const gap = { key: "brief/client-onboarding/start/walk", size: "S",
    why: "x" };
  const open = data({ top: { toolNames: () => ["artifact_read"] },
    needs: { gaps: [gap] } });
  assert.deepEqual(stepFaults(open, stepRows(open)), []);
  const closed = data({ needs: { gaps: [gap] } });
  assert.match(stepFaults(closed, stepRows(closed))[0], /no longer one/);
});

test("fails on an artifact with no row", () => {
  const d = data({ needs: { artifacts: {} } });
  assert.match(stepFaults(d, stepRows(d))[0], /no row/);
});

test("a proven ability reads as works, and lines fit", () => {
  const d = data({ needs: { proofs: { walk: "run.md" } } });
  const rows = stepRows(d);
  assert.equal(rows.find((r) => r.ability === "walk").status, "works");
  const lines = stepTable(d, rows).split("\n");
  assert.ok(lines.length > 5);
  assert.deepEqual(lines.filter((l) => l.length > 80), []);
});
