import test from "node:test";
import assert from "node:assert/strict";
import { estimateCall, isPaid, modelOf, priceRow, readAnswer,
  readRequest } from "./lib/usage-meter.mjs";

const req = (path, body) => readRequest(
  `https://api.anthropic.com${path}`, "POST", JSON.stringify(body));
const body = { model: "claude-sonnet-5-5", max_tokens: 1000,
  messages: [{ role: "user", content: "x".repeat(400) }] };

test("the Messages route is paid, the batch and count routes are not", () => {
  assert.equal(isPaid(req("/v1/messages", body)), true);
  assert.equal(isPaid(req("/v1/messages/batches", body)), false);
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

test("cache tokens and search tools have no row: cost unknown", () => {
  assert.equal(answer({ input_tokens: 1, output_tokens: 1,
    cache_read_input_tokens: 50 }).micros, null);
  assert.equal(answer({ input_tokens: 1, output_tokens: 1,
    server_tool_use: { web_search_requests: 2 } }).micros, null);
});
