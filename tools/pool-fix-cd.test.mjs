// FIX-CD (pool fixes R1-R9): phrases removed from the creative-director,
// quality-reviewer, taste, industry-playbooks and uae-market packs must
// not come back. Owned files only; the planted copy must fail.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const SKIP = [
  "frameworks/logo-identity.md", "checklists/review-bar.md",
  "owner-terms.md", "checklists/logo-sheet.md",
  "library/measured-qc/design-print-qa.md",
  "frameworks/judge-calibration.md", "website-order.md",
  "/library/logos/", "/library/cards/", "sources.md",
];
const STALE = [
  [/three-reader panel/i, "R4 reader panel"],
  [/reads correctly to a native reader/i, "R4 native reader"],
  [/\(4cx[,)]/, "R4 4cx marker"],
  [/white dialect/i, "R4 dialect default"],
  [/AED 380,000/, "R2 fee"],
  [/MENA Effie/, "R6 foreign award"],
  [/IPA Effectiveness/, "R6 foreign award"],
  [/Higgsfield|Seedance|Kling|Midjourney/, "R3 other generators"],
  [/Adobe Stock|Unsplash, its help/, "R3 stock"],
  [/silence is approval/i, "R1 silence approves"],
  [/Pass mark: 8[05] for a routine/, "R9 restated pass mark"],
  [/\(2\.5 for a pitch or flagship\)/, "R9 restated pass mark"],
  [/up to 3 sampled frames|sampled frames of a film/i, "4ox frames"],
  [/territory \(UAE or GCC\)/, "R6 GCC"],
];
const PACKS = ["creative-director", "quality-reviewer", "taste",
  "industry-playbooks", "uae-market"];

function walk(d, out = []) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (p.endsWith(".md")) out.push(p);
  }
  return out;
}
export function faults(text) {
  return STALE.filter(([re]) => re.test(text)).map(([, why]) => why);
}

test("no removed stale phrase is back in the owned packs", () => {
  const bad = [];
  for (const pk of PACKS) {
    for (const f of walk(path.join("skills", pk))) {
      if (SKIP.some((s) => f.includes(s))) continue;
      const w = faults(fs.readFileSync(f, "utf8"));
      if (w.length) bad.push(`${f}: ${w.join(", ")}`);
    }
  }
  assert.deepEqual(bad, []);
});

test("planted: a stale phrase is caught", () => {
  assert.deepEqual(faults("Arabic in Gulf white dialect, three-reader panel"),
    ["R4 reader panel", "R4 dialect default"]);
  assert.deepEqual(faults("Silence is approval; MENA Effie"),
    ["R6 foreign award", "R1 silence approves"]);
});

test("the rival bar line is in the creative-director SKILL.md", () => {
  const s = fs.readFileSync("skills/creative-director/SKILL.md", "utf8");
  assert.match(s, /Rival bar/);
  assert.match(s, /4mw/);
});

test("round 2: no AED figure, cost sheet or Arabic editor line", () => {
  const files = ["frameworks/production-quotes.md",
    "frameworks/production-budgets.md", "library/j9/studio-capacity.md",
    "frameworks/small-budget-ideas.md", "library/m15/route-choice.md",
    "library/m15/playbook-route-for-brief.md"];
  const bad = [];
  for (const f of files) {
    const t = fs.readFileSync(`skills/creative-director/${f}`, "utf8");
    if (/\bAED\b|\bVAT\b|cost sheet|day rate/i.test(t.replace(
      /no day rate, fee or\nfigure in dirhams/, ""))) bad.push(f);
  }
  assert.deepEqual(bad, []);
  assert.equal(/Arabic editor'?s dated line/.test(
    fs.readFileSync("skills/creative-director/checklists/pre-handoff.md",
      "utf8")), false);
});
