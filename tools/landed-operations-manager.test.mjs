// Proves the E1R3 operations-manager fixes landed (F1 to F6).
import { spawnSync } from 'node:child_process';
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pack = path.join(root, "skills", "operations-manager");
const read = (rel) => fs.readFileSync(path.join(pack, rel), "utf8");
const flat = (s) => s.replace(/\s+/g, " ");
const scriptUrl = (n) => path.join(pack, "scripts", n);

function mdFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === "evals" ? [] : mdFiles(p);
    return e.name.endsWith(".md") ? [p] : [];
  });
}

function has(rel, phrase, why) {
  assert.ok(flat(read(rel)).includes(phrase),
    `${rel} is missing "${phrase}": ${why}`);
}

function routerLine(words, playbook) {
  const s = flat(read("SKILL.md"));
  for (const w of words) {
    const at = s.indexOf(`"${w}"`);
    assert.ok(at >= 0, `SKILL.md Router has no line for "${w}"`);
    const tail = s.slice(at, at + 400);
    assert.ok(tail.includes(playbook),
      `SKILL.md Router line for "${w}" does not name ${playbook}`);
  }
}

test("F1 capacity: bias step, Router words, example", () => {
  has("playbooks/capacity-planning.md", "estimating-bias check",
    "the step that corrects load for estimate overrun");
  has("playbooks/capacity-planning.md", "scripts/capacity-check.mjs",
    "the playbook must tell the agent to run the script");
  has("playbooks/capacity-planning.md", "85th percentile",
    "the overrun ratio at the 85th percentile");
  routerLine(["can we take this client", "load plan", "is the team over"],
    "capacity-planning");
  assert.ok(
    fs.existsSync(path.join(pack, "examples/capacity-bias-abu-dhabi.md")),
    "examples/capacity-bias-abu-dhabi.md (worked example) is missing");
});

test("F2 kappa: step, framework section, Router, example", () => {
  has("playbooks/quality-system.md", "chance-corrected agreement",
    "the Error log step for two coders");
  has("playbooks/quality-system.md", "scripts/agreement-kappa.mjs",
    "the playbook must tell the agent to run the script");
  has("frameworks/continuous-improvement.md", "chance-corrected agreement",
    "the Root cause before fix section");
  routerLine(["two people coded the causes", "agreement between coders",
    "kappa"], "quality-system");
  assert.ok(fs.existsSync(path.join(pack, "examples/kappa-dubai-agency.md")),
    "examples/kappa-dubai-agency.md (worked example) is missing");
});

test("F3 change price: step 6, example", () => {
  has("playbooks/scope-and-new-orders.md", "Measure the change",
    "the measure step (pricing is parked, 4qq)");
  has("examples/change-price-sharjah.md", "Parked under 4qq",
    "the example is marked parked");
  assert.ok(fs.existsSync(path.join(pack, "examples/change-price-sharjah.md")),
    "examples/change-price-sharjah.md (worked example) is missing");
});

test("F4 margin memo: steps 7 to 10, Router words, example", () => {
  const f = "playbooks/scope-and-new-orders.md";
  has(f, "check row in the model", "memo step 7");
  has(f, "Dependency risk", "memo step 8");
  has(f, "One trigger", "memo step 9");
  has(f, "never split one piece of work into two orders", "memo step 10");
  routerLine(["margin memo", "order limit", "approval limit"],
    "scope-and-new-orders");
  assert.ok(fs.existsSync(path.join(pack, "examples/margin-memo-ajman.md")),
    "examples/margin-memo-ajman.md (worked example) is missing");
});

test("F5 replay: section, Router words, example", () => {
  has("playbooks/incident-response.md", "## Replay after an outage",
    "the section after By type");
  has("playbooks/incident-response.md", "replay classification",
    "the labelling step");
  has("playbooks/incident-response.md", "scripts/replay-count.mjs",
    "the playbook must tell the agent to run the script");
  routerLine(["tool was down", "replay", "catch up the queue"],
    "incident-response");
  assert.ok(fs.existsSync(path.join(pack, "examples/replay-dubai-clinic.md")),
    "examples/replay-dubai-clinic.md (worked example) is missing");
});

test("F6 dashboard: hand-in check and sign-off draw", () => {
  has("frameworks/flow-metrics.md", "Dashboard hand-in",
    "the check at the end of Design a dashboard from a log");
  has("playbooks/bottleneck.md", "sign-off draw",
    "step 4a of the bottleneck playbook");
  has("playbooks/bottleneck.md", "scripts/signoff-draw.mjs",
    "the playbook must tell the agent to run the script");
  routerLine(["dashboard"], "playbooks/bottleneck.md");
  assert.ok(fs.existsSync(path.join(pack, "examples/signoff-draw-video.md")),
    "examples/signoff-draw-video.md (worked example) is missing");
});

test("stale phrases are gone from every pack file", () => {
  const stale = [
    /escalate to the owner/i, /the operator decides/i,
    /silence is not approval/i, /goes to the owner/i,
    /the owner decides/i, /owner's to renegotiate/i,
    /belong to the owner/i, /for the owner\b/i, /revision fee/i,
    /revision line/i, /add us as a partner/i, /share your login/i,
    /owner releases/i, /released by the owner/i, /the owner's decision/i,
  ];
  for (const f of mdFiles(pack)) {
    const text = flat(fs.readFileSync(f, "utf8"));
    for (const re of stale) {
      assert.ok(!re.test(text),
        `${path.relative(root, f)} still has the stale phrase ${re}`);
    }
  }
});

const nums = (o) => JSON.parse(JSON.stringify(o));

test("capacity-check: two fresh cases", async () => {
  const { analyse } = await import(scriptUrl("capacity-check.mjs"));
  const a = analyse({ available: 200, planned: 150,
    pairs: [[10, 10], [10, 20], [10, 10], [10, 10]] });
  assert.equal(a.n, 4);
  assert.equal(a.mean, 1.25);
  assert.equal(a.p85, 2);
  assert.equal(a.loads.estimate.load, 0.75);
  assert.equal(a.loads.mean.hours, 187.5);
  assert.equal(a.loads.p85.state, "growing");
  assert.equal(a.loads.mean.state, "settling");
  assert.equal(a.loads.mean.gap, 27.5);
  // edge: no overrun at all, load exactly at the 80 per cent line
  const b = analyse({ available: 100, planned: 80, pairs: [[5, 5]] });
  assert.equal(b.loads.p85.gap, 0);
  assert.equal(b.loads.estimate.wait, 4);
  // edge: load exactly 100 per cent is growing, never a wait factor
  const c = analyse({ available: 50, planned: 50, pairs: [[1, 1]] });
  assert.equal(c.loads.estimate.state, "growing");
  assert.equal(c.loads.estimate.wait, null);
  nums(c);
});

test("agreement-kappa: two fresh cases", async () => {
  const { kappa } = await import(scriptUrl("agreement-kappa.mjs"));
  const a = ["x", "x", "y", "y", "x", "y"];
  const b = ["x", "x", "y", "x", "x", "y"];
  const r = kappa(a, b);
  assert.equal(r.raw, 5 / 6);
  assert.ok(Math.abs(r.chance - (4 / 6 * 3 / 6 + 2 / 6 * 3 / 6)) < 1e-12);
  assert.ok(Math.abs(r.kappa - 0.6666666666666667) < 1e-9);
  assert.equal(r.verdict, "reliable");
  // edge: high raw agreement, dominant code, kappa below the line
  const c = [..."aaaaaaaaab"], d = [..."aaaaaaaaba"];
  const s = kappa(c, d);
  assert.equal(s.raw, 0.8);
  assert.ok(s.kappa < 0.6 && s.verdict === "not reliable");
  // edge: one code only, kappa undefined
  assert.equal(kappa(["a", "a"], ["a", "a"]).kappa, null);
  assert.throws(() => kappa(["a"], ["a", "b"]), /same items/);
});

test("change-price: two fresh cases", async () => {
  const { price } = await import(scriptUrl("change-price.mjs"));
  const a = price({ rate: 120, inScope: 20, over: 5, out: 10, extras: 300,
    price: 10500 });
  assert.equal(a.outCost, 1500);
  assert.equal(a.overCost, 600);
  assert.equal(a.totalPrice, 10500); // the owner's, not worked from cost
  assert.equal(a.margin, 8400);
  assert.equal(a.costOverHalf, false);
  assert.equal(a.inScopeHours, 20);
  // edge: nothing out of scope, nothing to price, never a discount
  const b = price({ rate: 95, inScope: 8, over: 0, out: 0, extras: 0,
    price: 500 });
  assert.equal(b.totalCost, 0);
  assert.throws(() => price({ rate: 95, out: 1 }), /no price/);
  assert.throws(() => price({ rate: 95, out: 1, discount: 0.1 }), /discount/);
});

test("replay-count: two fresh cases", async () => {
  const { classify } = await import(scriptUrl("replay-count.mjs"));
  const now = "2026-12-14T06:00:00Z";
  const items = [
    { id: "1", sent: true, expiry: "2026-12-14T09:00:00Z" },
    { id: "2", sent: false, expiry: "2026-12-14T05:59:59Z" },
    { id: "3", sent: false, expiry: "2026-12-14T06:00:00Z" },
    { id: "4", sent: false, expiry: "-" },
  ];
  const r = classify(items, now);
  assert.deepEqual([r.done, r.expired, r.valid], [1, 1, 2]);
  assert.equal(r.wrong, 2);
  assert.equal(r.wrongShare, 0.5);
  // edge: already sent AND past expiry counts once, as done
  const e = classify([{ id: "9", sent: true, expiry: "2020-01-01T00:00:00Z" }],
    now);
  assert.deepEqual([e.done, e.expired, e.valid, e.wrong], [1, 0, 0, 1]);
  assert.equal(classify([], now).wrongShare, 0);
});

test("signoff-draw: two fresh cases", async () => {
  const { draw } = await import(scriptUrl("signoff-draw.mjs"));
  const a = draw({ stageHours: 14, available: 20, signoffs: [
    { approver: "client releaser", items: 6, minutes: 20 },
    { approver: "agent queue", items: 9, minutes: 10 },
  ] });
  assert.equal(a.drawHours, 3.5);
  assert.equal(a.newHours, 17.5);
  assert.equal(a.oldLoad, 0.7);
  assert.equal(a.newLoad, 0.875);
  assert.equal(a.perApprover["client releaser"], 2);
  // edge: draw tips the stage past 100 per cent
  const b = draw({ stageHours: 18, available: 20, signoffs: [
    { approver: "editor", items: 30, minutes: 5 }] });
  assert.equal(b.newLoad, 1.025);
  assert.equal(b.over100, true);
});

test('we hire nobody: no freelancer capacity in pack or policy', () => {
  const out = spawnSync('git', ['grep', '-liI', 'freelanc', '--',
    'skills/operations-manager', 'evals/operations-manager',
    'agents/operations-manager', 'org/release-policy'],
  { cwd: root, encoding: 'utf8' });
  assert.equal(out.status, 1, out.stdout);
});
