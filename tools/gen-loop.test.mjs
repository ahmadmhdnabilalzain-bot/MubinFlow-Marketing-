// LEDGER 4ty: one five-step loop for every generation; planted faults.
import test from "node:test";
import { openGate } from "./lib/pre-make.mjs";
import assert from "node:assert/strict";
import fs from "node:fs";
import { assertDeliverable, assetRecordOf, generate, HELD_NOTE } from
  "./lib/gen-loop.mjs";
import { openPool } from "./lib/gen-loop-pool.mjs";
import { recordProblems, sha } from "./lib/gen-loop-record.mjs";
import { config, fakeModel, fakeRender, job } from
  "./lib/gen-loop-testkit.mjs";

const run = (j, over = {}, held = false, cfg = {}) => generate(j, {
  config: config(held, cfg), model: fakeModel(over, over.log),
  render: fakeRender() });

test("the five steps run in order and the record is whole", async () => {
  const calls = [];
  const a = await generate(job(), { config: config(false),
    model: fakeModel({}, calls) });
  assert.deepEqual(calls.map((c) => c.step), ["draft", "review", "adjust",
    "confirm"]);
  assert.equal(a.content, "draft v2");
  assert.equal(a.record.status, "final");
  assert.equal(a.record.finalHash, sha("draft v2"));
  assert.deepEqual(a.record.adjustments.map((x) => x.outcome),
    ["applied"]);
  assert.deepEqual(recordProblems(a.record, a.content), []);
});

test("draft and review carry the same segments, with shas", async () => {
  const calls = [];
  const a = await generate(job(), { config: config(false),
    model: fakeModel({}, calls) });
  const [d, r] = a.record.calls;
  assert.deepEqual(d.segments, r.segments);
  assert.equal(a.record.pool.segments.length, 2);
  assert.match(a.record.pool.segments[0].sha, /^[0-9a-f]{64}$/);
  assert.ok(calls[0].task.includes("segment logo/logo-bans"));
  assert.equal(calls[0].carried, calls[1].carried);
});

test("a draft on a non-Sonnet model is refused", async () => {
  const bad = config(false, { models: { draft: "claude-opus-5-5",
    review: "claude-opus-5-5" } });
  await assert.rejects(() => generate(job(), { config: bad,
    model: fakeModel() }), /not a Sonnet id/);
  await assert.rejects(() => generate(job(), { config: config(false),
    model: async (c) => ({ text: "x", model: "claude-opus-5-5",
      step: c.step }) }), /draft was served by claude-opus/);
});

test("a review on a non-Opus model is refused", async () => {
  const bad = config(false, { models: { draft: "claude-sonnet-5-5",
    review: "claude-sonnet-5-5" } });
  await assert.rejects(() => generate(job(), { config: bad,
    model: fakeModel() }), /not an Opus id/);
  const m = fakeModel();
  await assert.rejects(() => generate(job(), { config: config(false),
    model: async (c) => c.step === "review"
      ? { text: "{}", model: "claude-sonnet-5-5" } : m(c) }),
  /review was served by claude-sonnet/);
});

test("the config's roles are Sonnet and Opus ids (the shipped file)",
  () => {
    const c = JSON.parse(fs.readFileSync("org/gen-loop.json", "utf8"));
    assert.match(c.models.draft, /^claude-sonnet-/);
    assert.match(c.models.review, /^claude-opus-/);
  });

test("an unapplied adjustment blocks the final", async () => {
  const open1 = { adjust: () => JSON.stringify({ outcomes: [],
    text: "draft v2" }) };
  await assert.rejects(() => run(job(), open1),
    /neither applied nor refused with a reason/);
  const noWhy = { adjust: () => JSON.stringify({ outcomes: [{ index: 0,
    status: "refused" }], text: "t" }) };
  await assert.rejects(() => run(job(), noWhy), /neither applied/);
  const why = { adjust: () => JSON.stringify({ outcomes: [{ index: 0,
    status: "refused", reason: "breaks 4tx" }], text: "t" }) };
  const a = await run(job(), why);
  assert.equal(a.record.adjustments[0].outcome, "refused");
});

test("a review without what, where or rule is refused", async () => {
  const thin = { review: () => JSON.stringify({ adjustments: [{
    what: "x" }] }) };
  await assert.rejects(() => run(job(), thin), /names no where/);
});

test("an empty review needs a reason per segment", async () => {
  const none = (checked) => ({ review: () => JSON.stringify({
    adjustments: [], checked }) });
  await assert.rejects(() => run(job(), none([])),
    /needs a reason for segment logo\/logo-bans/);
  const a = await run(job(), none([{ segment: "logo/logo-bans", reason: "r" },
    { segment: "logo/logo-review-bar", reason: "r" }]));
  assert.equal(a.record.steps[3].status, "none-needed");
  assert.equal(a.content, "draft v1");
});

test("a job with no service or no segment opens no pool", async () => {
  await assert.rejects(() => run(job({ service: "" })), /no service/);
  await assert.rejects(() => run(job({ segments: [] })), /no segment/);
  await assert.rejects(() => run(job({ segments: [{ id: "x",
    files: ["nope.md"] }] })), /missing/);
});

test("a kind outside the config is refused", async () => {
  await assert.rejects(() => run(job({ kind: "poem" })),
    /not a generation kind/);
});

test("an artefact without a whole record is refused at delivery", async () => {
  const a = await run(job());
  assertDeliverable(a);
  const cut = (f) => { const r = structuredClone(a.record); f(r);
    return { content: a.content, record: r }; };
  assert.throws(() => assertDeliverable({ content: "x" }), /no loop record/);
  assert.throws(() => assertDeliverable(cut((r) => r.steps.splice(2, 1))),
    /steps are/);
  assert.throws(() => assertDeliverable(cut((r) => { r.pool.segments = [];
  })), /no pool segments/);
  assert.throws(() => assertDeliverable(cut((r) => { r.reviewModel = "x";
  })), /review not on Opus/);
  assert.throws(() => assertDeliverable(cut((r) => { r.draftModel = "x";
  })), /draft not on Sonnet/);
  assert.throws(() => assertDeliverable({ content: "changed",
    record: a.record }), /final hash/);
  assert.throws(() => assertDeliverable(cut((r) => { r.status = "open";
  })), /status is open/);
});

test("while the hold is on nothing becomes final (4ts)", async () => {
  const calls = [];
  const a = await generate(job(), { config: config(true),
    model: fakeModel({}, calls) });
  assert.deepEqual(calls.map((c) => c.step), ["draft"]);
  assert.equal(a.content, null);
  assert.equal(a.draft, "draft v1");
  assert.equal(a.record.status, "review-held");
  assert.equal(a.record.note, HELD_NOTE);
  assert.throws(() => assertDeliverable(a),
    /step review is held.*status is review-held/);
  const forced = { content: "draft v1", record: { ...a.record,
    status: "final", finalHash: sha("draft v1") } };
  assert.throws(() => assertDeliverable(forced), /step review is held/);
});

test("the shipped config holds the review until the lead flips it", () => {
  const c = JSON.parse(fs.readFileSync("org/gen-loop.json", "utf8"));
  assert.equal(c.reviewHold.held, true);
  assert.match(c.reviewHold.flippedBy, /lead/);
});

test("media: pre-make runs before any render, final renders the plan",
  async () => {
    const renders = [];
    const media = job({ kind: "picture", madeBy: "gateway",
      premakeConfig: openGate() });
    const a = await generate(media, { config: config(false),
      model: fakeModel(), render: fakeRender(renders) });
    assert.deepEqual(renders.map((r) => r.stage), ["final"]);
    assert.equal(renders[0].plan, "draft v2");
    assert.equal(a.content, "render of draft v2");
    const paused = job({ kind: "picture", madeBy: "gateway",
      premakeConfig: { ...media.premakeConfig,
        visualMaking: { paused: true } } });
    const log = [];
    await assert.rejects(() => generate(paused, { config: config(false),
      model: fakeModel(), render: fakeRender(log) }), /paused/);
    assert.equal(log.length, 0);
  });

test("5dt: with no stub the loop opens the owner's rules only", () => {
  const p = openPool({ id: "j", service: "logo" });
  assert.deepEqual(p.services, ["logo-and-identity"]);
  assert.deepEqual(p.segments.map((x) => x.id),
    ["logo-and-identity/rules"]);
  assert.match(p.segments[0].sha, /^[0-9a-f]{16}$/);
  assert.match(p.segments[0].text, /system text/);
});

test("a made picture's asset record names model, route and loop id",
  async () => {
    const media = job({ kind: "picture", madeBy: "gateway",
      premakeConfig: openGate() });
    const draw = async ({ stage, plan }) => ({ content: `${stage}:${plan}`,
      model: "nano_banana_3", route: "fal" });
    const a = await generate(media, { config: config(false),
      model: fakeModel(), render: draw });
    const where = { client: "demo", jobNumber: "J-1",
      path: "assets/hero.png", at: "2026-12-20T10:00:00.000Z" };
    assert.deepEqual(assetRecordOf(a, where), { ...where, origin: "made",
      model: "nano_banana_3", route: "fal", loop: "job-1" });
    const bare = await generate(media, { config: config(false),
      model: fakeModel(), render: fakeRender() });
    assert.throws(() => assetRecordOf(bare, where), /no render model/);
    const held = await generate(media, { config: config(true),
      model: fakeModel(), render: draw });
    assert.throws(() => assetRecordOf(held, where), /not delivered/);
  });

test('a segment naming a page of the old pool is refused (5dt)', () => {
  for (const f of ['skills/taste/SKILL.md', './knowledge-index/x.json',
    'org/../skills/taste/SKILL.md']) {
    assert.throws(() => openPool({ id: 'j', service: 'logo',
      segments: [{ id: 'a', files: [f] }] }), /old pool/, f);
  }
});
