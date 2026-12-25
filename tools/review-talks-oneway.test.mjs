// Four one-way roads the reviewers found: a fault was said and nobody
// read the answer. Each is one talk now, from the judge's own words to
// its own confirmation, or a manager's ruling.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { chatAsk, chatSession } from "./lib/gen-loop-chat.mjs";
import { generate } from "./lib/gen-loop.mjs";
import { config, fakeModel, job } from "./lib/gen-loop-testkit.mjs";
import { openGate } from "./lib/pre-make.mjs";
import { unnamedProblem } from "./lib/call-name.mjs";
import { upSeats } from "./lib/judge-talk.mjs";
import { withUsage } from "./lib/usage.mjs";
import { fileBeat as templatesFile } from "./templates-beat.mjs";
import { fileBeat as interfaceFile } from "./interface-beat.mjs";

const FAULT = { what: "the handle is bent", where: "left", rule: "bar" };
const kinds = (t) => t.turns.map((x) => x.kind);
const yes = JSON.stringify({ settled: true, words: "Mended." });
const no = JSON.stringify({ settled: false, words: "Still bent." });
const STOP = '{"proceed":false,"words":"Send it to our own team."}';
const judged = (c) => c.task.includes("--- the made thing ---");
const review = (c, faults) => JSON.stringify({ adjustments: faults,
  checked: c.segments.map((s) => ({ segment: s.id, reason: "read" })) });

/** A made picture the judge faults, then reads again with `confirm`. */
async function make(confirm, rule = () => STOP, log = []) {
  const renders = [];
  let part;
  const model = fakeModel({ confirm, rule,
    review: (c) => review(c, judged(c) ? [FAULT] : []),
    adjust: () => JSON.stringify({ outcomes: [{ index: 0,
      status: "applied", reason: "straightened" }], text: "draft v2" }) },
  log);
  const run = generate(job({ kind: "picture", madeBy: "gateway",
    premakeConfig: openGate() }), { config: config(false), model,
    part: { save: (p) => { part = structuredClone(p); }, done: () => {} },
    render: async () => { renders.push(1); return { content: "made",
      model: "m", files: [{ name: "x.png", bytes: Buffer.from("x") }] }; } });
  return { run, renders, log, saved: () => part };
}

test("B: the judge reads the new make with its points and confirms",
  async () => {
    const m = await make(() => yes);
    const { record } = await m.run;
    const [t] = record.talks;
    assert.equal(t.channel, "make-judge");
    assert.equal(t.question, "the handle is bent");
    assert.deepEqual(kinds(t), ["ask", "answer", "confirm"]);
    assert.match(t.turns[1].text, /straightened/);
    const read = m.log.find((c) => c.step === "confirm");
    assert.match(read.task, /the handle is bent/);
    assert.equal(read.files.length, 1);
    assert.equal(m.renders.length, 2);
  });

test("B: three rounds, never a third make, then the manager rules",
  async () => {
    const m = await make(() => no);
    await assert.rejects(m.run, /made 2 times.*Still bent/);
    const [t] = m.saved().record.talks;
    assert.equal(kinds(t).filter((k) => k === "again").length, 3);
    assert.ok(kinds(t).includes("ruling"));
    assert.equal(t.state, "confirmed");
    assert.equal(m.renders.length, 2);
  });

test("B: a ruling to proceed keeps the made thing", async () => {
  const m = await make(() => no,
    () => '{"proceed":true,"words":"Use it."}');
  assert.equal((await m.run).content, "made");
});

test("B: a silent judge is asked twice more, then a loud stop",
  async () => {
    const log = [];
    const m = await make(() => '{"settled":true,"words":""}', undefined,
      log);
    await assert.rejects(m.run, /confirmation/);
    assert.equal(log.filter((c) => c.step === "confirm").length, 3);
  });

const END = { reason: "finished", turns: 1, costMicros: 1,
  usage: { inputTokens: 1, outputTokens: 1, cachedTokens: 0 } };
const out = (n) => `reply ${n}\n\`\`\`outcomes\n{"outcomes":[{"index":0,`
  + '"status":"applied","reason":"shortened"}]}\n```';
const ADJ = [{ what: "shorter", where: "all", rule: "support/bar" }];

/** A chat with the hold lifted; `reads` are the reviewer's verdicts. */
async function chat(reads) {
  const log = { said: [], asks: [], rec: [] };
  let n = 0;
  let r = 0;
  const inner = { run: async (q) => { n += 1;
    q.emit({ kind: "message", text: n === 1 ? "reply 1" : out(n) });
    return END; } };
  const ask = async (a) => {
    assert.equal(unnamedProblem(a), null);
    log.asks.push(a);
    let text = review({ segments: [{ id: "support/bar" }] }, ADJ);
    if (a.system.startsWith("Confirm or not")) text = reads[r++] ?? no;
    else if (a.system.startsWith("Rule on")) text = "Say it in one line.";
    else if (a.system.startsWith("Say in one line")) text = "I have it.";
    return { text, costUsd: 0.01, model: a.model };
  };
  const s = chatSession(inner, { services: ["support"], ask,
    config: config(false), onRecord: (x) => log.rec.push(x) });
  await withUsage({ job: "J", step: "chat", role: "account-manager" },
    () => s.run({ first: "hello", model: "x",
      emit: (e) => log.said.push(e.text) }));
  return { log, runs: n };
}

test("A: the reviewer confirms the adjusted reply before it is sent",
  async () => {
    const { log, runs } = await chat([yes]);
    assert.deepEqual(log.said, ["reply 2"]);
    assert.equal(runs, 2);
    const [t] = log.rec[0].talks;
    assert.equal(t.channel, "chat-reply");
    assert.deepEqual(kinds(t), ["ask", "answer", "confirm"]);
  });

test("A: two rounds, then the manager rules and the ruling is sent",
  async () => {
    const { log, runs } = await chat([no, no]);
    const [t] = log.rec[0].talks;
    assert.equal(kinds(t).filter((k) => k === "again").length, 2);
    assert.ok(kinds(t).includes("ruling"));
    assert.equal(t.state, "confirmed");
    assert.equal(runs, 4);
    assert.deepEqual(log.said, ["reply 4"]);
  });

test("A: a single ask is confirmed the same way", async () => {
  let drafts = 0;
  const asks = [];
  const ask = async (a) => {
    asks.push(a.system);
    if (a.system?.startsWith("Confirm or not")) {
      return { text: yes, model: a.model };
    }
    if (a.system?.startsWith("Review this")) {
      return { text: review({ segments: [{ id: "support/bar" }] }, ADJ),
        model: a.model };
    }
    drafts += 1;
    return { text: `answer ${drafts}`, model: a.model };
  };
  const rec = [];
  const r = await chatAsk(ask, { services: ["support"], ask,
    config: config(false), onRecord: (x) => rec.push(x) })({ task: "q" });
  assert.equal(r.text, "answer 2");
  assert.equal(rec[0].talks[0].state, "confirmed");
});

const tmp = (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "beat-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return path.join(dir, "v.json");
};
const talksIn = (f) => JSON.parse(fs.readFileSync(f, "utf8")).talks;
const up = async (_, c) => (c.task.startsWith("Rule on") ? STOP : "I have it");

test("E: a lost template is a talk with its maker, one per piece",
  async (t) => {
    const file = tmp(t);
    const v = (template, outcome) => ({ template, round: 1,
      rival: { slug: "r" }, outcome, reasons: { verdict: ["weak type"] } });
    await templatesFile(file, v("a", "lose"), up);
    await templatesFile(file, v("b", "lose"), up);
    const talks = talksIn(file);
    assert.deepEqual(talks.map((x) => [x.channel, x.to, x.state]), [
      ["templates-beat", "web-developer", "open"],
      ["templates-beat", "web-developer", "open"]]);
    await templatesFile(file, { ...v("a", "win"), round: 2 }, up);
    assert.equal(talksIn(file)[0].state, "confirmed");
    assert.equal(talksIn(file)[1].state, "open");
  });

test("F: a lost interface pair is a talk that a new verdict keeps",
  async (t) => {
    const file = tmp(t);
    const v = (outcome) => ({ pair: "robots", outcome, date: "d",
      rounds: [{ reason: "no sign-in steps", outcome }] });
    await interfaceFile(file, v("rival"), up);
    const [open] = talksIn(file);
    assert.equal(open.channel, "interface-beat");
    assert.match(open.turns.at(-1).text, /no sign-in steps/);
    await interfaceFile(file, v("ours"), up);
    assert.equal(talksIn(file)[0].state, "confirmed");
  });

test("a ruling call of the judged talks names its channel", async () => {
  let call;
  await upSeats(async (_, c) => { call = c; return STOP; }).rule({
    ruler: "creative-director", channel: "pair-judge", question: "q",
    turns: [] });
  assert.equal(unnamedProblem(call), null);
});

test("G: a losing round after a ruling is a new talk, heard again",
  async (t) => {
    const file = tmp(t);
    const v = (round, weak) => ({ template: "a", round, rival: { slug: "r" },
      outcome: "lose", reasons: { verdict: [weak] } });
    for (const n of [1, 2, 3, 4]) await templatesFile(file, v(n, "type"), up);
    const [ruled] = talksIn(file);
    assert.ok(kinds(ruled).includes("ruling"));
    assert.equal(ruled.state, "confirmed");
    // the same round filed again brings nothing new
    await templatesFile(file, v(4, "type"), up);
    assert.equal(talksIn(file).length, 1);
    await templatesFile(file, v(5, "crowded phone"), up);
    const [, next] = talksIn(file);
    assert.equal(next.state, "open");
    assert.match(next.turns.at(-1).text, /crowded phone/);
  });
