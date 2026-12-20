// LEDGER 4ty: the website build maker runs the five-step loop.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { buildMaker } from "./lib/website-build-maker.mjs";
import { config, stepAsk } from "./lib/gen-loop-testkit.mjs";
import { stepOf } from "./lib/gen-loop-fake.mjs";

const concept = { id: "c1", centralIdea: "one idea", palette: ["112233"],
  layout: ["hero"], heroTreatment: "glass", lookAndFeel: "calm" };
const read = () => ({ body: { landingConcepts: [concept] } });
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "gen-loop-web-"));
const order = { records: [{ artifact: "website-concept",
  files: ["c.json"] }], picks: [{ concept: "c1" }], spend: null };
const ctx = { order, jobNumber: "J", file: path.join(dir, "order.json") };
const premake = { ...JSON.parse(fs.readFileSync("org/pre-make.json",
  "utf8")), visualMaking: { paused: false } };
const BAD = "<html><h1>a</h1><h1>b</h1>";

test("held (4ts): only the Sonnet draft is made, no page is kept",
  async () => {
    const log = [];
    const ask = async (r) => { log.push(`${stepOf(r.system)}@${r.model}`);
      return { text: BAD, costUsd: 0.1 }; };
    const out = await buildMaker({ live: true, ask, read, premake,
      jobsRoot: dir, loop: config(true) })(ctx);
    assert.deepEqual(log, ["draft@claude-sonnet-5-5"]);
    assert.equal(out.ok, false);
    assert.match(out.message, /review held \(4ts\)/);
    assert.equal(out.plan.draft, BAD);
    assert.equal(fs.existsSync(path.join(dir, "build", "index.html")),
      false);
  });

test("open: draft, review on Opus, then the repair round again", async () => {
  const log = [];
  const draft = async (r) => { log.push(`draft@${r.model}`);
    return { text: BAD, costUsd: 0.1 }; };
  const ask = stepAsk(async (r) => { const a = await draft(r); return a; });
  const wrapped = async (r) => { if (stepOf(r.system) === "review") {
    log.push(`review@${r.model}`); }
  return ask(r); };
  const out = await buildMaker({ live: true, ask: wrapped, read, premake,
    jobsRoot: dir, loop: config(false), clip: async () => [] })(ctx);
  assert.deepEqual(log, ["draft@claude-sonnet-5-5",
    "review@claude-opus-5-5", "draft@claude-sonnet-5-5",
    "review@claude-opus-5-5"]);
  assert.equal(out.ok, false);
  assert.match(out.message, /not one h1/);
});
