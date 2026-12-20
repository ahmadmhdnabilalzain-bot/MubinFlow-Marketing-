// W-COST-TRUTH: a Claude spend line names its service and its cache
// fields or is refused; the report sums a fixture log.
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { recordSpend, readSpend, SpendRefusal, spendLine }
  from "./lib/spend.mjs";
import { costTruth, renderCost } from "./lib/spend-cost-report.mjs";

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), "cost-"));
const env = (root) => ({ ...process.env, MF_SPEND_ROOT: root });
const base = { at: "2026-12-20T10:00:00.000+04:00", callId: "c1",
  job: "C-0001-J001", step: "s", role: "r", provider: "anthropic",
  model: "claude-sonnet-5-5", outcome: "ok", costUsd: 0.1,
  units: { tokensIn: 1000, cacheRead: 0, cacheWrite: 0 } };

test("a Claude line without a service is refused", () => {
  const root = tmp();
  assert.throws(() => recordSpend(base, {}, env(root)), (e) =>
    e instanceof SpendRefusal && /must name its service/.test(e.message));
  assert.deepEqual(readSpend(root), []);
});

test("a service outside the six is refused", () => {
  assert.throws(() => recordSpend(base, { service: "banking" },
    env(tmp())), /must name its service/);
});

test("a Claude line without cache fields is refused", () => {
  const root = tmp();
  const bare = { ...base, units: { tokensIn: 5 } };
  assert.throws(() => recordSpend(bare, { service: "website" },
    env(root)), /must record cacheRead/);
  assert.deepEqual(readSpend(root), []);
});

test("an INT- job names no service: it is filed as internal", () => {
  const root = tmp();
  const out = recordSpend({ ...base, job: "INT-pool-read" }, {},
    env(root));
  assert.equal(out.service, "internal");
  assert.equal(out.cacheRead, 0);
  assert.equal(readSpend(root).length, 1);
});

test("a good line carries service and cache fields", () => {
  const root = tmp();
  const l = { ...base, units: { tokensIn: 900, cacheRead: 600,
    cacheWrite: 100 } };
  const out = recordSpend(l, { service: "seo-geo" }, env(root));
  assert.equal(out.service, "seo-geo");
  assert.equal(out.cacheRead, 600);
  assert.equal(out.cacheWrite, 100);
});

test("another provider's line needs no service or cache", () => {
  const root = tmp();
  recordSpend({ ...base, provider: "gemini", units: {} }, {}, env(root));
  assert.equal(readSpend(root).length, 1);
});

test("the report sums a fixture log by service, order and model", () => {
  const row = (callId, service, order, model, cost, tin, r, w) =>
    spendLine({ ...base, callId, order, model, costUsd: cost,
      units: { tokensIn: tin, cacheRead: r, cacheWrite: w } },
    { service });
  const rows = [
    row("a", "website", "o1", "m1", 1, 1000, 600, 200),
    row("b", "website", "o2", "m1", 2, 1000, 800, 0),
    row("c", "seo-geo", "o2", "m2", 4, 500, 0, 0),
    { ...spendLine({ ...base, callId: "d", costUsd: 8 }), service: null },
    { ...spendLine({ ...base, callId: "e", costUsd: 16,
      at: "2026-12-01T10:00:00.000+04:00" }, { service: "website" }) },
    { ...spendLine({ ...base, callId: "f", provider: "fal" }) },
  ];
  const t = costTruth(rows, { since: "2026-12-20" });
  assert.equal(t.calls, 4);
  assert.equal(t.cost, 15);
  assert.equal(t.noService, 1);
  assert.equal(t.service.website.cost, 3);
  assert.equal(t.service["seo-geo"].cost, 4);
  assert.equal(t.order.o2.cost, 6);
  assert.equal(t.model.m1.calls, 2);
  const w = t.service.website; // read 1400 / (1400 + 200 + 400)
  assert.equal(w.read / (w.read + w.write + w.input), 0.7);
  const text = renderCost(t);
  assert.match(text, /website .*USD\s+3\.0000\s+cache hit 70\.0%/);
  assert.match(text, /lines with no service \(old lines\): 1/);
});
