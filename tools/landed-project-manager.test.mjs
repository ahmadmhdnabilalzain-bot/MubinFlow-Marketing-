import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
const S = "../skills/project-manager/scripts";
const { jointChance } = await import(`${S}/joint-chance.mjs`);
const { earnedValue } = await import(`${S}/earned-value.mjs`);
const { backPlan } = await import(`${S}/back-plan.mjs`);

const ROOT = "skills/project-manager";
const WE = "library/worked-examples/";
const read = (f) => {
  const p = path.join(ROOT, f);
  assert.ok(fs.existsSync(p), `${p} is missing`);
  return fs.readFileSync(p, "utf8");
};
const flat = (t) => t.toLowerCase().replace(/\s+/g, " ");
const has = (file, phrase) => assert.ok(
  flat(read(file)).includes(flat(phrase)),
  `${ROOT}/${file} lacks "${phrase}"`);
const mdFiles = (d) => fs.readdirSync(d, { withFileTypes: true })
  .flatMap((e) => e.isDirectory() ? mdFiles(path.join(d, e.name))
    : e.name.endsWith(".md") ? [path.join(d, e.name)] : []);

// Router line: the line holding `words` names `playbook`.
function router(words, playbook) {
  const skill = read("SKILL.md");
  const i = skill.toLowerCase().indexOf(`"${words}`.toLowerCase());
  assert.ok(i >= 0, `SKILL.md Router has no line for "${words}"`);
  const block = skill.slice(i, i + 400);
  assert.ok(block.includes(playbook),
    `SKILL.md Router line for "${words}" does not name ${playbook}`);
}

test("F1 independence test: playbook, framework, router, example", () => {
  has("playbooks/estimate-and-schedule.md", "independence test");
  has("frameworks/critical-path-and-buffers.md", "## Independence test");
  router("chance we hit the date", "playbooks/estimate-and-schedule.md");
  router("two paths merge", "playbooks/estimate-and-schedule.md");
  has(WE + "alain-launch-independence.md", "independence test");
});

test("F2 agreed rule is the board figure, silence rule, status set", () => {
  has("frameworks/progress-and-earned-value.md",
    "agreed rule is the board figure");
  has("frameworks/progress-and-earned-value.md", "hour 48");
  has("playbooks/run-cadence.md", "silence on a preview");
  has("playbooks/run-cadence.md", "estimate to complete");
  router("silence on a preview", "playbooks/run-cadence.md");
  router("client has not replied", "playbooks/run-cadence.md");
  has(WE + "sharjah-furniture-earned-value.md",
    "agreed rule is the board figure");
});

test("F3 a date that cannot hold: step 9a, router, example", () => {
  has("playbooks/estimate-and-schedule.md", "9a.");
  has("playbooks/estimate-and-schedule.md", "date that cannot hold");
  has("playbooks/estimate-and-schedule.md", "not priced: cost sheet");
  router("back-plan", "playbooks/estimate-and-schedule.md");
  router("launch date", "playbooks/estimate-and-schedule.md");
  router("campaign window", "playbooks/estimate-and-schedule.md");
  has(WE + "rak-launch-date-cannot-hold.md", "date that cannot hold");
});

test("F4 time from own data in launch runbook step 6", () => {
  has("playbooks/launch-runbook.md", "time from own data");
  has("playbooks/launch-runbook.md", "two possible windows");
  router("what hour do we send", "playbooks/launch-runbook.md");
  has(WE + "dubai-grocery-push-hour.md", "time from own data");
});

test("F5 turnaround term and approval matrix", () => {
  has("playbooks/tender-costing.md", "service remedy");
  has("frameworks/delivery-metrics.md", "service remedy");
  has("playbooks/change-control.md", "## Approval matrix");
  has("playbooks/change-control.md", "item by item");
  router("turnaround within", "playbooks/tender-costing.md");
  router("service credit", "playbooks/tender-costing.md");
  router("late penalty", "playbooks/tender-costing.md");
  router("a batch of changes", "playbooks/change-control.md");
  has(WE + "retainer-turnaround-clause.md", "service remedy");
  has(WE + "fujairah-change-batch.md", "item by item");
});

test("stale phrases are gone from every pack file", () => {
  const stale = ["silence is not approval", "silence is read as yes",
    "never treated as acceptance", "acceptance by silence: reject",
    "the owner decides", "ask the owner to choose",
    "escalate to the owner", "the operator decides",
    "the owner releases", "the owner and the signatory",
    "revision fee", "revision line", "add us as a partner",
    "share your login"];
  for (const f of mdFiles(ROOT)) {
    const t = flat(fs.readFileSync(f, "utf8"));
    for (const s of stale) {
      assert.ok(!t.includes(s), `${f} still says "${s}"`);
    }
  }
});

test("new rules are in place at the corrected lines", () => {
  has("playbooks/consolidate-feedback.md", "after 48 hours");
  has("playbooks/scope-and-acceptance.md", "48 hours");
  has("playbooks/supplier-booking.md", "managing director");
  has("frameworks/budget-and-commercials.md", "managing director");
  has("playbooks/change-control.md", "does not agree to scope");
});

test("scripts: joint chance", () => {
  assert.ok(Math.abs(jointChance(0.9, 0.5).product - 0.45) < 1e-9);
  const s = jointChance(0.9, 0.5, { shared: true });
  assert.ok(s.lowerOfTwo === 0.5 && s.promiseAt < s.lowerOfTwo);
});

test("scripts: earned value silence rule", () => {
  // 4ry: silence counts at 48 hours, no longer at 24 for a final
  const r = earnedValue({ pv: 100, ac: 50, bac: 200, items: [
    { name: "a", weight: 100, state: "preview", hoursSince: 47,
      service: "social", final: true },
    { name: "b", weight: 100, state: "preview", hoursSince: 48,
      service: "social" },
    // 4rm: a website or a logo is never approved by silence
    { name: "c", weight: 100, state: "preview", hoursSince: 200,
      service: "website" },
    { name: "d", weight: 100, state: "preview", hoursSince: 200 }] });
  assert.equal(r.ev, 100);
  assert.deepEqual(r.lines.map((l) => l.c), [0, 1, 0, 0]);
});

test("scripts: back-plan finds start and preview", () => {
  const r = backPlan({ due: "2027-05-14", days: 3,
    holidays: ["2027-05-10"] });
  assert.equal(r.preview, "2027-05-06");
  assert.equal(r.latestStart, "2027-05-03");
});
