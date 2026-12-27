// The owner, 24 December: a re-run takes what is on file and never buys it
// again; two makes at most over the order; a refused thing is kept.
import test, { mock } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { openGate } from "./lib/pre-make.mjs";
import { UsageRefusal } from "./lib/usage.mjs";
import { noteLine } from "./lib/usage-watch.mjs";
import { generate } from "./lib/gen-loop.mjs";
import { config, fakeModel, job } from "./lib/gen-loop-testkit.mjs";
import { ruled } from './lib/had-testkit.mjs';

const FAULT = { what: "the handle is bent", where: "left", rule: "bar" };
const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), "shelf-"));
const isJudge = (c) => c.task.includes("--- the made thing ---");

/** `judge()` gives the faults, or throws, for each thing it sees. */
function seat(judge) {
  return fakeModel({
    review: (c) => JSON.stringify({ adjustments: isJudge(c) ? judge() : [],
      checked: c.segments.map((s) => ({ segment: s.id, reason: "read" })) }),
    // the judge reads each later make; its manager stops what stays bad
    confirm: () => { const [f] = judge(); return JSON.stringify(f
      ? { settled: false, words: f.what }
      : { settled: true, words: "Mended." }); },
    rule: () => ruled('Not used.', false),
    adjust: () => JSON.stringify({ outcomes: [{ index: 0,
      status: "applied" }], text: "draft v2" }) });
}
/** A call that left for the maker and failed, as the gate writes it: only
 * such a call is a make (gen-loop-make.mjs). */
const lost = (why) => {
  noteLine({ callId: `c-${Math.random()}`, provider: "fal" });
  throw new Error(why);
};
const passes = () => [];
const faulty = () => [FAULT];
const vendor = (calls) => async (c) => {
  calls.push(c.plan);
  return { content: Buffer.from(`made ${calls.length}`), model: "m",
    route: "fal", files: [{ name: "x.png", bytes: Buffer.from("x") }] };
};
const run = (shelf, judge, calls, more = {}) => generate(job({
  kind: "picture", madeBy: "gateway", premakeConfig: openGate(), shelf,
  ...more }), { config: config(false), model: seat(judge),
  render: vendor(calls) });
const taking = () => ({ dir: temp(), take: true });

test("a re-run takes the filed thing and buys nothing", async () => {
  const shelf = taking(), calls = [];
  const a = await run(shelf, passes, calls);
  const b = await run(shelf, passes, calls);
  assert.equal(calls.length, 1);
  assert.equal(String(b.content), String(a.content));
  assert.equal(b.record.taken, true);
});

test("a judge call that failed judges the same file again", async (t) => {
  mock.timers.enable({ apis: ["Date"], now: Date.now() });
  t.after(() => mock.timers.reset());
  const shelf = taking(), calls = [];
  await assert.rejects(() => run(shelf, () => {
    throw new Error("the judge timed out"); }, calls), /timed out/);
  mock.timers.setTime(Date.now() + 10 * 60_000);
  const r = await run(shelf, passes, calls);
  assert.equal(calls.length, 1);
  assert.equal(String(r.content), "made 1");
});

test("two at most over the order; refused is filed with its findings",
  async () => {
    const shelf = taking(), calls = [];
    await assert.rejects(() => run(shelf, faulty, calls), /still faulty/);
    await assert.rejects(() => run(shelf, faulty, calls), /still faulty/);
    assert.equal(calls.length, 2);
    const made = path.join(shelf.dir, "made");
    const [key] = fs.readdirSync(made);
    const kept = JSON.parse(fs.readFileSync(path.join(made, key,
      "2.json"), "utf8"));
    assert.equal(kept.status, "refused");
    assert.equal(kept.faults[0].what, FAULT.what);
    assert.equal(fs.readFileSync(path.join(made, key, "2.content"), "utf8"),
      "made 2");
  });

test("a second make cut off is made alone, never the first", async () => {
  const shelf = taking(), calls = [];
  let n = 0;
  await assert.rejects(() => generate(job({ kind: "picture",
    madeBy: "gateway", premakeConfig: openGate(), shelf }), {
    config: config(false), model: seat(faulty), render: async (c) => {
      if (n++) lost("the maker is away");
      return vendor(calls)(c); } }), /away/);
  await assert.rejects(() => run(shelf, faulty, calls), /made 2 times|twice/);
  assert.equal(calls.length, 1, "two counted: the failed call was one");
});

test("two failed calls are two: no third is bought", async () => {
  const shelf = taking();
  const away = () => generate(job({ kind: "picture", madeBy: "gateway",
    premakeConfig: openGate(), shelf }), { config: config(false),
    model: seat(passes), render: async () => lost("away") });
  await assert.rejects(away, /away/);
  await assert.rejects(away, /away/);
  const calls = [];
  await assert.rejects(() => run(shelf, passes, calls), /bought 2 times/);
  assert.equal(calls.length, 0);
});

test("other references are another thing", async () => {
  const shelf = taking(), calls = [];
  await run({ ...shelf, refs: ["a"] }, passes, calls);
  await run({ ...shelf, refs: ["b"] }, passes, calls);
  assert.equal(calls.length, 2);
});

test("without `take` the same words buy again; a refused one is filed",
  async () => {
    const shelf = { dir: temp() }, calls = [];
    await run(shelf, passes, calls);
    await run(shelf, passes, calls);
    assert.equal(calls.length, 2);
    await assert.rejects(() => run(shelf, faulty, calls), /still faulty/);
    assert.equal(fs.readdirSync(path.join(shelf.dir, "refused")).length, 1);
  });

test("a film with nothing to see says who judges it", async () => {
  const r = await generate(job({ kind: "film", madeBy: "gateway",
    premakeConfig: openGate() }), { config: config(false),
    model: seat(passes), render: async () => ({ content: "f", files: [] }) });
  assert.deepEqual(r.record.judged, ["judged by the film checks"]);
});

// a refusal by the spend gate means nothing was sent and nothing charged
test("a make the spend gate refused is not counted", async () => {
  const shelf = taking(), calls = [];
  let asked = 0;
  const refused = () => generate(job({ kind: "picture", madeBy: "gateway",
    premakeConfig: openGate(), shelf }), { config: config(false),
    model: seat(passes), render: async () => {
      asked += 1;
      throw new UsageRefusal("the order's cap is reached"); } });
  for (let i = 0; i < 2; i += 1) await assert.rejects(refused, /cap is/);
  // held with its row: the gate is not asked again on the next run
  assert.equal(asked, 1);
  // the row answered: it is looked at again
  fs.rmSync(path.join(shelf.dir, "held.json"));
  const r = await run(shelf, passes, calls);
  assert.equal(String(r.content), "made 1");
});
