process.env.MF_USAGE_SERVICE ??= 'seo-geo';
// The meter tells the truth (w-gemini-cache): cached tokens are
// priced and logged, a pending line is written before the call, a
// lost call is held at its full likely cost, and the cap holds
// against the worst case, not against a guess.
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, test } from "node:test";
import {
  gatedFetch, readUsage, readUsageRaw, spentUsd, UsageRefusal, withUsage,
  writeCap,
} from "./lib/usage.mjs";

const NEON = "https://mf-gemini-relay.mubinflow.workers.dev/"
  + "generativelanguage.googleapis.com/v1beta/models/"
  + "gemini-4-neon:generateContent";
const real = globalThis.fetch;
let root, dir;
const body = (max) => JSON.stringify({ contents: [{ parts: [{
  text: "x".repeat(400) }] }], generationConfig: { maxOutputTokens: max } });
const call = (max = 1000) => withUsage({ job: "INT-truth", step: "review",
  role: "marketing-analyst", use: "engine-measure", root },
() => gatedFetch(NEON, { method: "POST", body: body(max) }));
const answer = (usageMetadata, status = 200) => async () =>
  new Response(JSON.stringify({ usageMetadata }), { status,
    headers: { "content-type": "application/json" } });

beforeEach(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), "truth-"));
  dir = path.join(root, "internal", "INT-truth");
  fs.mkdirSync(dir, { recursive: true });
  writeCap(dir, 1);
});
afterEach(() => { globalThis.fetch = real; });

test("cached tokens are priced at the cached rate and logged", async () => {
  globalThis.fetch = answer({ promptTokenCount: 1000,
    cachedContentTokenCount: 800, candidatesTokenCount: 50,
    thoughtsTokenCount: 50 });
  await call();
  const [l] = readUsage(dir);
  assert.equal(l.units.cachedTokens, 800);
  assert.ok(l.priceRows.includes("google/gemini-4-neon:cached"));
  // 200 x 3 + 800 x 0.15 + 100 x 15 micros
  assert.equal(l.costUsd, (200 * 3 + 800 * 0.15 + 100 * 15) / 1e6);
});

test("a call that read nothing from the cache has no cached row",
  async () => {
    globalThis.fetch = answer({ promptTokenCount: 1000,
      candidatesTokenCount: 50 });
    await call();
    const [l] = readUsage(dir);
    assert.equal(l.units.cachedTokens, undefined);
    assert.ok(!l.priceRows.includes("google/gemini-4-neon:cached"));
  });

test("tool-use prompt tokens are counted as input", async () => {
  globalThis.fetch = answer({ promptTokenCount: 1000,
    toolUsePromptTokenCount: 500, candidatesTokenCount: 10 });
  await call();
  const [l] = readUsage(dir);
  assert.equal(l.units.tokensIn, 1500);
  assert.equal(l.costUsd, (1500 * 3 + 10 * 15) / 1e6);
});

test("a pending line is on disk before the call is sent", async () => {
  let seen;
  globalThis.fetch = async () => {
    seen = readUsageRaw(dir);
    return answer({ promptTokenCount: 10, candidatesTokenCount: 1 })();
  };
  await call();
  assert.equal(seen.length, 1);
  assert.equal(seen[0].outcome, "pending");
  const raw = readUsageRaw(dir);
  assert.equal(raw.length, 2);
  assert.equal(raw[1].callId, raw[0].callId);
  assert.equal(readUsage(dir).length, 1);
});

test("a killed run leaves a pending line held at its worst case",
  async () => {
    // the send itself says it was reached: no clock is waited on
    const reached = new Promise((sent) => { globalThis.fetch = () => {
      sent(); return new Promise(() => {}); }; });
    void call(2000);
    await reached;
    const lines = readUsage(dir);
    assert.equal(lines.length, 1);
    assert.equal(lines[0].outcome, "pending");
    assert.equal(spentUsd(lines), (100 * 3 + 2000 * 15) / 1e6);
  });

test("a 524 and a 5xx are held at the full likely cost", async () => {
  for (const status of [524, 502]) {
    globalThis.fetch = answer({}, status);
    await call(2000);
  }
  for (const l of readUsage(dir)) {
    assert.equal(l.costUsd, (100 * 3 + 2000 * 15) / 1e6);
    assert.equal(l.basis, "likely-full");
  }
});

test("a call whose worst case passes the cap is refused unsent",
  async () => {
    writeCap(dir, 0.2);
    let sent = 0;
    globalThis.fetch = async () => { sent++; return answer({})(); };
    // 100 tokens in, 14 000 out: expected ~0.03, worst 0.21
    await assert.rejects(call(14_000), UsageRefusal);
    assert.equal(sent, 0);
    await call(10_000);
    assert.equal(sent, 1);
  });

test("a call with no output limit is held at the model's ceiling",
  async () => {
    writeCap(dir, 0.5);
    globalThis.fetch = answer({});
    const bare = withUsage({ job: "INT-truth", step: "s",
      role: "marketing-analyst", use: "engine-measure", root }, () =>
      gatedFetch(NEON, { method: "POST", body: JSON.stringify({
        contents: [{ parts: [{ text: "hi" }] }] }) }));
    await assert.rejects(bare, /may cost up to/);
  });
