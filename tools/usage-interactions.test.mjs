process.env.MF_USAGE_SERVICE ??= 'seo-geo';
// The Interactions route is paid and metered, and a model alias reads
// its table row (w-meter-interactions).
import './lib/gate-testkit.mjs';
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, test } from "node:test";
import { fileStandIn, standInCalls } from "./lib/prompt-record-testkit.mjs";
import { priceRow, rowModel } from "./lib/usage-meter.mjs";
import { gatedFetch, readFlags, readUsage, readUsageRaw, withUsage,
  writeCap } from "./lib/usage.mjs";

const BASE = "https://mf-google-relay.mubinflow.workers.dev/"
  + "generativelanguage.googleapis.com/v1beta/";
const real = globalThis.fetch;
let root, dir, hits;
const run = (fn) => withUsage({ job: "INT-ix", step: "image",
  role: "ai-visibility", root }, fn);
const create = (extra = {}) => run(() => gatedFetch(`${BASE}interactions`,
  { method: "POST", body: JSON.stringify({ model: "models/"
    + "gemini-nano-banana-3", input: [{ type: "image", mime_type:
    "image/png", data: "x" }, { type: "text", text: "x".repeat(400) }],
  generation_config: { image_config: { image_size: "1K" } },
  ...extra }) }));
const answer = (json) => async () => { hits++;
  return new Response(JSON.stringify(json), { status: 200,
    headers: { "content-type": "application/json" } }); };
// the paid lines: the stand-in writer's two calls are setup, not spend
const paid = (all) => all.filter((l) => !l.standIn);
const lines = () => paid(readUsage(dir));

beforeEach(() => {
  hits = 0;
  root = fs.mkdtempSync(path.join(os.tmpdir(), "ix-"));
  dir = path.join(root, "internal", "INT-ix");
  fs.mkdirSync(dir, { recursive: true });
  writeCap(dir, 2);
  standInCalls(dir);
  // the two prompts these calls send, as the writer's records hold them
  for (const words of ["x".repeat(400), "a still life"]) {
    fileStandIn(words, "gemini-nano-banana-3");
  }
});
afterEach(() => { globalThis.fetch = real; });

test("a create on /interactions is paid and leaves lines", async () => {
  globalThis.fetch = answer({ id: "i1", status: "completed" });
  await create();
  const l = paid(readUsageRaw(dir));
  assert.equal(hits, 1);
  assert.equal(l.length, 2);
  assert.equal(l[0].outcome, "pending");
  assert.equal(l[1].provider, "google");
  assert.equal(l[1].model, "gemini-nano-banana-3");
  assert.equal(l[1].kind, "pictures");
});

test("the model prefix models/ is stripped from the body", async () => {
  globalThis.fetch = answer({ id: "i1" });
  await create({ model: "models/gemini-nano-banana-3" });
  assert.equal(lines()[0].model, "gemini-nano-banana-3");
});

test("gemini-nano-banana-3 has its own rows, as a picture", async () => {
  assert.equal(rowModel("gemini-nano-banana-3"), "gemini-nano-banana-3");
  for (const k of ["in", "out-image", "out-text"]) {
    assert.equal(priceRow(`google/gemini-nano-banana-3:${k}`).micros,
      priceRow(`google/nano-banana-3:${k}`).micros);
  }
  assert.equal(rowModel("gemini-4-neon"), "gemini-4-neon");
  globalThis.fetch = answer({ id: "i1" });
  await create();
  const l = lines()[0];
  assert.notEqual(l.basis, "no-row");
  assert.ok(l.priceRows.includes("google/gemini-nano-banana-3:out-image"));
  // 1220 in (image part + 400 chars/4 + ...) + 500 text + 1120 image
  const want = (1220 * 1.5 + 500 * 7.5 + 1120 * 30) / 1e6;
  assert.equal(l.estimateUsd, want);
  assert.notEqual(l.estimateUsd, 0.05);
  assert.equal(l.units.images, 1);
});

test("a google gemini-nano-banana-3 call is priced on generateContent",
  async () => {
  globalThis.fetch = answer({ usageMetadata: { promptTokenCount: 100,
    candidatesTokenCount: 1120, candidatesTokensDetails: [{
      modality: "IMAGE", tokenCount: 1120 }] } });
  await run(() => gatedFetch(`${BASE}models/gemini-nano-banana-3:`
    + "generateContent", { method: "POST", body: JSON.stringify({
    contents: [{ parts: [{ text: "a still life" }] }] }) }));
  const l = lines()[0];
  assert.ok(l.priceRows.includes(
    "google/gemini-nano-banana-3:out-image"));
  assert.notEqual(l.costUsd, "unknown");
  assert.equal(l.costUsd, (100 * 1.5 + 1120 * 30) / 1e6);
});

test("the answer's usage sets the cost, as media-gen reads it", async () => {
  globalThis.fetch = answer({ id: "i1", status: "completed", usage: {
    total_input_tokens: 100, total_output_tokens: 1140,
    total_thought_tokens: 50, output_tokens_by_modality: [
      { modality: "image", tokens: 1120 },
      { modality: "text", tokens: 20 }] } });
  await create();
  const l = lines()[0];
  const mic = (k) => priceRow(`google/gemini-nano-banana-3:${k}`).micros;
  const want = 100 * mic("in") + 1120 * mic("out-image")
    + 20 * mic("out-text") + 50 * mic("out-text");
  assert.equal(l.costUsd, want / 1e6);
  assert.equal(l.units.imageTokens, 1120);
  assert.equal(l.requestId, "i1");
});

test("an answer with no usage keeps the estimate", async () => {
  globalThis.fetch = answer({ id: "i2", status: "in_progress" });
  await create();
  const l = lines()[0];
  assert.notEqual(l.costUsd, "unknown");
  assert.equal(l.basis, "estimate");
  assert.ok(l.costUsd > 0);
});

test("polling and cancelling an interaction stay free", async () => {
  globalThis.fetch = answer({ id: "i1" });
  await run(() => gatedFetch(`${BASE}interactions/i1`));
  await run(() => gatedFetch(`${BASE}interactions/i1/cancel`,
    { method: "POST", body: "{}" }));
  assert.equal(hits, 2);
  assert.equal(lines().length, 0);
});

test("4ys: a create past the job's figure is flagged, not stopped",
  async () => {
    writeCap(dir, 0.01);
    globalThis.fetch = answer({ id: "i1" });
    await create();
    assert.match(readFlags(dir)[0].why, /figure is USD 0.0100/);
    assert.equal(lines().length, 1);
  });
