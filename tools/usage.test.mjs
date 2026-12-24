process.env.MF_USAGE_SERVICE ??= 'seo-geo';
// The usage gateway (LEDGER 4la): refusals, records, the cap.
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, test } from "node:test";
import {
  gatedFetch, readUsage, readUsageRaw, spentUsd, UsageRefusal,
  withUsage, writeCap, readFlags,
} from "./lib/usage.mjs";

const URL_G = "https://mf-gemini-relay.mubinflow.workers.dev/"
  + "generativelanguage.googleapis.com/v1beta/models/"
  + "gemini-4-carbon:generateContent";
const real = globalThis.fetch;
let root, dir, sent;
const call = (body = { contents: [{ parts: [{ text: "hello" }] }],
  generationConfig: { maxOutputTokens: 2000 } }) =>
  gatedFetch(URL_G, { method: "POST", body: JSON.stringify(body) });
const as = (fn, over = {}) => withUsage({ job: "INT-test", step: "review",
  role: "ai-visibility", root, ...over }, fn);

beforeEach(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), "usage-"));
  dir = path.join(root, "internal", "INT-test");
  fs.mkdirSync(dir, { recursive: true });
  writeCap(dir, 1);
  sent = 0;
  globalThis.fetch = async () => {
    sent++;
    return new Response(JSON.stringify({ responseId: "r1",
      usageMetadata: { promptTokenCount: 100, candidatesTokenCount: 10,
        thoughtsTokenCount: 40 } }),
    { status: 200, headers: { "content-type": "application/json" } });
  };
});
afterEach(() => { globalThis.fetch = real; });

test("a paid call with no job is refused and not sent", async () => {
  await assert.rejects(call(), UsageRefusal);
  assert.equal(sent, 0);
});

test("a paid call with a job but no step is refused", async () => {
  await assert.rejects(as(call, { step: "" }), /needs a step/);
  assert.equal(sent, 0);
});

test("a paid call is recorded with its units and cost", async () => {
  const res = await as(call);
  assert.equal(res.status, 200);
  const [l] = readUsage(dir);
  assert.equal(l.job, "INT-test");
  assert.equal(l.step, "review");
  assert.equal(l.provider, "google");
  assert.equal(l.model, "gemini-4-carbon");
  assert.equal(l.outcome, "ok");
  assert.equal(l.requestId, "r1");
  assert.deepEqual(l.units, { tokensIn: 100, tokensOut: 50 });
  assert.equal(l.costUsd, (100 * 4 + 50 * 20) / 1e6);
  assert.match(l.at, /\+04:00$/);
});

test("a 4xx call is recorded with cost unknown", async () => {
  globalThis.fetch = async () => new Response("{}", { status: 404 });
  await as(call);
  const [l] = readUsage(dir);
  assert.equal(l.outcome, "error");
  assert.equal(l.costUsd, "unknown");
  assert.equal(l.status, 404);
});

test("a call that gets no answer is recorded, then thrown", async () => {
  globalThis.fetch = async () => { throw new Error("timed out"); };
  await assert.rejects(as(call), /timed out/);
  const [l] = readUsage(dir);
  assert.equal(l.outcome, "timeout");
  // held at the full likely cost: prompt plus the whole output limit
  assert.equal(l.costUsd, (2 * 4 + 2000 * 20) / 1e6);
  assert.equal(l.basis, "likely-full");
  globalThis.fetch = async () => { throw new Error("reset"); };
  await assert.rejects(as(call), /reset/);
  assert.equal(readUsage(dir)[1].outcome, "unknown");
  globalThis.fetch = async () => {
    throw Object.assign(new Error("x"), { name: "AbortError" });
  };
  await assert.rejects(as(call));
  assert.equal(readUsage(dir)[2].outcome, "aborted");
  assert.equal(readUsage(dir)[2].costUsd, l.costUsd);
});

test("4ys: a call past the figure is flagged; unknown is held", async () => {
  writeCap(dir, 0.05);
  globalThis.fetch = async () => new Response("{}", { status: 500 });
  await as(call);
  assert.ok(spentUsd(readUsage(dir)) > 0.03);
  await as(call);
  assert.match(readFlags(dir).at(-1).why, /figure is USD 0.0500/);
  assert.equal(readUsage(dir).length, 2);
});

test("a 4xx answer holds nothing against the cap", async () => {
  globalThis.fetch = async () => new Response("{}", { status: 404 });
  await as(call);
  assert.equal(readUsage(dir)[0].costUsd, "unknown");
  assert.equal(spentUsd(readUsage(dir)), 0);
});

test("a cap file that differs from the order record is flagged", async () => {
  fs.writeFileSync(path.join(dir, "order-file", "order.json"),
    JSON.stringify([{ id: "o1", capUsd: 1 }]));
  assert.equal((await as(call)).status, 200);
  fs.writeFileSync(path.join(dir, "order-file", "order.json"),
    JSON.stringify([{ id: "o1", capUsd: 2 }]));
  assert.equal((await as(call)).status, 200);
  assert.match(readFlags(dir).at(-1).why, /record holds a figure of USD 2/);
});

test("4ys: a job whose order file holds no cap still runs", async () => {
  fs.rmSync(path.join(dir, "order-file"), { recursive: true });
  assert.equal((await as(call)).status, 200);
});

test("a free route and another host go straight through", async () => {
  const free = await gatedFetch("https://mf-gemini-relay.mubinflow."
    + "workers.dev/generativelanguage.googleapis.com/v1beta/models");
  assert.equal(free.status, 200);
  await gatedFetch("https://example.com/x", { method: "POST", body: "{}" });
  assert.equal(sent, 2);
  assert.equal(readUsage(dir).length, 0);
});

test("the usage file only grows", async () => {
  await as(call);
  const before = fs.readFileSync(path.join(dir, "usage.jsonl"), "utf8");
  await as(call);
  const after = fs.readFileSync(path.join(dir, "usage.jsonl"), "utf8");
  assert.ok(after.startsWith(before));
  // a pending line and its answer line for each of the two calls
  assert.equal(after.split("\n").filter(Boolean).length, 4);
  assert.equal(readUsage(dir).length, 2);
});

test("cached prompt tokens are priced at the cached row (4ly)", async () => {
  globalThis.fetch = async () => new Response(JSON.stringify({
    usageMetadata: { promptTokenCount: 1000, cachedContentTokenCount: 600,
      candidatesTokenCount: 100 } }),
  { status: 200, headers: { "content-type": "application/json" } });
  await as(() => call());
  const [l] = readUsage(dir);
  // 400 x 4 + 600 x 0.2 + 100 x 20 micros, rounded up
  assert.equal(l.costUsd, 0.003720);
});

// LEDGER 4md, 4mm: every paid call is metered, and logged before it
// is sent. No cap is set by this code; the lead writes the job's cap.
test("4md: a paid call is on file, as pending, before it is sent",
  async () => {
    let seen;
    globalThis.fetch = async () => {
      seen = readUsageRaw(dir);
      return new Response("{}", { status: 200 });
    };
    await as(call);
    assert.equal(seen.length, 1);
    assert.equal(seen[0].outcome, "pending");
    assert.equal(typeof seen[0].estimateUsd, "number");
    assert.equal(readUsageRaw(dir).length, 2);
  });

test("4md: every paid call that is sent leaves a line, whatever its "
  + "answer", async () => {
  for (const status of [200, 404, 500]) {
    globalThis.fetch = async () => new Response("{}", { status });
    await as(call);
  }
  globalThis.fetch = async () => { throw new Error("socket timed out"); };
  await assert.rejects(as(call), /timed out/);
  const lines = readUsage(dir);
  assert.equal(lines.length, 4);
  assert.ok(lines.every((l) => l.provider === "google" && l.callId));
  assert.equal(lines[3].outcome, "timeout");
});

// LEDGER 4li: the five pictures of our own site: a 3 USD cap, and a
// call that would take the job past it is refused and not sent.
test("4li, 4ys: a call passing a job's USD 3 is flagged, not stopped",
  async () => {
    writeCap(dir, 3);
    const line = (usd) => JSON.stringify({ job: "INT-test", provider:
      "google", model: "gemini-4-carbon", outcome: "ok", costUsd: usd,
      callId: `c-${usd}` });
    fs.writeFileSync(path.join(dir, "usage.jsonl"),
      `${line(2.98)}\n`);
    assert.equal(spentUsd(readUsage(dir)), 2.98);
    assert.equal((await as(call)).status, 200);
    assert.equal(sent, 1);
    assert.match(readFlags(dir).at(-1).why, /figure is USD 3.0000/);
    fs.writeFileSync(path.join(dir, "usage.jsonl"), `${line(0.5)}\n`);
    assert.equal((await as(call)).status, 200);
  });
