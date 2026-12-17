import { describe, expect, it } from "vitest";
import { MarketingServiceId } from "@payroll/contract";
import type { MarketingHave } from "../../src/marketing/gates";
import { marketingCanStart } from "../../src/marketing/gates";
import { marketingLifecycleRow } from "../../src/marketing/common";

// LEDGER 4jq: the build starts only on the website brief the client
// approved. Named by id, so no other row can stand in for it.
const SCOPE = MarketingServiceId.options.filter((x) => x !== "agency-only");
const needs = marketingLifecycleRow("website-build")!.needs;
const have = (over: Partial<MarketingHave> = {}): MarketingHave[] =>
  needs.map((n) => ({ artifact: n.artifact, version: 9,
    status: "signed-off" as const, clientApproved: true,
    period: "2026-12-01-31d",
      ...(n.artifact === "website-brief" ? over : {}) }));
const ask = (h: MarketingHave[]) => marketingCanStart("website-build", h,
  { scope: SCOPE, period: "2026-12-01-31d", conditions: [],
    order: "acme-job-1",
    orders: [{ id: "acme-job-1", paid: true }] });

describe("website-build needs the client's approved website brief", () => {
  it("starts when the brief is signed off and approved", () => {
    expect(ask(have()).ok).toBe(true);
  });
  it("is refused when the client has not approved the brief", () => {
    const r = ask(have({ clientApproved: false }));
    expect(r.ok).toBe(false);
    expect(r.missing.map((m) => m.artifact)).toContain("website-brief");
  });
  it("is refused when there is no brief", () => {
    expect(ask(have().filter((h) => h.artifact !== "website-brief")).ok)
      .toBe(false);
  });
});
