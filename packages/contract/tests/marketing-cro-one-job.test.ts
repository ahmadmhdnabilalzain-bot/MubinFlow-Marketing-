// The Conversion Specialist has one job: before the client approves a
// website, check that every built page leads a visitor to contact or
// buy. Every place the contract names the seat is listed here; a new
// one, or an old one left behind, fails.
import { describe, expect, it } from "vitest";
import * as contract from "../src/index";

const SEAT = "cro-specialist";

/** Where the seat is named in the contract's own lists and tables. The
 * schemas take any agent's id, so they are not walked. */
function named(v: unknown, at: string, out: Set<string>, seen: Set<object>) {
  // a sentence that names the seat counts, as an id does
  if (typeof v === "string" && v.includes(SEAT)) out.add(at);
  if (typeof v !== "object" || v === null || seen.has(v)) return;
  if ((v as { _zod?: unknown })._zod !== undefined) return;
  seen.add(v);
  if (v instanceof Set || Array.isArray(v)) {
    for (const x of v) {
      const id = (x as { id?: unknown })?.id;
      named(x, typeof id === "string" ? `${at}.${id}` : at, out, seen);
    }
  } else {
    for (const [k, x] of Object.entries(v)) {
      if (k === SEAT) out.add(`${at}.{key}`);
      named(x, `${at}.${k}`, out, seen);
    }
  }
  seen.delete(v);
}

/** The one job: the seat itself, its manager's team, its check of the
 * built site, and what it reads or reviews to make that check. The
 * landing page build's row goes with that document. */
const ONE_JOB = [
  "MARKETING_AGENTS.cro-specialist.id",
  "MARKETING_AGENTS.performance-lead.manages",
  "MARKETING_ARTIFACTS.cro-audit.producer",
  "MARKETING_ARTIFACTS.landing-page-build.consumers",
  "MARKETING_ARTIFACTS.landing-page-build.reviewers",
  "MARKETING_ARTIFACTS.qa-report.consumers",
  "MARKETING_ARTIFACTS.qa-report.reviewers",
  "MARKETING_ARTIFACTS.website-brief.consumers",
  "MARKETING_ARTIFACTS.website-build.consumers",
  "MARKETING_ARTIFACTS.website-build.reviewers",
  "MARKETING_ARTIFACTS.website-copy.consumers",
  "MARKETING_STAGES.execution.steps",
];

describe("the conversion specialist", () => {
  it("is named for its one job and no other", () => {
    const out = new Set<string>();
    for (const [k, v] of Object.entries(contract)) {
      named(v, k, out, new Set());
    }
    expect([...out].sort()).toEqual(ONE_JOB);
  });
  it("has no section of its own in the optimisation plan", () => {
    const body = contract.MARKETING_REGISTRY["optimisation-plan"].schema;
    expect(JSON.stringify(body.shape.body.shape.actionsBySpecialist.shape
      .entries ?? Object.keys(body.shape.body.shape.actionsBySpecialist
      .shape))).not.toContain(SEAT);
  });
});
