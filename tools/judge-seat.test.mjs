// FIX-EXAM-3: the blind judge sits as its own seat. Its reasons are
// never client copy, so the copy gate does not read them; a maker's
// copy with the same words is still checked.
import test from "node:test";
import assert from "node:assert/strict";
import { agentOf, assemble, checkOutput }
  from "./lib/model-door.mjs";
import { JUDGE_SEAT } from "./lib/bar-judge.mjs";

const REASON = "Set B ranks last: the copy calls the client a small "
  + "shop and the offer modest, a basic site will do.";
const svc = { service: "seo-geo" };

test("the judge seat resolves to the creative director's knowledge",
  () => {
    assert.equal(JUDGE_SEAT, "creative-director");
    assert.equal(agentOf(JUDGE_SEAT), "creative-director");
    const j = assemble(JUDGE_SEAT, undefined, svc);
    const d = assemble("creative-director", undefined, svc);
    assert.deepEqual(j.packs, d.packs);
    assert.equal(j.rules.version, d.rules.version);
  });

test("a judge reason with 'small' passes the copy gate", async () => {
  const k = assemble(JUDGE_SEAT, undefined, { ...svc, blind: true });
  assert.deepEqual(k.checks, []);
  assert.deepEqual(await checkOutput(k, REASON), []);
});

test("a maker's copy with the same word is still checked", async () => {
  for (const role of ["copywriter", "creative-director",
    "marketing-strategist", "social-media-manager"]) {
    const k = assemble(role, undefined, svc);
    const faults = await checkOutput(k, REASON);
    assert.ok(faults.length > 0, `${role} copy must still be checked`);
  }
});

test("only a blind call is unchecked; the director's own is not", () => {
  const svcBlind = { ...svc, blind: true };
  assert.deepEqual(assemble(JUDGE_SEAT, undefined, svcBlind).checks, []);
  assert.ok(assemble(JUDGE_SEAT, undefined, svc).checks.length > 0);
});

// The judge's real path: bar-judge through the door, with a fake model
// process. A reason that says "small" is not copy and is not thrown.
import { EventEmitter } from "node:events";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { PassThrough, Writable } from "node:stream";
import { useSpawn } from "./lib/claude-spawn.mjs";
import { barJudge, seatModel } from "./lib/bar-judge.mjs";
import { jobDir, readUsage } from "./lib/usage.mjs";
// a hold file that says open: the judge is a stand-in here
function openHoldFile() {
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'js-hold-')),
    'hold.json');
  fs.writeFileSync(f, JSON.stringify({ held: false, needs: [] }));
  return f;
}

const fake = (text) => (_c, args) => {
  const p = new EventEmitter();
  p.stdout = new PassThrough(); p.stderr = new PassThrough();
  p.stdin = new Writable({ write(_b, _e, cb) { cb(); }, final(cb) {
    p.stdout.end(`${JSON.stringify({ type: "result", result: text,
      is_error: false, total_cost_usd: 0, session_id: "t", usage: {},
      modelUsage: { [seatModel()]: {} } })}\n`);
    p.emit("close", 0); cb();
  } });
  return p;
};

test("the judge goes through the door as its own seat", async () => {
  const env = { ...process.env };
  const jobs = fs.mkdtempSync(path.join(os.tmpdir(), "judge-"));
  process.env.MF_JOBS_ROOT = jobs;
  process.env.MF_JUDGING_HOLD_FILE = openHoldFile();
  useSpawn(fake(JSON.stringify({ setRanks: ["A", "B"],
    conceptRanks: ["A1", "B1"],
    reasons: { A: "a small, modest answer", B: "a basic plan" } })));
  try {
    const r = await barJudge({ sets: { ours: ["x"], fresh: ["y"] },
      seed: 3, vision: "a shop", job: "INT-judge-seat",
      service: "seo-geo" }, { ensure: async () => {} });
    assert.equal(typeof r.oursWins, "boolean");
    const lines = readUsage(jobDir(jobs, "INT-judge-seat"));
    assert.equal(lines.at(-1).role, "creative-director");
    assert.notEqual(lines.at(-1).outcome, "breach");
  } finally {
    useSpawn(null);
    for (const k of ["MF_JOBS_ROOT", "MF_JUDGING_HOLD_FILE"]) {
      if (env[k] === undefined) delete process.env[k];
      else process.env[k] = env[k];
    }
    fs.rmSync(jobs, { recursive: true, force: true });
  }
});
