// Proves the E1R3 managing-director fixes landed and stay landed.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { run } from "../skills/managing-director/scripts/agency-sums.mjs";

const ROOT = "skills/managing-director";
const norm = (s) => s.toLowerCase().replace(/\s+/g, " ");
const read = (p) => norm(readFileSync(join(ROOT, p), "utf8"));

function mdFiles(dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) return mdFiles(p);
    return p.endsWith(".md") ? [p] : [];
  });
}

function has(file, phrase) {
  assert.ok(read(file).includes(phrase.toLowerCase()),
    `${file} is missing the step/phrase "${phrase}"`);
}

function lacks(file, phrase) {
  assert.ok(!read(file).includes(phrase.toLowerCase()),
    `${file} still says "${phrase}"`);
}

function routerLine(words) {
  const text = read("SKILL.md");
  for (const w of words) {
    assert.ok(text.includes(w.toLowerCase()),
      `SKILL.md Task words has no Router line for "${w}"`);
  }
  return text;
}

function nearBefore(words, playbookPath) {
  const text = read("SKILL.md");
  const at = text.indexOf(words[0].toLowerCase());
  const chunk = text.slice(at, at + 700);
  assert.ok(chunk.includes(playbookPath),
    `SKILL.md line for "${words[0]}" does not name ${playbookPath}`);
}

test("F1 sensitive season and wrong offer", () => {
  const f = "playbooks/escalation-handling.md";
  has(f, "first contact is a written message");
  has(f, "no call.");
  lacks(f, "first contact is a call");
  has(f, "posting window");
  has(f, "standing content rule");
  has(f, "never write or say that the offer was unauthorised");
  routerLine(["daytime food", "mourning week",
    "the agent sent an offer we cannot honour"]);
  nearBefore(["daytime food"], "playbooks/escalation-handling.md");
});

test("F2 contract exits and payment terms", () => {
  const f = "frameworks/proposal-and-sow-anatomy.md";
  has(f, "a mutual exit is still a cancellation right");
  has(f, "pay-when-paid: decline");
  has("checklists/proposal-checks.md", "mutual exit");
  has("checklists/sign-off-checks.md", "mutual exit");
  routerLine(["either party may end", "terminate for convenience",
    "pay when paid"]);
  nearBefore(["either party may end"],
    "frameworks/proposal-and-sow-anatomy.md");
});

test("F3 cost to serve and break-even churn", () => {
  has("playbooks/ai-package-pricing.md", "run it for every package");
  has("frameworks/ai-agency-pricing.md", "run it for every package");
  const f = "frameworks/pricing-under-pressure.md";
  has(f, "break-even churn");
  has(f, "p = 1 - (f x (1 - d) - c) / (f - c)");
  routerLine(["which of these packages", "walk-away chance"]);
  nearBefore(["which of these packages"], "playbooks/ai-package-pricing.md");
});

test("F4 agency model and a lost source", () => {
  has("frameworks/agency-economics.md", "a saving is not margin");
  has("frameworks/margin-and-risk-budgets.md", "a saving is not margin");
  has("frameworks/agency-economics.md",
    "gross profit over its full annual flow");
  routerLine(["finance saving", "target margin", "referral source"]);
});

test("F5 receivables: read the due dates first", () => {
  const f = "frameworks/pipeline-and-cash-flow.md";
  has(f, "## read the invoice dates before the cash plan");
  has(f, "overdue before not yet due");
  routerLine(["bank limit", "facility"]);
  nearBefore(["bank limit"], "frameworks/pipeline-and-cash-flow.md");
});

test("F6 pitches under a capacity limit", () => {
  has("frameworks/pitch-qualification.md", "plan for all wins");
  has("playbooks/win-new-business.md", "plan for all wins");
  nearBefore(["should we pitch when"], "playbooks/win-new-business.md");
});

test("F7 replies to non-marketers and regulated clients", () => {
  const f = "frameworks/client-honesty.md";
  has(f, "the request comes first");
  has(f, "no creator is booked until");
  has(f, "[unverified]");
  routerLine(["the owner wants tiktok", "creators for a clinic"]);
  nearBefore(["the owner wants tiktok"], "frameworks/client-honesty.md");
});

test("F8 rebates and a week of concessions", () => {
  has("frameworks/decision-rights.md", "running tally of concessions");
  has("frameworks/media-money-and-transparency.md", "passed on or credited");
  has("frameworks/media-money-and-transparency.md", "breaks at-cost");
});

test("F9 catalogue packages and campaign pricing", () => {
  const f = "playbooks/pricing-and-packaging.md";
  has(f, "five services, each on its own order");
  has(f, "no all-in-one package, bundle or bundle discount");
  for (const p of [f, "frameworks/ai-agency-pricing.md",
    "examples/positioning-and-catalogue-case.md"]) {
    lacks(p, "all in one plus full rework");
    lacks(p, "3,000");
  }
});

const STALE = [
  /escalat\w* to the owners?/, /the operator decides/,
  /silence is not approval/, /revision (line|fee)/, /extra revision/,
  /add us as a partner/, /invite [^.]{0,40} as admin/, /share your login/,
  /reply to (the client's )?(dms|whatsapp)/, /property (client|sector)/,
  /raise[^.]{0,40}with the owners?/, /prepared for the owner/,
  /(?<!nothing )goes? to the owner/, /the owner decides/, /to the owners\b/,
  /kept by agreement/, /owner'?s? decision/,
];

test("stale phrases are gone from every .md in the pack", () => {
  for (const file of mdFiles(ROOT)) {
    if (file.endsWith("sources.md")) continue;
    const text = norm(readFileSync(file, "utf8"));
    for (const re of STALE) {
      assert.ok(!re.test(text), `${file} still has a stale phrase: ${re}`);
    }
  }
});

test("script: cost-to-serve on two fresh cases", () => {
  const a = run(["cost-to-serve", "--sheet", "205", "--price", "1030",
    "--checks", "100", "--reruns", "50", "--pieces", "9"]);
  assert.match(a, /price = the owner's fixed price = AED 1030/);
  assert.match(a, /gap per month = AED 0/);
  const b = run(["cost-to-serve", "--sheet", "300", "--price", "1500",
    "--checks", "1200", "--reruns", "100", "--pieces", "10"]);
  assert.match(b, /gap per month = AED 100; per piece = AED 10/);
});

test("script: break-even-churn on two fresh cases", () => {
  const a = run(["break-even-churn", "--fee", "200000", "--cut", "0.2",
    "--cost", "100000"]);
  assert.match(a, /AED 60000; hold: .* = AED 60000/);
  assert.match(a, /40\.0%/);
  const b = run(["break-even-churn", "--fee", "90000", "--cut", "0",
    "--cost", "30000"]);
  assert.match(b, /0\.0%/);
});

test("script: ageing, an invoice due today is not overdue", () => {
  const a = run(["ageing", "--today", "2027-01-10", "x1:2026-12-11:30:500",
    "x2:2026-11-01:30:700"]);
  assert.match(a, /x1: due 2027-01-10, due today, not yet overdue/);
  assert.match(a, /overdue AED 700; not yet due AED 500/);
  const b = run(["ageing", "--today", "2027-03-01", "y:2027-03-01:0:90"]);
  assert.match(b, /overdue AED 0; not yet due AED 90/);
});

test("script: source-loss on two fresh cases", () => {
  const a = run(["source-loss", "--revenue", "300000", "--gp", "50",
    "--profit", "100000"]);
  assert.match(a, /AED 150000 a year beside profit AED 100000 \(150\.0%/);
  const b = run(["source-loss", "--revenue", "120000", "--gp", "25",
    "--profit", "60000"]);
  assert.match(b, /AED 30000 a year/);
});

test("script: tally exactly on the limit passes, over blocks", () => {
  const a = run(["tally", "--limit", "1000", "A:600:2026-12-01",
    "A:400:2026-12-02"]);
  assert.match(a, /= AED 1000 -> within limit/);
  const b = run(["tally", "--limit", "1000", "B:600:2026-12-01",
    "B:401:2026-12-02"]);
  assert.match(b, /CONTROL FAILURE/);
});
