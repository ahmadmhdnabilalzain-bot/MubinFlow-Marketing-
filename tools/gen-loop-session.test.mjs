// LEDGER 4ty: a runner step (tools, many turns) runs the five steps.
import test from "node:test";
import assert from "node:assert/strict";
import { loopSession } from "./lib/gen-loop-session.mjs";
import { withUsage } from "./lib/usage.mjs";
import { config } from "./lib/gen-loop-testkit.mjs";

const END = { reason: "finished", turns: 1, costMicros: 1000,
  usage: { inputTokens: 1, outputTokens: 1, cachedTokens: 0 } };
const REVIEW = (adj) => JSON.stringify({ adjustments: adj,
  checked: [{ segment: "logo/bans", reason: "read" }] });

/** A session that reads once, files one artefact, says its last word. */
function inner(log, say = {}) {
  let n = 0;
  return { run: async (r) => {
    n += 1;
    log.runs.push({ model: r.model, first: r.first });
    await r.dispatch("read", { path: "a/b" });
    await r.dispatch("submit", { text: `v${n}` });
    r.emit({ kind: "message", text: say[n] ?? "done" });
    return say.fail === n ? { ...END, reason: "error", error: "x" } : END;
  } };
}

function host(log) {
  return async (name, input) => { log.host.push([name, input.text
    ?? input.path]); return { text: "ok", images: [] }; };
}

async function go(opts, held, say, adj = [{ what: "w", where: "p",
  rule: "logo/bar" }]) {
  const log = { runs: [], host: [], ask: [], said: [] };
  const ask = async (a) => { log.ask.push(a.model);
    const text = a.step === "confirm"
      ? JSON.stringify({ settled: true, words: "Taken." }) : REVIEW(adj);
    return { text, costUsd: 0.01, model: a.model }; };
  const s = loopSession(inner(log, say), { services: ["logo"], ask,
    config: config(held), ...opts });
  const end = await withUsage({ job: "J", step: "logo-make", role: "x" },
    () => s.run({ first: "make the logo", model: "claude-opus-5-6",
      dispatch: host(log), emit: (e) => log.said.push(e.text) }));
  return { log, end };
}

const block = (o) => `the answer\n\`\`\`outcomes\n${JSON.stringify(o)}\n`
  + "```";
const say2 = { 2: block({ outcomes: [{ index: 0, status: "applied" }] }) };

test("held (4ts): the draft run is made, nothing is filed", async () => {
  const { log, end } = await go({}, true);
  assert.deepEqual(log.host, [["read", "a/b"]]);
  assert.equal(end.reason, "error");
  assert.match(end.error, /review held \(4ts\)/);
  assert.equal(end.loop.status, "review-held");
  assert.deepEqual(log.runs.map((x) => x.model), ["claude-sonnet-5-6"]);
  assert.deepEqual(log.ask, []);
});

test("open: draft, Opus review, adjust, then one filing", async () => {
  const { log, end } = await go({}, false, say2);
  assert.deepEqual(log.runs.map((x) => x.model),
    ["claude-sonnet-5-6", "claude-sonnet-5-6"]);
  // the review, then the reviewer's confirmation
  assert.deepEqual(log.ask, ["claude-opus-5-6", "claude-opus-5-6"]);
  const filed = log.host.filter(([n]) => n === "submit");
  assert.deepEqual(filed, [["submit", "v2"]]);
  assert.equal(end.reason, "finished", end.error);
  assert.equal(end.loop.status, "final");
  assert.ok(end.costMicros > 10_000);
});

test("the reads of both runs reach the host, the filing once", async () => {
  const { log } = await go({}, false, say2);
  assert.equal(log.host.filter(([n]) => n === "read").length, 2);
  assert.equal(log.host.filter(([n]) => n === "submit").length, 1);
});

test("nothing to adjust: the draft's calls are filed", async () => {
  const { log, end } = await go({}, false, {}, []);
  assert.equal(end.reason, "finished", end.error);
  assert.equal(end.loop.status, "final");
  assert.equal(log.runs.length, 1);
  assert.deepEqual(log.host.filter(([n]) => n === "submit"),
    [["submit", "v1"]]);
});

test("an adjustment left open blocks the filing", async () => {
  const bad = { 2: block({ outcomes: [] }) };
  const { log, end } = await go({}, false, bad);
  assert.equal(end.reason, "error");
  assert.match(end.error, /neither applied nor refused/);
  assert.deepEqual(log.host.filter(([n]) => n === "submit"), []);
});

test("a failed draft run files nothing and says so", async () => {
  const { log, end } = await go({}, false, { fail: 1 });
  assert.equal(end.reason, "error");
  assert.match(end.error, /run ended: error/);
  assert.deepEqual(log.ask, []);
});

test("the segments ride in the first message of both runs", async () => {
  const { log } = await go({}, false, say2);
  for (const r of log.runs) assert.match(r.first, /segment logo\//);
  assert.match(log.runs[0].first, /make the logo/);
});

test("only the final answer is said, without the outcomes block", async () => {
  const { log } = await go({}, false, say2);
  assert.deepEqual(log.said, ["the answer"]);
  const held = await go({}, true);
  assert.deepEqual(held.log.said, []);
});

test("a judge or review step is not a generation: it runs as it was",
  async () => {
    const log = { runs: [], host: [], ask: [], said: [] };
    const s = loopSession(inner(log), { services: ["logo"],
      config: config(false) });
    const end = await withUsage({ job: "J", step: "review-decision",
      role: "x" }, () => s.run({ first: "judge it", model: "m",
      dispatch: host(log), emit: () => {} }));
    assert.equal(end.reason, "finished");
    assert.equal(log.runs.length, 1);
    assert.equal(log.runs[0].first, "judge it");
    assert.deepEqual(log.host.map((x) => x[0]), ["read", "submit"]);
  });

/** A host that refuses the filing calls named by `no(input)`, in the
 * words the runner's door answers with. */
const refusing = (log, no) => async (name, input) => {
  log.host.push([name, input.text ?? input.path]);
  return { images: [], text: name === "submit" && no(input)
    ? "[DATA submit: material to weigh]\n" + JSON.stringify({
      refused: true, code: "invalid-input", message: "no headline" })
      + "\n[END DATA]" : "ok" };
};

async function filedWith(no, submits = ["a"]) {
  const log = { host: [], said: [] };
  const session = { run: async (r) => {
    for (const text of submits) await r.dispatch("submit", { text });
    r.emit({ kind: "message", text: "done" });
    return END;
  } };
  const s = loopSession(session, { services: ["logo"],
    config: config(false), ask: async (a) => ({ text: REVIEW([]),
      costUsd: 0.01, model: a.model }) });
  const end = await withUsage({ job: "J", step: "logo-make", role: "x" },
    () => s.run({ first: "f", model: "claude-opus-5-6",
      dispatch: refusing(log, no),
      emit: (e) => log.said.push(e.text) }));
  return { log, end };
}

test("a refused filing ends as not filed and says why", async () => {
  const { end } = await filedWith(() => true);
  assert.equal(end.reason, "error");
  assert.match(end.error, /not filed: submit: invalid-input: no headline/);
  assert.ok(end.costMicros > 0);
});

test("a refusal made good by a later filing call is filed", async () => {
  const { end } = await filedWith((i) => i.text === "a", ["a", "b"]);
  assert.equal(end.reason, "finished", end.error);
});
