// LEDGER 4ty: the website build maker runs the five-step loop.
import test from "node:test";
import { openGate } from "./lib/pre-make.mjs";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { buildMaker } from "./lib/website-build-maker.mjs";
import { makersFor } from "./lib/website-makers.mjs";
import { config, receipt, stepAsk }
  from "./lib/gen-loop-testkit.mjs";
import { stepOf } from "./lib/gen-loop-fake.mjs";

const concept = { id: "c1", centralIdea: "one idea", palette: ["112233"],
  layout: ["hero"], heroTreatment: "glass", lookAndFeel: "calm" };
const read = () => ({ body: { landingConcepts: [concept] } });
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "gen-loop-web-"));
const order = { records: [{ artifact: "website-concept",
  files: ["c.json"] }], picks: [{ concept: "c1" }], spend: null };
const ctx = { order, jobNumber: "J", file: path.join(dir, "order.json") };
const premake = openGate();
const BAD = "<html><h1>a</h1><h1>b</h1>";

test("every render names the plan call its prompt came from (4tz)",
  async () => {
    // the stand-in image took any call; the real gateway refused it
    const plans = [];
    const ask = stepAsk(async () => ({ text: "a prompt", costUsd: 0,
      callId: `call-${plans.length}` }));
    await makersFor({ live: true, ask, read, premake, jobsRoot: dir,
      loop: config(false), wordmark: "docs/briefs/site-v3-client/brand/"
        + "mubinflow-wordmark-ink.svg",
      image: async (r) => { plans.push(r.planId);
        return { png: Buffer.from("x"), costUsd: 0 }; } })[
      "website-visuals"](ctx);
    // one paid make: the sheet is reviewed before it, nothing drafted
    assert.equal(plans.length, 1);
    assert.ok(plans.every(Boolean), JSON.stringify(plans));
  });

test("held (4ts): only the Sonnet draft is made, no page is kept",
  async () => {
    const log = [];
    const ask = async (r) => receipt(r)
      ?? (log.push(`${stepOf(r.system)}@${r.model}`),
        { text: BAD, costUsd: 0.1 });
    const out = await buildMaker({ live: true, ask, read, premake,
      jobsRoot: dir, loop: config(true) })(ctx);
    assert.deepEqual(log, ["draft@claude-sonnet-5-6"]);
    assert.equal(out.ok, false);
    assert.match(out.message, /review held \(4ts\)/);
    assert.equal(out.plan.draft, BAD);
    assert.equal(fs.existsSync(path.join(dir, "build", "index.html")),
      false);
  });

test("a held repair round removes the stale index.html", async () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), "gen-loop-stale-"));
  const stale = path.join(out, "build", "index.html");
  fs.mkdirSync(path.dirname(stale), { recursive: true });
  fs.writeFileSync(stale, "<html>an earlier round</html>");
  // the review is open for the first draft and held for the repair
  let calls = 0;
  const loop = config(false, { reviewHold: { get held() {
    calls += 1; return calls > 1; } } });
  const ask = stepAsk(async () => ({ text: BAD, costUsd: 0.1 }));
  const r = await buildMaker({ live: true, ask, read, premake,
    jobsRoot: out, loop, clip: async () => [], qa: async () => [] })(
    { ...ctx, file: path.join(out, "order.json") });
  assert.equal(r.ok, false);
  assert.match(r.message, /review held \(4ts\)/);
  assert.equal(fs.existsSync(stale), false);
});

test("open: draft, review on Opus, then two repair rounds", async () => {
  const log = [];
  const draft = async (r) => { log.push(`draft@${r.model}`);
    return { text: BAD, costUsd: 0.1 }; };
  const ask = stepAsk(async (r) => { const a = await draft(r); return a; });
  const wrapped = async (r) => { if (stepOf(r.system) === "review") {
    log.push(`review@${r.model}`); }
  return ask(r); };
  const out = await buildMaker({ live: true, ask: wrapped, read, premake,
    jobsRoot: dir, loop: config(false), clip: async () => [],
    qa: async () => [] })(
    // its own order: the held draft above is replayed for the same one
    { ...ctx, file: path.join(fs.mkdtempSync(path.join(os.tmpdir(),
      "gen-loop-open-")), "order.json") });
  assert.deepEqual(log, ["draft@claude-sonnet-5-6",
    "review@claude-opus-5-6", "draft@claude-sonnet-5-6",
    "review@claude-opus-5-6", "draft@claude-sonnet-5-6",
    "review@claude-opus-5-6"]);
  assert.equal(out.ok, false);
  assert.match(out.message, /not one h1/);
});

const wm = path.join(dir, "wm.png");
fs.writeFileSync(wm, Buffer.from([0x89, 0x50, 0x4e, 0x47, 0, 0]));
const png = Buffer.from([0x89, 0x50, 0x4e, 0x47]);
// a job of its own: a finished part on file is not made or paid again
const fresh = () => fs.mkdtempSync(path.join(os.tmpdir(), "gen-loop-job-"));

function picture(loop) {
  const log = [];
  const ask = stepAsk(async (r) => { log.push(`ask@${r.model}`);
    return { text: "a prompt", costUsd: 0.1 }; });
  const wrapped = async (r) => { if (stepOf(r.system) === "review") {
    log.push(`review@${r.model}`); }
  return ask(r); };
  const image = async (r) => { log.push(`image:${r.prompt}`);
    return { png, costUsd: 0.2 }; };
  const m = makersFor({ live: true, ask: wrapped, image, wordmark: wm,
    read, premake, jobsRoot: fresh(), loop })["website-concept-pictures"];
  return { log, run: () => m(ctx) };
}

test("a picture maker: prompt, Opus review, one render, judged",
  async () => {
    const { log, run } = picture(config(false));
    const out = await run();
    assert.deepEqual(log, ["ask@claude-sonnet-5-6",
      "review@claude-opus-5-6", "image:a prompt",
      "review@claude-opus-5-6"]);
    assert.equal(out.records[0].kind, "make");
    assert.equal(out.records[0].loop.status, "final");
    // one picture is bought, not two
    assert.ok(Math.abs(out.cost - 0.3) < 1e-9, String(out.cost));
  });

test("a picture maker under the hold: the sheet only, no picture",
  async () => {
    const { log, run } = picture(config(true));
    const out = await run();
    assert.deepEqual(log, ["ask@claude-sonnet-5-6"]);
    assert.equal(out.ok, false);
    assert.match(out.message, /review held \(4ts\)/);
  });

test("open: the Opus review sees the page at 390 and 1440 px "
  + "(fix-seat-sees)", async () => {
  const GOOD = "<html><head><title>t</title></head><body><h1>Bread by "
    + "three</h1><p>x</p></body></html>";
  const reviewed = [];
  const inner = stepAsk(async () => ({ text: GOOD, costUsd: 0.1 }));
  const ask = async (r) => { if (stepOf(r.system) === "review") {
    reviewed.push((r.files ?? []).map((f) => f.name)); }
  return inner(r); };
  await buildMaker({ live: true, ask, read, premake, jobsRoot: fresh(),
    loop: config(false), clip: async () => [], qa: async () => [] })(ctx);
  assert.ok(reviewed.length > 0);
  for (const names of reviewed) {
    assert.deepEqual(names, ["page-390-fold.png", "page-390-full.png",
      "page-1440-fold.png", "page-1440-full.png"]);
  }
});

test("nothing is built while the builder's talk is open", async () => {
  const asked = [];
  // a seat that answers with a page has not said it can build
  const ask = async (r) => { asked.push(r.task);
    return { text: BAD, costUsd: 0 }; };
  const own = fs.mkdtempSync(path.join(os.tmpdir(), "gen-loop-talk-"));
  const out = await buildMaker({ live: true, ask, read, premake,
    jobsRoot: own, loop: config(false) })({ ...ctx,
    file: path.join(own, "order.json") });
  assert.equal(out.ok, false);
  assert.match(out.message, /opening talk is not confirmed/);
  assert.equal(asked.length, 1);
});
