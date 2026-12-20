// LEDGER 4ty and the lead's ruling: the client's chat is not held, and
// its Opus review is wired but off until the owner's hold (4ua) lifts.
import test from "node:test";
import assert from "node:assert/strict";
import { chatSession } from "./lib/gen-loop-chat.mjs";
import { withUsage } from "./lib/usage.mjs";
import { config } from "./lib/gen-loop-testkit.mjs";

const END = { reason: "finished", turns: 1, costMicros: 1000,
  usage: { inputTokens: 1, outputTokens: 1, cachedTokens: 0 } };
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
    return { text: JSON.stringify(o.adj ?? { adjustments: [], checked: [
      { segment: "support/bar", reason: "read" }] }), costUsd: 0.01,
    model: a.model }; };
  const s = chatSession(inner(log, says), { services: ["support"],
    config: config(held), ask, gate: o.gate,
    onRecord: (r) => log.rec.push(r) });
  const end = await withUsage({ job: "J", step: "chat", role: "am" },
    () => s.run({ first: "hello", model: "x",
      emit: (e) => log.said.push(e.text) }));
  return { log, end };
}

test("under the hold the reply is live: Sonnet, segments, no review",
  async () => {
    const { log, end } = await go(true);
    assert.deepEqual(log.runs.map((r) => r.model), ["claude-sonnet-5-5"]);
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
    assert.deepEqual(log.ask, ["claude-opus-5-5"]);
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
