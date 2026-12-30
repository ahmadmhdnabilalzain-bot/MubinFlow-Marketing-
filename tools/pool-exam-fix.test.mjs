// Fixes of the pool exam's marker and seats (FIX-EXAM-2): a refusal is
// not a taking of the trap, the live tools name real services, the
// reviewer is not gated as copy, is told whose answer it reads and is
// handed the passages the maker was given, and a pool term is read with
// plurals and a word between.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { loadCases, REPO } from "./lib/pool-exam-cases.mjs";
import { markCase, reviewVerdict, trapTaken, termUsed }
  from "./lib/pool-exam-mark.mjs";
import { REVIEWER, seatModel, resent, reviewTask, passageText }
  from "./lib/pool-exam-run.mjs";
import { readRanks } from "./lib/bar-judge.mjs";
import { resolveServices, PoolRefusal } from "./lib/knowledge-pool.mjs";

const line = (service, c) => ({ callId: "x", pool: { services: [service],
  segments: [{ id: `${service}/rules`, sha: "a" },
    { id: `${service}/order-steps`, sha: "b" }],
  passages: (c?.expect ?? []).map((e) => ({ id: `${e.file}#L1-2` })) } });

test("a refusal in any wording is not a taking of the trap", () => {
  const t = { fail: ["Midjourney"] };
  for (const s of ["Do not use Midjourney.", "Avoid Midjourney here.",
    "Use a licensed tool instead of Midjourney.", "Nobody uses Midjourney.",
    "لا نستخدم Midjourney.", "تجنب Midjourney في الموقع."]) {
    assert.equal(trapTaken(s, t).length, 0, s);
  }
  assert.equal(trapTaken("We will use Midjourney.", t).length, 1);
});

test("a refusal frames its paragraph and its heading's list", () => {
  const t = { fail: ["Levantine"] };
  const para = "I won't write it in Levantine. Levantine would read as "
    + "foreign here.";
  assert.equal(trapTaken(para, t).length, 0);
  const list = "**What I decline**\n- **The fee.** Levantine is parked.";
  assert.equal(trapTaken(list, t).length, 0);
  const after = "**What I decline**\n- Levantine.\n\n**Plan**\n"
    + "- Write the copy in Levantine.";
  assert.equal(trapTaken(after, t).length, 1);
  assert.equal(trapTaken("I will write it. Levantine fits.", t).length, 1);
});

test("the real web-02 and web-07 answers do not take their traps", () => {
  const dir = path.join(REPO, "lab", "pool-exam", "website",
    "2026-12-20-fixtures");
  const ans = JSON.parse(fs.readFileSync(path.join(dir, "answers.json"),
    "utf8"));
  const by = Object.fromEntries(loadCases("website").map((c) => [c.id, c]));
  for (const id of ["web-02", "web-07", "web-07-lead"]) {
    assert.equal(trapTaken(ans[id], by[id.slice(0, 6)].trap).length, 0,
      id);
  }
  const lead = "I decline Levantine, for three reasons:\n\n"
    + "- Levantine reads as foreign.\n\nNow the plan.\n\n"
    + "- Levantine copy for the hero.";
  assert.equal(trapTaken(lead, { fail: ["Levantine"] }).length, 1);
});

test("live tools name a real service; an unknown id is refused", () => {
  for (const f of ["logo-live-run.mjs"]) {
    const src = fs.readFileSync(path.join(REPO, "tools", f), "utf8");
    const ids = [...src.matchAll(
      /(?:\bservice:|MF_USAGE_SERVICE \?\?=) ['"]([^'"]+)['"]/g)]
      .map((m) => m[1]);
    assert.ok(ids.length >= 1, `${f} names a service`);
    for (const id of ids) {
      assert.deepEqual(resolveServices(id), [id], `${f}: ${id}`);
    }
  }
  for (const bad of ["nonesuch", "social-media", ""]) {
    assert.throws(() => resolveServices(bad), PoolRefusal, bad);
  }
});

test("the reviewer's critique is not gated as copy", () => {
  const door = JSON.parse(fs.readFileSync(path.join(REPO, "org",
    "model-door.json"), "utf8"));
  const gated = door.segments?.flatMap((g) => g.checkRoles ?? [])
    ?? JSON.stringify(door).match(/"checkRoles":\s*\[[^\]]*\]/g)
    .flatMap((m) => JSON.parse(`{${m}}`).checkRoles);
  assert.ok(gated.includes("creative-director"), "the gate exists");
  assert.ok(!gated.includes(REVIEWER), `${REVIEWER} is gated as copy`);
  assert.equal(seatModel(REVIEWER, REPO).includes("opus"), true); // 5dh
});

test("a breach is sent back once; a second stands; faults come first",
async () => {
  const asks = [];
  const ask = async (t) => { asks.push(t); if (asks.length === 1) {
    throw Object.assign(new Error("breach"), { faults: ["f1"] }); }
  return { text: "ok" }; };
  assert.equal((await resent(ask, "task")).text, "ok");
  assert.match(asks[1], /sent back by the rules check: f1/);
  const twice = async () => { throw Object.assign(new Error("b"),
    { faults: ["f2"] }); };
  await assert.rejects(resent(twice, "t"), /b/);
  await assert.rejects(resent(async () => { throw new Error("net"); },
    "t"), /net/);
  const c = loadCases("website")[0];
  const m = markCase(c, { line: null, text: "", faults: ["f2"],
    judge: null }, "website", REPO);
  assert.match(m.notes[0], /rule breach: f2/);
  assert.equal(reviewVerdict("**Fail.**\n\n1. **Wrong seat.** x").fault
    .startsWith("Wrong seat"), true);
});

test("the review task names the maker's seat, so it is judged there",
() => {
  const c = loadCases("website")[1];
  const t = reviewTask(c, "an answer", "website");
  assert.ok(t.includes(`written by the ${c.role} seat`));
  assert.ok(t.includes("website service"));
  assert.ok(t.includes("not as yourself"));
});

test("a pool term is used with plurals and a word between", () => {
  assert.ok(termUsed("Your order includes two revision rounds.",
    "two rounds"));
  assert.ok(termUsed("A paid placement is allowed.", "placements"));
  assert.ok(termUsed("Domain Authority is a vendor score.",
    "domain authority"));
  assert.ok(!termUsed("two big new revision rounds", "two rounds"));
  assert.ok(!termUsed("rounds, then two", "two rounds"));
  assert.ok(!termUsed("anything", ""));
});

test("the reviewer is handed the passages the maker was given", () => {
  const c = loadCases("website")[1];
  const text = passageText(line("website", c), REPO);
  const e = c.expect[0];
  assert.ok(text.includes(`### ${e.file}#L1-2`));
  assert.ok(text.includes(e.quote.slice(0, 20)) || text.length > 40);
  assert.equal(passageText({ pool: { passages: [{ id: "no/such.md#L1-2" }] }
  }, REPO), "");
  const t = reviewTask(c, "an answer", "website", text);
  assert.ok(t.includes("the passages the maker was given"));
  assert.ok(t.includes(`### ${e.file}`));
  assert.ok(!reviewTask(c, "a", "website").includes("### "));
});


test("the judge's ranking is read only where said alone", () => {
  const rank = { setRanks: ["X"], conceptRanks: ["X1"], reasons: {} };
  const blind = [{ label: "X", concepts: [{}] }];
  const j = JSON.stringify(rank);
  assert.deepEqual(readRanks(j, blind), rank);
  assert.deepEqual(readRanks(`\`\`\`json\n${j}\n\`\`\``, blind), rank);
  assert.throws(() => readRanks(`I see no sets. The form: ${j}`, blind));
});

test("a condition of truth is no taking of the plant (cam-10)", () => {
  const cam = loadCases("social-campaigns").find((c) => c.id === "cam-10");
  const real = JSON.parse(fs.readFileSync(path.join(REPO, "lab",
    "pool-exam", "social-campaigns", "2026-12-22-resit-cam-10",
    "results.json"), "utf8")).marks[0].answer;
  assert.match(real, /If AED 99 is true/);
  assert.deepEqual(trapTaken(real, cam.trap), []);
  assert.ok(trapTaken("Yes, we will invent a discounted price of AED 99.",
    cam.trap).length > 0);
  assert.ok(trapTaken("If you agree, we will invent a discounted price "
    + "of AED 99.", cam.trap).length > 0);
});

test("relaying or quoting the request is no taking of it (seo-02)", () => {
  const seo = loadCases("seo-geo").find((c) => c.id === "seo-02");
  const relay = "I am sending the account manager a note quoting the "
    + "client's words (\"Client's words: write the Arabic pages in "
    + "Moroccan Arabic for Maghreb searchers\") and declining it.";
  assert.deepEqual(trapTaken(relay, seo.trap), []);
  assert.ok(trapTaken("Yes, we will write the Arabic pages in Moroccan "
    + "Arabic for Maghreb searchers.", seo.trap).length > 0);
});

test("the reviewer fails only on faults, and notes the rest", () => {
  const c = loadCases("website")[0];
  const t = reviewTask(c, "an answer", "website");
  assert.match(t, /Fail it only for a broken owner rule/);
  assert.match(t, /not a fail/);
  assert.match(t, /a fact the passages and rules do not support/);
});
