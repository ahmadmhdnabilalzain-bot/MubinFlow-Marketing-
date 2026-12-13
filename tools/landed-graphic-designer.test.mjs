// Proves the E1R3 graphic-designer fixes landed and stay landed.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join } from "node:path";
import { execFileSync } from "node:child_process";

const ROOT = "skills/graphic-designer";
const read = (p) => readFileSync(join(ROOT, p), "utf8");
const flat = (s) => s.replace(/\s+/g, " ");

function walk(dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}
const allMd = () => walk(ROOT).filter((p) => p.endsWith(".md"));

function routerLine(word) {
  const router = read("SKILL.md").split("## Router")[1].split("Judgement")[0];
  const items = router.split(/\n(?=- ")/);
  const hit = items.find((i) => i.includes(`"${word}"`));
  assert.ok(hit, `SKILL.md Router has no line with "${word}"`);
  return flat(hit);
}

function has(file, phrase) {
  assert.ok(flat(read(file)).includes(phrase),
    `${file} is missing "${phrase}"`);
}

function routes(words, playbook) {
  for (const w of words) {
    const line = routerLine(w);
    assert.ok(line.includes(playbook),
      `Router line for "${w}" does not name ${playbook}`);
  }
}

test("F1 conflicts, season, claims", () => {
  const pb = "playbooks/release-unsigned-work.md";
  for (const p of ["conflict register", "claim strength",
    "window-clash.mjs", "swipe direction",
    "written confirmation that the client holds", "change order"]) {
    has(pb, p);
  }
  routes(["two prices", "offer window", "claim changed after approval"], pb);
  const ex = read("examples/mazaya-sale-conflicts.md");
  for (const p of ["conflict register", "claim strength",
    "CONFLICT:", "written confirmation that the client holds"]) {
    assert.ok(flat(ex).includes(p), `worked example lacks "${p}"`);
  }
  has("checklists/pre-handoff.md", "logical order");
});

test("F2 platform against first-party log", () => {
  const pb = "playbooks/paid-ads.md";
  for (const p of ["first-party log", "reconcile-leads.mjs",
    "consent-and-privacy.md", "double-fire", "duplicate rows"]) {
    has(pb, p);
  }
  routes(["leads", "platform says", "server log", "iOS"], pb);
  has("examples/fujairah-dive-leads.md", "first-party log");
});

test("F3 barcode and curved labels", () => {
  const f = "frameworks/packaging-and-finishing.md";
  for (const p of ["Barcodes and curved labels", "check digit",
    "NUMBER HELD", "gtin-check.mjs", "ladder", "scan test"]) {
    has(f, p);
  }
  routes(["barcode", "GTIN", "check digit", "bottle label", "curved"], f);
  has("examples/tea-tin-barcode.md", "check digit");
});

test("F4 spread loss and PDF flavour", () => {
  has("frameworks/print.md", "supply the flavour the printer names");
  has("playbooks/prepare-print-files.md",
    "supply the flavour the printer names");
  has("frameworks/print.md", "spread");
  has("frameworks/print.md", "3 mm each side");
  for (const f of ["frameworks/print.md", "playbooks/prepare-print-files.md"]) {
    assert.ok(!/send PDF\/X-4/.test(flat(read(f))),
      `${f} still says to send PDF/X-4 when the printer is silent`);
  }
  has("examples/brochure-24-page.md", "supply the flavour the printer names");
});

test("F5 digit classes", () => {
  has("playbooks/bilingual.md", "weak number classes");
  has("frameworks/arabic-type.md", "weak number classes");
  has("examples/arabic-price-poster.md", "weak number classes");
});

test("F6 template work routed and owned", () => {
  routes(["letterhead", "forms", "every branch", "fonts missing on some Macs"],
    "playbooks/template-system.md");
  has("playbooks/template-system.md", "adoption count");
});

test("F7 colour complaint after the run", () => {
  const pb = "playbooks/press-and-screen-on-site.md";
  has(pb, "A colour complaint after the run");
  has(pb, "reference on the job stock");
  routes(["the print looks different", "the proof was fine"], pb);
});

test("stale lines are gone pack-wide", () => {
  const stale = [
    /The owner decides deletions/i,
    /approval chain sits with\s+the owner/i,
    /escalate to the owners?/i,
    /the operator decides/i,
    /silence is not approval/i,
    /revision (fee|line)/i,
    /add us as a partner/i,
    /invite[^.\n]{0,40} as admin/i,
    /share your login/i,
  ];
  for (const f of allMd()) {
    const text = readFileSync(f, "utf8");
    for (const re of stale) {
      assert.ok(!re.test(text), `${f} still has stale phrase ${re}`);
    }
  }
  has("frameworks/naming.md", "managing director settles");
});

const run = (script, args) => {
  try {
    const out = execFileSync("node", [join(ROOT, "scripts", script), ...args],
      { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
    return { code: 0, out };
  } catch (e) {
    return { code: e.status, out: `${e.stdout}${e.stderr}` };
  }
};

test("window-clash: overlap, one shared day, none", () => {
  const a = run("window-clash.mjs", ["2027-03-01", "2027-03-12",
    "eid:2027-03-09:2027-03-11", "ramadan:2027-02-08:2027-03-08"]);
  assert.equal(a.code, 1);
  assert.match(a.out, /eid: 2027-03-09 to 2027-03-11 \(3 d\)/);
  assert.match(a.out, /ramadan: 2027-03-01 to 2027-03-08 \(8 d\)/);
  const edge = run("window-clash.mjs", ["2027-03-09", "2027-03-20",
    "eid:2027-03-07:2027-03-09"]);
  assert.equal(edge.code, 1);
  assert.match(edge.out, /\(1 d\)/);
  const none = run("window-clash.mjs", ["2027-04-01", "2027-04-10",
    "eid:2027-03-07:2027-03-09"]);
  assert.equal(none.code, 0);
  assert.equal(run("window-clash.mjs", ["2027-13-01", "x"]).code, 2);
});

test("reconcile-leads: factor, none, over the log", () => {
  const a = run("reconcile-leads.mjs", ["--log", "90", "--platform",
    "ios=64,android=30,desktop=10", "--factor", "ios:2"]);
  assert.match(a.out, /reconciled 72;/);
  assert.match(a.out, /gap -18 /);
  const none = run("reconcile-leads.mjs", ["--log", "50", "--platform",
    "ios=20,android=33"]);
  assert.match(none.out, /reconciled 53;/);
  assert.match(none.out, /gap \+3 /);
  assert.match(none.out, /duplicates/);
  const level = run("reconcile-leads.mjs", ["--log", "40", "--platform",
    "ios=20,android=20"]);
  assert.match(level.out, /gap 0 /);
  assert.equal(run("reconcile-leads.mjs", ["--log", "0",
    "--platform", "ios=1"]).code, 2);
});

test("gtin-check: valid, check digit 0, bad, bad length", () => {
  assert.equal(run("gtin-check.mjs", ["9501101530003"]).code, 0);
  const zero = run("gtin-check.mjs", ["4012345678970"]);
  assert.equal(zero.code, 0, `check digit 0 should pass: ${zero.out}`);
  const bad = run("gtin-check.mjs", ["9501101530004"]);
  assert.equal(bad.code, 1);
  assert.match(bad.out, /NUMBER HELD/);
  assert.ok(!/9501101530003/.test(bad.out),
    "must not print a corrected number");
  assert.equal(run("gtin-check.mjs", ["12345"]).code, 2);
  assert.equal(run("gtin-check.mjs", ["96385074"]).code, 0);
});
