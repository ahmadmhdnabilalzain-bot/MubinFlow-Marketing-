process.env.MF_USAGE_SERVICE ??= 'seo-geo';
import test from "node:test";
import { plantBrief } from "./lib/brief-fixture.mjs";
import assert from "node:assert/strict";
import { estimateCall, isPaid, modelOf, priceRow, readAnswer,
  readRequest } from "./lib/usage-meter.mjs";

const req = (path, body) => readRequest(
  `https://api.anthropic.com${path}`, "POST", JSON.stringify(body));
const body = { model: "claude-sonnet-5-5", max_tokens: 1000,
  messages: [{ role: "user", content: "x".repeat(400) }] };

test("the Messages route and a batch submission are paid, count is not", () => {
  assert.equal(isPaid(req("/v1/messages", body)), true);
  assert.equal(isPaid(req("/v1/messages/batches", body)), true);
  assert.equal(isPaid(req("/v1/messages/count_tokens", body)), false);
});

test("a call is held at its prompt plus max_tokens, at the table", () => {
  const r = req("/v1/messages", body);
  assert.equal(modelOf(r), "claude-sonnet-5-5");
  const e = estimateCall(r);
  const p = (k) => priceRow(k).micros;
  assert.equal(e.micros, 101 * p("anthropic/claude-sonnet-5-5:in")
    + 1000 * p("anthropic/claude-sonnet-5-5:out"));
  assert.equal(e.basis, "estimate");
});

test("an unknown model has no row, so the estimate is unknown", () => {
  const e = estimateCall(req("/v1/messages", { ...body, model: "zz" }));
  assert.equal(e.micros, null);
  assert.equal(e.basis, "no-row");
});

const answer = (usage) => readAnswer(req("/v1/messages", body),
  estimateCall(req("/v1/messages", body)), 200,
  { "content-type": "application/json" },
  Buffer.from(JSON.stringify({ id: "msg_1", model: body.model,
    usage })));

test("the answer's usage prices the call", () => {
  const a = answer({ input_tokens: 1000, output_tokens: 200 });
  assert.equal(a.micros, 1000 * 2 + 200 * 10);
  assert.equal(a.requestId, "msg_1");
});

test("cache reads and writes are priced at their rows", () => {
  const a = answer({ input_tokens: 1000, output_tokens: 200,
    cache_read_input_tokens: 5000, cache_creation_input_tokens: 400 });
  assert.equal(a.micros, 1000 * 2 + 200 * 10 + 5000 * 0.2 + 400 * 2.5);
  assert.equal(a.units.cacheTokens, 5400);
});

test("a cache write split by lifetime uses both write rows", () => {
  const a = answer({ input_tokens: 0, output_tokens: 0,
    cache_creation: { ephemeral_5m_input_tokens: 100,
      ephemeral_1h_input_tokens: 100 } });
  assert.equal(a.micros, 100 * 2.5 + 100 * 4);
});

test("web search is USD 10 per 1,000 on top of the tokens", () => {
  const a = answer({ input_tokens: 100, output_tokens: 0,
    server_tool_use: { web_search_requests: 2 } });
  assert.equal(a.micros, 100 * 2 + 2 * 10_000);
  assert.equal(a.units.searches, 2);
});

test("an unpriced model gives an unknown cost, not zero", () => {
  const r = req("/v1/messages", body);
  const a = readAnswer(r, estimateCall(r), 200,
    { "content-type": "application/json" }, Buffer.from(JSON.stringify(
      { id: "m", model: "zz", usage: { input_tokens: 5,
        output_tokens: 5 } })));
  assert.equal(a.micros, null);
});

const results = (rows) => rows.map((m) => JSON.stringify({
  custom_id: "step", result: { type: "succeeded", message: m } }))
  .join("\n");
const getRes = () => readRequest("https://api.anthropic.com/v1/messages"
  + "/batches/msgbatch_a1/results", "GET", undefined);

test("batch results are paid, the batch status is not", () => {
  assert.equal(isPaid(getRes()), true);
  assert.equal(isPaid(readRequest("https://api.anthropic.com/v1/"
    + "messages/batches/msgbatch_a1", "GET")), false);
  assert.equal(modelOf(getRes()), "batch");
});

test("batch results are priced at the half-rate rows", () => {
  const r = getRes();
  const text = results([{ model: "claude-sonnet-5-5", usage: {
    input_tokens: 1000, output_tokens: 200 } }]);
  const a = readAnswer(r, estimateCall(r), 200,
    { "content-type": "application/x-jsonl" }, Buffer.from(text));
  assert.equal(a.micros, 1000 * 1 + 200 * 5);
  assert.equal(a.model, "claude-sonnet-5-5");
});

// This test once expected "unknown". The vendor's price page says
// cache multipliers stack with the Batch API discount (read 2026-12-23,
// https://platform.claude.com/docs/en/about-claude/pricing), so a
// batch's cache tokens have a price: their row at the batch rate.
test("a batch result that used the cache is priced at half rate", () => {
  const r = getRes();
  const text = results([{ model: "claude-sonnet-5-5", usage: {
    input_tokens: 10, output_tokens: 20, cache_read_input_tokens: 1000,
    cache_creation_input_tokens: 500, cache_creation: {
      ephemeral_5m_input_tokens: 300,
      ephemeral_1h_input_tokens: 200 } } }]);
  const a = readAnswer(r, estimateCall(r), 200,
    { "content-type": "application/x-jsonl" }, Buffer.from(text));
  const p = (k) => priceRow(`anthropic/claude-sonnet-5-5:${k}`).micros;
  assert.equal(a.micros, 10 * p("batch-in") + 20 * p("batch-out")
    + (1000 * p("cache-read") + 300 * p("cache-write-5m")
      + 200 * p("cache-write-1h")) * 0.5);
  assert.deepEqual(a.units, { tokensIn: 1510, tokensOut: 20,
    cacheTokens: 1500, cacheRead: 1000, cacheWrite: 500 });
});

test("an answer's input tokens include the cached ones", () => {
  const r = req("/v1/messages", { model: "claude-sonnet-5-5",
    max_tokens: 100, messages: [] });
  const a = readAnswer(r, estimateCall(r), 200,
    { "content-type": "application/json" }, Buffer.from(JSON.stringify({
      usage: { input_tokens: 10, output_tokens: 1,
        cache_read_input_tokens: 90,
        cache_creation_input_tokens: 100 } })));
  assert.equal(a.units.tokensIn, 200);
});

test("the gateway files a batch's results with model and cost",
  async () => {
  const fs = await import("node:fs");
  const os = await import("node:os");
  const path = await import("node:path");
  const { gatedFetch, withUsage, readUsage, writeCap } = await import(
    "./lib/usage.mjs");
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "batch-"));
  const dir = path.join(root, "internal", "INT-batch");
  fs.mkdirSync(dir, { recursive: true });
  plantBrief(root, "o-1");
  writeCap(dir, 1);
  const real = globalThis.fetch;
  globalThis.fetch = async () => new Response(results([{
    model: "claude-opus-5-5", usage: { input_tokens: 2000,
      output_tokens: 100 } }]), { status: 200,
  headers: { "content-type": "application/x-jsonl" } });
  try {
    await withUsage({ job: "INT-batch", step: "batch", role: "copywriter", root,
      order: "o-1" }, () => gatedFetch("https://api.anthropic.com/v1/"
      + "messages/batches/msgbatch_a1/results"));
  } finally { globalThis.fetch = real; }
  const [l] = readUsage(dir);
  assert.equal(l.model, "claude-opus-5-5");
  assert.equal(l.costUsd, (2000 * 2 + 100 * 10) / 1e6);
  assert.equal(l.order, "o-1");
});

test("a batch submission is held at half price, cost read at results", () => {
  const one = { model: "claude-sonnet-5-5", max_tokens: 1000, messages: [
    { role: "user", content: "x".repeat(400) }] };
  const r = req("/v1/messages/batches", { requests: [
    { custom_id: "a", params: one }, { custom_id: "b", params: one }] });
  assert.equal(modelOf(r), "claude-sonnet-5-5");
  const e = estimateCall(r);
  const p = (k) => priceRow(k).micros;
  assert.equal(e.micros, 0.5 * 2 * (101 * p("anthropic/claude-sonnet-5-5:in")
    + 1000 * p("anthropic/claude-sonnet-5-5:out")));
  const a = readAnswer(r, e, 200, { "content-type": "application/json" },
    Buffer.from(JSON.stringify({ id: "msgbatch_a1" })));
  assert.equal(a.micros, 0);
  assert.equal(a.basis, "batch-submitted");
});
