// LEDGER 4ty and the lead's ruling: the client's chat is not held, and
// its Opus review is wired but off until the owner's hold (4ua) lifts.
import test from "node:test";
import assert from "node:assert/strict";
import { chatAsk, chatSession } from "./lib/gen-loop-chat.mjs";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { withUsage } from "./lib/usage.mjs";
import { config } from "./lib/gen-loop-testkit.mjs";

const folder = () => fs.mkdtempSync(path.join(os.tmpdir(), "chat-"));
const END = { reason: "finished", turns: 1, costMicros: 1000,
  usage: { inputTokens: 1, outputTokens: 1, cachedTokens: 0 } };
const TAKEN = (a) => ({ text:
  '{"settled":true,"words":"I accept it."}', costUsd: 0, model: a.model });
const block = (o) => `reply 2\n\`\`\`outcomes\n${JSON.stringify(o)}\n\`\`\``;

function inner(log, says) {
  let n = 0;
  return { run: async (r) => { n += 1;
    log.runs.push({ model: r.model, first: r.first });
    r.emit({ kind: "message", text: says[n - 1] ?? `reply ${n}` });
    return END; } };
}

async function go(held, o = {}, says = []) {
  const log = { runs: [], said: [], ask: [], rec: [] };
  const ask = async (a) => { log.ask.push(a.model);
    if (a.system.startsWith("Confirm or not")) return TAKEN(a);
    return { text: JSON.stringify(o.adj ?? { adjustments: [], checked: [
      { segment: "support/bar", reason: "read" }] }), costUsd: 0.01,
    model: a.model }; };
  const s = chatSession(inner(log, says), { services: ["support"],
    config: config(held), ask, gate: o.gate,
    onRecord: (r) => log.rec.push(r) });
  const end = await withUsage({ job: "J", step: "chat", role: "am",
    dir: folder(), message: "m1" },
    () => s.run({ first: "hello", model: "x",
      emit: (e) => log.said.push(e.text) }));
  return { log, end };
}

test("under the hold the reply is live: Sonnet, segments, no review",
  async () => {
    const { log, end } = await go(true);
    assert.deepEqual(log.runs.map((r) => r.model), ["claude-sonnet-5-6"]);
    assert.match(log.runs[0].first, /segment support\/bar/);
    assert.deepEqual(log.said, ["reply 1"]);
    assert.deepEqual(log.ask, []);
    assert.equal(end.loop.status, "chat-draft");
    assert.match(end.loop.note, /4ua/);
    assert.equal(log.rec.length, 1);
  });

test("hold lifted, nothing to adjust: Opus reviews, one run, final",
  async () => {
    const { log, end } = await go(false);
    assert.deepEqual(log.ask, ["claude-opus-5-6"]);
    assert.equal(log.runs.length, 1);
    assert.deepEqual(log.said, ["reply 1"]);
    assert.equal(end.loop.status, "final");
  });

test("hold lifted, adjustments: a second run is the final reply",
  async () => {
    const adj = { adjustments: [{ what: "shorter", where: "all",
      rule: "support/bar" }] };
    const out = block({ outcomes: [{ index: 0, status: "applied" }] });
    const { log, end } = await go(false, { adj }, ["reply 1", out]);
    assert.equal(log.runs.length, 2);
    assert.deepEqual(log.said, ["reply 2"]);
    assert.equal(end.loop.adjustments[0].outcome, "applied");
  });

test("the owner-terms gate sends a reply back once, even held",
  async () => {
    let n = 0;
    const gate = (t) => (n++ === 0 ? ["uses a banned term"] : []);
    const out = block({ outcomes: [{ index: 0, status: "applied" }] });
    const { log, end } = await go(true, { gate }, ["bad", out]);
    assert.equal(log.runs.length, 2);
    assert.deepEqual(log.said, ["reply 2"]);
    assert.equal(end.loop.adjustments[0].rule, "owner-terms gate");
  });

test("a reply the gate refuses twice is not said", async () => {
  const gate = () => ["still banned"];
  const out = block({ outcomes: [{ index: 0, status: "refused",
    reason: "x" }] });
  const { log, end } = await go(true, { gate }, ["bad", out]);
  assert.equal(end.reason, "error");
  assert.deepEqual(log.said, []);
});

function asker(held, o = {}) {
  const log = { asks: [], reviews: [], rec: [] };
  const base = async (a) => { log.asks.push(a.model);
    return { text: o.texts?.[log.asks.length - 1] ?? "answer", costUsd: 0 }; };
  const review = async (a) => { log.reviews.push(a.model);
    if (a.system.startsWith("Confirm or not")) return TAKEN(a);
    return { text: JSON.stringify(o.adj ?? { adjustments: [], checked: [
      { segment: "support/bar", reason: "read" }] }), costUsd: 0.01 }; };
  const ask = chatAsk(base, { services: ["support"], config: config(held),
    ask: review, gate: o.gate, usage: { dir: folder() },
    onRecord: (r) => log.rec.push(r) });
  return { log, ask };
}

test("a talk to the client: Sonnet answers, not held, no review", async () => {
  const { log, ask } = asker(true);
  const r = await ask({ model: "x", system: "s", task: "t" });
  assert.equal(r.text, "answer");
  assert.deepEqual(log.asks, ["claude-sonnet-5-6"]);
  assert.deepEqual(log.reviews, []);
  assert.equal(log.rec[0].status, "chat-draft");
});

test("a talk, hold lifted: Opus reviews and an adjustment is applied",
  async () => {
    const adj = { adjustments: [{ what: "w", where: "a", rule: "r" }] };
    const { log, ask } = asker(false, { adj, texts: ["first", "second"] });
    const r = await ask({ model: "x", system: "s", task: "t" });
    assert.equal(r.text, "second");
    // the review, then the reviewer's reading of the changed answer
    assert.deepEqual(log.reviews, ["claude-opus-5-6", "claude-opus-5-6"]);
    assert.equal(log.rec[0].status, "final");
  });

test("a talk the owner-terms gate refuses twice is not returned",
  async () => {
    const { ask } = asker(true, { gate: () => ["banned"] });
    await assert.rejects(() => ask({ model: "x", system: "s",
      task: "t" }), /refused the answer again/);
  });

test("a chat ask under a job that names one service runs", async () => {
  const ask = chatAsk(async (a) => ({ text: a.system?.startsWith(
    "Review this") ? '{"adjustments":[],"checked":[]}' : "the answer",
  costUsd: 0, model: a.model }), { ask: async () => ({
    text: '{"adjustments":[],"checked":[]}', costUsd: 0 }),
  config: config(true), usage: { service: "website" } });
  const r = await ask({ task: "a question" });
  assert.equal(r.text, "the answer");
});
