// LEDGER 4ty at the lifecycle level: draft = the maker's for-review
// filing, review = the sign-off on Opus, adjust = the revision after a
// return, final = the sign-off. While 4ua holds nothing is signed off.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { lifecycleOf } from "./lib/gen-loop-lifecycle.mjs";
import { runStep } from "./lib/make-host.mjs";
import { config } from "./lib/gen-loop-testkit.mjs";

const spec = (kind) => ({ kind, artifact: "client-brief", agent: "x",
  jobNumber: "J-1", runsDir: os.tmpdir() });
const SV = ["always", "website"];

test("the maker's step carries the pool before its first message", () => {
  const lc = lifecycleOf(spec("start"), { loop: config(true) }, SV);
  assert.equal(lc.held, false);
  assert.match(lc.block, /## segment website\//);
  assert.match(lc.block, /## segment always\//);
});

test("makers run on Sonnet, signers on Opus, a trial's model wins", () => {
  const c = { loop: config(true) };
  assert.equal(lifecycleOf(spec("start"), c, SV).modelFor("claude-opus-5-6"),
    "claude-sonnet-5-6");
  assert.equal(lifecycleOf(spec("submit"), c, SV).modelFor("x"),
    "claude-sonnet-5-6");
  assert.equal(lifecycleOf(spec("sign-off"), c, SV).modelFor(
    "claude-sonnet-5-6"), "claude-opus-5-6");
  const trial = { loop: config(true), model: "claude-sonnet-5-6" };
  assert.equal(lifecycleOf(spec("sign-off"), trial, SV).modelFor("z"),
    "claude-sonnet-5-6");
});

test("while 4ua holds a sign-off is not run; a maker's step is", () => {
  assert.equal(lifecycleOf(spec("sign-off"), { loop: config(true) }, SV)
    .held, true);
  assert.equal(lifecycleOf(spec("sign-off"), { loop: config(false) }, SV)
    .held, false);
  assert.equal(lifecycleOf(spec("start"), { loop: config(true) }, SV)
    .held, false);
});

test("runStep refuses the sign-off under the hold, before any call",
  async () => {
    const r = await runStep({}, spec("sign-off"), { loop: config(true),
      session: { run: async () => { throw new Error("must not run"); } } });
    assert.equal(r.ok, false);
    assert.equal(r.held, true);
    assert.match(r.why, /review held \(4ua\)/);
  });

test("each step files a loop record beside its run", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lc-"));
  const s = { ...spec("start"), runsDir: dir };
  const lc = lifecycleOf(s, { loop: config(true) }, SV);
  const rec = lc.write(dir, { ok: true, model: "claude-sonnet-5-6" });
  assert.equal(rec.stage, "draft");
  assert.equal(rec.status, "filed-for-review");
  const file = path.join(dir, "client-brief-x-start.loop.json");
  assert.deepEqual(JSON.parse(fs.readFileSync(file, "utf8")), rec);
  assert.ok(rec.pool.segments.every((x) => x.sha));
});

test("an Opus seat makes and signs on Opus; the account manager is "
  + "always Sonnet", () => {
  const c = { loop: config(true) };
  const of = (agent, kind) => lifecycleOf({ ...spec(kind), agent }, c, SV)
    .modelFor("claude-sonnet-5-6");
  for (const kind of ["start", "submit", "sign-off"]) {
    assert.equal(of("client-onboarding", kind), "claude-opus-5-6", kind);
    assert.equal(of("account-manager", kind), "claude-sonnet-5-6", kind);
  }
  assert.equal(of("copywriter", "start"), "claude-sonnet-5-6");
  assert.equal(of("copywriter", "sign-off"), "claude-opus-5-6");
});
