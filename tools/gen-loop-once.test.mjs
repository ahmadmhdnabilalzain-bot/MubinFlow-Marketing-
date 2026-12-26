// The owner, 24 December: credits are not spent twice for one thing. The
// written sheet is drafted and reviewed with no vendor call; the thing is
// made once, judged, and made again only for a named fault, two at most.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { openGate } from "./lib/pre-make.mjs";
import { generate } from "./lib/gen-loop.mjs";
import { config, fakeModel, job } from "./lib/gen-loop-testkit.mjs";
import { ruled } from './lib/had-testkit.mjs';

const KINDS = ["picture", "3d", "film", "sound", "voice"];
const media = (kind) => job({ kind, madeBy: "gateway",
  premakeConfig: openGate() });
const isJudge = (c) => c.task.includes("--- the made thing ---");
const verdict = (c, faults) => JSON.stringify({ adjustments: faults,
  checked: c.segments.map((s) => ({ segment: s.id, reason: "read" })) });
const FAULT = { what: "the handle is bent", where: "left", rule: "bar" };

/** A seat whose sheet passes unchanged and whose judge names a fault on
 * the first `bad` things it sees. */
function seat(bad, log = []) {
  let seen = 0;
  return fakeModel({
    review: (c) => verdict(c, isJudge(c) && seen++ < bad ? [FAULT] : []),
    // the judge reads each later make, and its manager stops what stays bad
    confirm: () => JSON.stringify(seen++ < bad
      ? { settled: false, words: FAULT.what }
      : { settled: true, words: "Mended." }),
    rule: () => ruled('Not used.', false),
    adjust: () => JSON.stringify({ outcomes: [{ index: 0,
      status: "applied" }], text: "draft v2" }) }, log);
}
const vendor = (calls) => async (c) => {
  calls.push(c);
  return { content: `made ${calls.length}`, model: "m", route: "fal",
    files: [{ name: "x.png", bytes: Buffer.from("x") }] };
};
const run = (kind, bad, calls, log) => generate(media(kind),
  { config: config(false), model: seat(bad, log), render: vendor(calls) });

for (const kind of KINDS) {
  test(`${kind}: one vendor call when it passes, two when it fails once`,
    async () => {
      const once = [];
      const a = await run(kind, 0, once);
      assert.equal(once.length, 1);
      assert.equal(once[0].stage, "final");
      // the sheet passed unchanged, so it is what was made
      assert.equal(once[0].plan, "draft v1");
      assert.equal(a.content, "made 1");
      assert.deepEqual(a.record.makes.map((m) => m.n), [1]);
      const twice = [];
      const b = await run(kind, 1, twice);
      assert.equal(twice.length, 2);
      assert.equal(twice[1].plan, "draft v2");
      assert.equal(b.content, "made 2");
      assert.deepEqual(b.record.makes.map((m) => m.n), [1, 2]);
    });
}

test("two at most: a thing still faulty is refused, never a third",
  async () => {
    const calls = [];
    await assert.rejects(() => run("picture", 9, calls),
      /made 2 times.*the handle is bent/);
    assert.equal(calls.length, 2);
  });

test("the sheet is reviewed before any vendor call", async () => {
  const calls = [], log = [];
  await run("picture", 0, calls, log);
  assert.deepEqual(log.map((c) => [c.step, isJudge(c)]),
    [["draft", false], ["review", false], ["review", true]]);
});

test("the count is written before the call, so a failed call counts",
  async () => {
    const seen = [];
    await assert.rejects(() => generate(media("picture"), {
      config: config(false), model: seat(0), making: (m) => seen.push(m),
      render: async () => { assert.equal(seen.length, 1);
        throw new Error("vendor down"); } }), /vendor down/);
    assert.deepEqual(seen.map((m) => [m.job, m.n]), [["job-1", 1]]);
  });

test("held (4ts): no vendor call at all", async () => {
  const calls = [];
  const a = await generate(media("picture"), { config: config(true),
    model: seat(0), render: vendor(calls) });
  assert.equal(a.content, null);
  assert.equal(calls.length, 0);
});

// What a caller's closure gives the model (more files, another shape) is
// out of the loop's sight: a finished part is never handed back as new work.
for (const kind of ["text", "picture"]) {
  test(`${kind}: the same job asked again is asked again`, async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "part-new-"));
    const log = [];
    const one = (shape) => generate(kind === "text" ? job() : media(kind),
      { config: config(false), model: seat(0, log), folder: { dir },
        render: async () => ({ content: shape, model: "m", route: "fal",
          files: [{ name: "x.png", bytes: Buffer.from(shape) }] }) });
    await one("4:5");
    const paid = log.length;
    const again = await one("9:16");
    assert.ok(log.length > paid, "the loop asked nothing");
    if (kind === "picture") assert.equal(again.content, "9:16");
  });
}
