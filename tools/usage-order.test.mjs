process.env.MF_USAGE_SERVICE ??= 'seo-geo';
// A metered call carries its order id (LEDGER 4la, 4lt): a job belongs
// to one order, a kind says what the call was for.
import assert from "node:assert/strict";
import { plantBrief } from "./lib/brief-fixture.mjs";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, test } from "node:test";
import {
  gatedFetch, ORDER_ID, readOrderId, readUsage, UsageRefusal, withUsage,
  writeCap,
} from "./lib/usage.mjs";
import { kindOf } from "./lib/usage-kind.mjs";

const URL_G = "https://mf-gemini-relay.mubinflow.workers.dev/"
  + "generativelanguage.googleapis.com/v1beta/models/"
  + "gemini-4-carbon:generateContent";
const real = globalThis.fetch;
let root, dir, sent;
const call = () => gatedFetch(URL_G, { method: "POST",
  body: JSON.stringify({ contents: [{ parts: [{ text: "hi" }] }],
    generationConfig: { maxOutputTokens: 1000 } }) });
const as = (fn, over = {}) => withUsage({ job: "INT-test", step: "review",
  role: "marketing-analyst", use: "engine-measure", root, ...over }, fn);

beforeEach(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), "usage-order-"));
  plantBrief(root, "acme-site");
  dir = path.join(root, "internal", "INT-test");
  fs.mkdirSync(dir, { recursive: true });
  writeCap(dir, 1);
  sent = 0;
  globalThis.fetch = async () => {
    sent++;
    return new Response(JSON.stringify({ responseId: "r1",
      usageMetadata: { promptTokenCount: 100, candidatesTokenCount: 10 } }),
    { status: 200, headers: { "content-type": "application/json" } });
  };
});
afterEach(() => { globalThis.fetch = real; });

test("a call under an order records the order id and its kind", async () => {
  await as(call, { order: "acme-site" });
  const [l] = readUsage(dir);
  assert.equal(l.order, "acme-site");
  assert.equal(l.kind, "models");
  assert.equal(readOrderId(dir), "acme-site");
});

test("a later call of the job carries the same order", async () => {
  await as(call, { order: "acme-site" });
  await as(call);
  assert.deepEqual(readUsage(dir).map((l) => l.order),
    ["acme-site", "acme-site"]);
});

test("a call with no order is recorded as unassigned, not hidden",
  async () => {
    await as(call);
    assert.equal(readUsage(dir)[0].order, null);
  });

test("a job belongs to one order: a second order is refused unsent",
  async () => {
    await as(call, { order: "acme-site" });
    await assert.rejects(as(call, { order: "bolt-site" }), UsageRefusal);
    assert.equal(sent, 1);
    assert.equal(readUsage(dir).length, 1);
  });

test("a bad order id is refused unsent", async () => {
  await assert.rejects(as(call, { order: "Acme Site" }), /not an order id/);
  assert.equal(sent, 0);
});

test("the order id pattern is the contract's", () => {
  const src = fs.readFileSync(path.join(import.meta.dirname, "..",
    "packages/contract/src/marketing-order-id.ts"), "utf8");
  const m = /MarketingOrderId = z\.string\(\)\s*\.regex\((\/.*\/)\)/
    .exec(src);
  assert.equal(m?.[1], String(ORDER_ID));
});

test("a call is sorted into its kind", () => {
  const k = (provider, model) => kindOf({ provider, model });
  assert.equal(k("google", "gemini-4-carbon"), "models");
  assert.equal(k("google", "nano-banana-3"), "pictures");
  assert.equal(k("higgsfield", "alibaba/happy-wan/text-to-video"),
    "video");
  assert.equal(k("higgsfield", "muse_video_2_0"), "video");
  assert.equal(k("google", "gemini-nano-banana-3"), "pictures");
  assert.equal(k("elevenlabs", "eleven_v4"), "voice");
  assert.equal(k("runpod", "pod"), "hosting");
  assert.equal(k("higgsfield", "something-new"), "other");
});
