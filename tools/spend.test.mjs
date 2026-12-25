process.env.MF_USAGE_SERVICE ??= 'seo-geo';
// The spend ledger (W-SPEND-LOG): every gated call leaves a spend
// line; a usage line without one fails the check; an import is once.
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { beforeEach, test } from "node:test";
import { gatedCommand, readUsageRaw, withUsage, writeCap }
  from "./lib/usage.mjs";
import { importLines, readSpend, dubaiDay } from "./lib/spend.mjs";
import { missing, summarise } from "./lib/spend-report.mjs";
import { compare, fetchUsage } from "./lib/spend-fal.mjs";

let root, dir, spend;
const spec = { provider: "anthropic", model: "claude-opus-5-6",
  estimateUsd: 0.4 };
const call = (fn) => withUsage({ job: "INT-test", step: "s1",
  role: "arabic-editor", root }, () => gatedCommand(spec, fn));

beforeEach(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), "spend-"));
  spend = path.join(root, "ledger");
  process.env.MF_SPEND_ROOT = spend;
  dir = path.join(root, "internal", "INT-test");
  fs.mkdirSync(dir, { recursive: true });
  writeCap(dir, 1);
});

test("a gated call writes a spend line beside its usage line",
  async () => {
    process.env.CLAUDE_CODE_SESSION_ID = "sess-1";
    await call(async () => ({ costUsd: 0.12, units: { tokensIn: 3 } }));
    const usage = readUsageRaw(dir);
    const rows = readSpend(spend);
    assert.equal(rows.length, usage.length);
    const ok = rows.find((r) => r.outcome === "ok");
    assert.equal(ok.callId, usage.at(-1).callId);
    assert.equal(ok.costUsd, 0.12);
    assert.equal(ok.session, "sess-1");
    assert.equal(ok.job, "INT-test");
    assert.ok("branch" in ok && "service" in ok && ok.units.tokensIn);
    assert.ok(fs.existsSync(path.join(spend, `${dubaiDay(ok.at)}.jsonl`)));
  });

test("a failed call is in the ledger too", async () => {
  await assert.rejects(call(async () => { throw new Error("boom"); }));
  const rows = readSpend(spend);
  assert.ok(rows.some((r) => r.outcome === "unknown"
    || r.outcome === "error"));
});

test("a usage line with no spend line is caught", async () => {
  await call(async () => ({ costUsd: 0.1 }));
  const items = readUsageRaw(dir).map((line) => ({ line,
    source: "x/usage.jsonl" }));
  assert.equal(missing(items, readSpend(spend)).length, 0);
  fs.rmSync(spend, { recursive: true });
  assert.equal(missing(items, readSpend(spend)).length, items.length);
});

test("importing twice adds nothing; old lines get a stable id", () => {
  const old = { at: "2026-12-17T10:00:00+04:00", job: "INT-a", step: "s",
    role: "r", provider: "fal", model: "m", outcome: "ok", costUsd: 0.5 };
  const items = [{ line: old, source: "a/usage.jsonl" }];
  assert.equal(importLines(items, spend), 1);
  assert.equal(importLines(items, spend), 0);
  assert.equal(missing(items, readSpend(spend)).length, 0);
});

test("the report sums by day and provider; a closing line wins", () => {
  const base = { job: "INT-a", step: "s", role: "r", provider: "fal",
    model: "m", callId: "c1", at: "2026-12-17T10:00:00+04:00" };
  const rows = [{ ...base, outcome: "pending", costUsd: "unknown" },
    { ...base, outcome: "ok", costUsd: 0.25 }];
  const t = summarise(rows, { from: "2026-12-17" });
  assert.equal(t.calls, 1);
  assert.equal(t.provider.fal.cost, 0.25);
  assert.equal(summarise(rows, { from: "2026-12-18" }).calls, 0);
});

test("fal reconciliation flags a charge with no spend line", async () => {
  const body = { time_series: [{ bucket: "2026-12-17T00:00:00Z",
    results: [{ endpoint_id: "fal-ai/x", cost_total: 1 }] }],
  has_more: false };
  const f = async () => ({ status: 200, json: async () => body });
  const out = compare(await fetchUsage("2026-12-17", f), []);
  assert.match(out, /NO SPEND LINE/);
  const denied = async () => ({ status: 401, json: async () => ({}) });
  await assert.rejects(fetchUsage(undefined, denied), /HTTP 401/);
});
