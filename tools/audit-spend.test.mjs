// The spending records say what was spent and what is not known.
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { costTruth, renderCost } from "./lib/spend-cost-report.mjs";
import { missing } from "./lib/spend-report.mjs";
import { estimateCall, readAnswer, readRequest }
  from "./lib/usage-meter.mjs";
import { renderReport } from "./usage-report.mjs";
import { spendProblems } from "./lib/spend-rule.mjs";

const x = (path, method, body) => readRequest(`https://api.x.com/2/${path}`,
  method, body && JSON.stringify(body));

test("an X post with a link is held at the link price", () => {
  const plain = estimateCall(x("tweets", "POST", { text: "Hello" }));
  const link = estimateCall(x("tweets", "POST",
    { text: "See https://example.ae" }));
  assert.equal(plain.micros, 15000);
  assert.equal(link.micros, 200000);
});

test("an X read is priced by the posts it returned", () => {
  const r = x("users/1/tweets", "GET");
  const e = estimateCall(r);
  const body = Buffer.from(JSON.stringify({ data: [{}, {}, {}] }));
  const a = readAnswer(r, e, 200, { "content-type": "application/json" },
    body);
  assert.equal(a.micros, 3 * e.micros);
  assert.equal(a.units.requests, 3);
});

const claude = { at: "2026-12-20T10:00:00.000+04:00", callId: "c1",
  provider: "anthropic", model: "m", outcome: "timeout",
  costUsd: "unknown", estimateUsd: 2, service: "website", units: {} };

test("the Claude cost report shows what is held for unknown cost", () => {
  const t = costTruth([claude]);
  assert.equal(t.held, 2);
  assert.match(renderCost(t), /held for unknown cost: USD 2\.0000/);
});

test("the Claude cost report stops at its last day", () => {
  assert.equal(costTruth([claude], { to: "2026-12-19" }).calls, 0);
});

test("a call with only its pending spend line is still missing", () => {
  const line = { callId: "c1", outcome: "ok" };
  const gone = missing([{ line, source: "a" }],
    [{ callId: "c1", outcome: "pending" }]);
  assert.equal(gone.length, 1);
});

const u = (o) => ({ at: "2026-12-16T10:00:00.000+04:00", job: "INT-t",
  step: "a", role: "r", provider: "google", model: "m", costUsd: 0.01,
  outcome: "ok", status: 200, requestId: "q", ...o });
const report = (lines, cap) => renderReport({ job: "INT-t",
  at: "delivery", balance: false }, lines, cap);

test("a job with no cap is not over its cap", async () => {
  assert.match(await report([u({})], null), /Within cap: yes/);
});

test("a call that may have been charged counts against the cap",
  async () => {
    const lost = u({ costUsd: "unknown", outcome: "timeout",
      estimateUsd: 5, status: null });
    assert.match(await report([lost], 1), /Within cap: no/);
  });

test("a cap flag with no figure sets no cap", () => {
  const bad = spendProblems({ cap: true, by: "a", said: "b" });
  assert.match(bad.join(" "), /--cap must be a number/);
});

test("unassigned calls of unknown cost are counted", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "margin-"));
  const dir = path.join(root, "internal", "INT-loose");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "usage.jsonl"),
    `${JSON.stringify(u({ costUsd: "unknown" }))}\n`);
  const r = spawnSync("node", ["--import", "tsx", "tools/order-margin.mjs",
    "acme-site", "--price", "100.00", "--root", root, "--json"],
  { encoding: "utf8", cwd: path.join(import.meta.dirname, "..") });
  assert.equal(r.status, 0, r.stderr);
  assert.equal(JSON.parse(r.stdout).unassignedUnknownCalls, 1);
});
