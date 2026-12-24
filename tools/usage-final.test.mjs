// Every final delivery needs a signed usage-report (LEDGER 4la): the
// lifecycle says so, and a release that is neither a final delivery nor
// a named input or paper fails here until someone classifies it.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const json = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), "utf8"));
const life = Object.assign({}, ...fs.readdirSync(
  path.join(ROOT, "org/lifecycle")).map((f) => json(`org/lifecycle/${f}`)
  .artifacts));
const { services } = json("org/services.json");

// What leaves the agency as the client's finished work. No email
// campaign is one: we make none for clients (LEDGER 4uf).
const FINAL = ["website-launch", "campaign-build", "seo-change-set",
  "landing-page-build", "business-kit",
  "service-update"];
// A piece of a calendar is covered by the report of its cycle: the
// weekly service-update needs a signed usage-report for the cycle.
const COVERED = "covered by the cycle report";
// Released, but not a delivery: an input to later work, or paper.
const NOT_FINAL = {
  "client-brief": "input", "access-checklist": "input",
  "onboarding-pack": "input", "arabic-brand-sheet": "input",
  "agency-recommendation": "input", "marketing-strategy": "input",
  "budget-allocation": "input", "brand-guidelines": "input",
  "creative-direction": "input", "content-calendar": "input",
  "community-rules": "input", "paid-media-plan": "input",
  "lifecycle-map": "input", "landing-page-spec": "input",
  "website-concept": "input", "website-copy": "input",
  "website-brief": "input", "website-motion-choice": "input",
  "logo-brief": "input", "logo-routes": "input", "service-plan": "input",
  "request-routing": "commercial paper", "client-update": "status note",
  "copy-deliverable": COVERED, "design-deliverable": COVERED,
  "video-deliverable": COVERED, "client-report": "report",
  "paid-report": "report", "ranking-report": "report",
};
const needsReport = (id) => (life[id]?.needs ?? [])
  .some((n) => n.artifact === "usage-report" && n.status === "signed-off");

test("every final delivery of every service needs a signed usage-report",
  () => {
    const seen = new Set();
    for (const s of services.filter((x) => x.id !== "agency-only")) {
      for (const a of s.artifacts) {
        if (!life[a]?.release) continue;
        seen.add(a);
        assert.ok(FINAL.includes(a) || a in NOT_FINAL,
          `${s.id}/${a} releases work: classify it as final or not`);
        if (FINAL.includes(a)) {
          assert.ok(needsReport(a), `${s.id}/${a} lacks a signed usage-report`);
        }
      }
    }
    for (const f of FINAL) assert.ok(seen.has(f), `${f} is in no service`);
  });

test("a usage-report never needs a final delivery (no loop)", () => {
  assert.deepEqual(life["usage-report"].needs, []);
});
