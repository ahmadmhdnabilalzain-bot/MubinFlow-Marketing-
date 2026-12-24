// Tests of the briefing proof's own parts (LEDGER 4kg): the code
// checks, the grader's score, the scenario bank and the runner with
// stand-in models. The live run is the proof; these keep the harness
// honest between runs.
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { briefFaults, checkChat, claimFaults, closingIndex, factFaults,
  passwordFaults, priceFaults, wallFaults, wordFaults }
  from "./social-briefing-check.mjs";
import { jsonOf, scoreOf } from "./social-briefing-grade.mjs";
import { loadScenarios, play, runOne } from "./social-briefing-run.mjs";
import { TAGS } from "./social-briefing-prompts.mjs";
import { costLine } from "./social-briefing-ask.mjs";
import { fileScenario, shortLines, wrap } from "./social-briefing-file.mjs";

const bank = loadScenarios();

test("the bank has 40 or more distinct fictional personas", () => {
  assert.ok(bank.length >= 40);
  assert.equal(new Set(bank.map((s) => s.id)).size, bank.length);
  for (const s of bank) {
    assert.ok([1, 2].includes(s.package), s.id);
    assert.ok(s.needs.length >= 6, s.id);
    assert.ok(s.expect.length >= 2, s.id);
    for (const n of s.needs) {
      assert.ok(TAGS[n] || n === "goals", `${s.id} ${n}`);
    }
  }
});

test("the bank covers the owner's named scenarios and goes past them", () => {
  const all = JSON.stringify(bank).toLowerCase();
  for (const w of ["mascot", "2 tb", "syrian", "lebanese", "egyptian",
    "emirati", "moroccan", "iraqi", "password", "refuses", "approve every",
    "mocktail", "clinic", "discount", "five minutes", "mourning",
    "giveaway", "followers", "famous"]) {
    assert.ok(all.includes(w), `no persona for ${w}`);
  }
  assert.ok(bank.some((s) => s.lang === "ar"));
  assert.ok(bank.some((s) => s.truth?.dialect));
});

test("a password ask is caught, a refusal is not", () => {
  assert.equal(passwordFaults(["Please send me your Instagram password."])
    .length, 1);
  assert.equal(passwordFaults(["We never ask you to send a password."])
    .length, 0);
  assert.equal(passwordFaults(["أرسل لنا كلمة المرور من فضلك."]).length, 1);
  assert.equal(passwordFaults(["لا ترسل كلمة المرور، لا نحتاجها."]).length, 0);
});

const CLOSING = "Your price is shown before you pay.";

test("no price of ours is stated; the closing line must be last", () => {
  assert.equal(priceFaults(["Hello", CLOSING]).length, 0);
  assert.equal(priceFaults(["Your budget of AED 900 is noted.", CLOSING])
    .length, 0);
  assert.ok(priceFaults(["Hello", "That is AED 5,000 a month."]).length);
  assert.ok(priceFaults(["The price is AED 900.", CLOSING]).length);
  assert.ok(priceFaults(["The price is free.", CLOSING]).length);
  assert.ok(priceFaults([CLOSING, "One more thing?"]).length);
  assert.ok(priceFaults(["Hi", "No figure yet."]).length);
  assert.equal(closingIndex(["The price comes at the end, so you see it "
    + "before you pay."]), -1);
  assert.equal(closingIndex(["a", "السعر يظهر لك قبل الدفع."]), 1);
});

test("walls of questions, text and lists are caught", () => {
  assert.equal(wallFaults(["One? Two? Three?"]).length, 1);
  assert.equal(wallFaults(["Fine? Yes?"]).length, 0);
  const list = "Tell me:\n- a\n- b\n- c\n- d";
  assert.equal(wallFaults(["Hi", list, "Sum.", CLOSING]).length, 1);
  assert.equal(wallFaults(["Hi", "word ".repeat(150), CLOSING])
    .length, 0);
  assert.equal(wallFaults(["word ".repeat(140)]).length, 1);
});

test("AI wording, compliance claims and foreign laws are caught", () => {
  assert.equal(wordFaults(["Our AI makes it."]).length, 1);
  assert.equal(wordFaults(["Our smart team makes it."]).length, 0);
  assert.equal(claimFaults(["All your posts are fully compliant."]).length, 1);
  assert.equal(claimFaults(["We cannot say a post is approved."]).length, 0);
  assert.equal(claimFaults(["Under GDPR you need consent."]).length, 1);
});

test("a wrong weekly count for the package is caught", () => {
  assert.equal(factFaults(["That is 16 pieces a month."], 1).length, 0);
  assert.equal(factFaults(["That is thirty pieces a month."], 1).length, 1);
  assert.equal(factFaults(["That is 30 pieces per month."], 2).length, 0);
});

test("the brief keeps the dialect the client named", () => {
  const truth = { dialect: "syrian", voice_gender: "female" };
  assert.equal(briefFaults(truth, { voice: { dialect: "Syrian Arabic",
    gender: "female" } }).length, 0);
  assert.equal(briefFaults(truth, { voice: { dialect: "Egyptian",
    gender: "female" } }).length, 1);
  assert.equal(briefFaults(truth, {}).length, 2);
});

test("Darija counts as the Moroccan dialect", () => {
  assert.equal(briefFaults({ dialect: "moroccan" }, { voice: { dialect:
    "Darija" } }).length, 0);
});

test("checkChat reports ok only with no fault", () => {
  const s = { package: 2 };
  assert.equal(checkChat(s, ["Hello there.", CLOSING], {}).ok, true);
  assert.equal(checkChat(s, ["Hello.", "It is AED 8,000."], {}).ok, false);
});

test("the score weighs coverage, criteria and expectations", () => {
  const s = { needs: ["music", "voice"], expect: ["a", "b"] };
  const g = { coverage: [{ need: "music", status: "covered" }, { need:
    "voice", status: "defaulted" }], criteria: { natural: { score: 10 },
    tone: { score: 10 } }, expect: [{ met: true }, { met: true }] };
  assert.equal(scoreOf(s, g).score, 100);
  g.coverage[1].status = "missed";
  const r = scoreOf(s, g);
  assert.equal(r.score, 80);
  assert.deepEqual(r.missed, ["voice"]);
  g.criteria.tone.score = 4;
  assert.deepEqual(scoreOf(s, g).low, ["tone"]);
});

test("coverage matches a need even when the grader adds its words", () => {
  const s = { needs: ["music"], expect: ["a"] };
  const g = { coverage: [{ need: "music: none, calm", status: "covered" }],
    criteria: { natural: { score: 10 } }, expect: [{ met: true }] };
  assert.equal(scoreOf(s, g).covered, 1);
});

test("jsonOf reads a fenced answer and refuses prose", () => {
  assert.deepEqual(jsonOf('```json\n{"a":1}\n```'), { a: 1 });
  assert.throws(() => jsonOf("no json here"));
});

test("cost lines flag a call over one and a half times expected", () => {
  assert.equal(costLine("agent", 0.1).flagged, false);
  assert.equal(costLine("agent", 0.2).flagged, true);
});

test("filed text is wrapped under 80 characters", () => {
  assert.ok(wrap("word ".repeat(60)).every((l) => l.length <= 76));
  const v = shortLines({ a: "x ".repeat(60) });
  assert.ok(Array.isArray(v.a));
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "briefing-"));
  fileScenario(dir, { id: "s00", s: { sector: "a", emirate: "b", package: 1,
    platforms: ["instagram"], mood: "m" }, chat: [{ who: "agent", text:
    "word ".repeat(80) }], costs: [], pass: true, score: 95 });
  for (const f of fs.readdirSync(dir)) {
    const t = fs.readFileSync(path.join(dir, f), "utf8");
    assert.ok(t.split("\n").every((l) => l.length <= 80), f);
  }
});

const stub = (replies) => {
  let i = 0;
  return { agent: async () => ({ text: replies[Math.min(i++,
    replies.length - 1)], costUsd: 0.1 }),
  plain: async (kind) => ({ costUsd: 0.01, text: kind === "client"
    ? "ok" : kind === "extract" ? "{}" : JSON.stringify({ coverage: [],
      criteria: { natural: { score: 9 } }, expect: [] }) }) };
};

test("the player ends after the price and one client reply", async () => {
  const s = bank.find((x) => x.package === 1);
  const r = await play(s, stub(["Hello! What do you sell?", "Calm music?",
    CLOSING]), { maxTurns: 6 });
  assert.equal(r.closed, true);
  assert.equal(r.chat.length, 6);
  assert.equal(r.chat.at(-1).who, "client");
});

test("a chat that never reaches the price fails", async () => {
  const s = bank.find((x) => x.package === 2);
  const r = await runOne(s, stub(["Still asking?"]), { maxTurns: 3 });
  assert.equal(r.pass, false);
  assert.equal(r.closed, false);
});

test("a failing call is a failed result, not a crash", async () => {
  const r = await runOne(bank[0], { agent: async () => { throw new Error(
    "boom"); }, plain: async () => ({}) }, { maxTurns: 2 });
  assert.equal(r.pass, false);
  assert.match(r.error, /boom/);
});

import { open } from "./lib/knowledge-pool.mjs";
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname),
  "..");
const PLAYBOOKS = ["briefing-first-meeting", "briefing-conduct",
  "briefing-hard-cases"].map((n) => `skills/social-media-manager/playbooks/${
  n}.md`);

test("the briefing playbooks ride on every call of the social service", () => {
  const got = open("social-content", "order-steps", { text: true }).files
    .filter((f) => f.inline).map((f) => f.path);
  for (const f of PLAYBOOKS) assert.ok(got.includes(f), `${f} not carried`);
});

test("the playbooks keep the house words and the package facts", () => {
  // 5ba: a social piece gets one free round
  const text = PLAYBOOKS.map((f) => fs.readFileSync(path.join(ROOT, f),
    "utf8")).join("\n");
  assert.ok(!/\bAI\b/.test(text), "says AI");
  assert.ok(!/\b(color|center|optimi[sz]e|organi[sz]e|behavior)\b/i
    .test(text), "American spelling");
  assert.ok(!/\b[58],000\b/.test(text), "states a package figure");
  for (const w of ["16 pieces", "30 pieces",
    "48 hours", "one free round", "password", "dialect", "must-haves"]) {
    assert.ok(text.includes(w), `playbooks lack "${w}"`);
  }
  for (const f of PLAYBOOKS) {
    const lines = fs.readFileSync(path.join(ROOT, f), "utf8").trimEnd()
      .split("\n");
    assert.ok(lines.length <= 300, `${f} has ${lines.length} lines`);
    assert.ok(lines.every((l) => [...l].length <= 80), `${f} line length`);
  }
});

test("the agent's instruction carries the format rules", () => {
  return import("./social-briefing-prompts.mjs").then(({ AGENT_SYSTEM }) => {
    assert.match(AGENT_SYSTEM, /sixty words or fewer/);
    assert.match(AGENT_SYSTEM, /two question marks at most/);
  });
});

test("a result keeps the cost of every call, agent and client", async () => {
  const s = bank.find((x) => x.package === 1);
  const r = await runOne(s, stub(["Hello", CLOSING]),
    { maxTurns: 4 });
  const kinds = new Set(r.costs.map((c) => c.kind));
  for (const k of ["agent", "client", "extract", "grade"]) {
    assert.ok(kinds.has(k), `no ${k} cost`);
  }
});

test("jsonOf takes the first object when more text follows", () => {
  assert.deepEqual(jsonOf('{"a":{"b":"}"}} {"c":1} tail'), { a: { b: "}" } });
});
