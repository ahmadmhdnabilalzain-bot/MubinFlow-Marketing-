// A need that another document may meet (`anyOf`): a generation plan
// starts from a signed production plan, or from a website build of the
// same piece that is in progress. No other row changes its rule.
import { describe, expect, it } from "vitest";
import { MARKETING_LIFECYCLE } from "@payroll/contract";
import { marketingCanStart } from "../../src/marketing/gates";
import { marketingPlanTriggers } from "../../src/marketing/plan-triggers";
import { FULL_SCOPE } from "./walkthrough-kit";

const have = (artifact: string, status: string, key?: string) => ({
  artifact, version: 1, status, clientApproved: true, period: "2026-12-01-31d",
  ...(key ? { key } : {}) });
const ask = (docs: object[], key: string) => marketingCanStart(
  "generation-plan" as never, docs as never, { scope: FULL_SCOPE,
    period: "2026-12-01-31d", key, conditions: ["piece-is-generated"] });
const names = (r: ReturnType<typeof ask>) => r.missing.map((m) => m.artifact);

describe("a generation plan starts from a build in progress", () => {
  it("starts from a signed production plan, as before", () => {
    expect(ask([have("production-plan", "signed-off", "k1")], "k1").ok)
      .toBe(true);
  });
  it("waits for the production plan when there is nothing else", () => {
    const r = ask([], "k1");
    expect(r.ok).toBe(false);
    expect(names(r)).toEqual(["production-plan"]);
  });
  // the build is made once and carries no key: its piece is the site
  it("starts the site's plan from the website build", () => {
    for (const status of ["draft", "signed-off"]) {
      expect(ask([have("website-build", status)], "website").ok, status)
        .toBe(true);
    }
  });
  it("never starts another piece's plan from the website build", () => {
    const r = ask([have("website-build", "draft")], "k1");
    expect(r.ok).toBe(false);
    expect(names(r)).toEqual(["production-plan"]);
  });
  it("does not start from a production plan only in draft", () => {
    expect(ask([have("production-plan", "draft", "k1")], "k1").ok)
      .toBe(false);
  });
});

describe("only one document has an alternative", () => {
  it("lists one `anyOf` in the whole lifecycle", () => {
    const rows = Object.entries(MARKETING_LIFECYCLE) as unknown as
      [string, { needs: { anyOf?: unknown }[] }][];
    const withAny = rows.filter(([, r]) => r.needs.some((n) => n.anyOf))
      .map(([id]) => id);
    expect(withAny).toEqual(["generation-plan"]);
  });
});
