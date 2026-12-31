import { describe, expect, it } from "vitest";
import { MarketingServiceId } from "@payroll/contract";
import type { MarketingHave } from "../../src/marketing/gates";
import { marketingCanStart } from "../../src/marketing/gates";
import { marketingLifecycleRow } from "../../src/marketing/common";

// The build starts only on a signed-off website brief: it is our own
// plan, so no client approval is asked. Named by id, so no other row
// can stand in for it.
const SCOPE = MarketingServiceId.options;
const needs = marketingLifecycleRow("website-build")!.needs;
const have = (over: Partial<MarketingHave> = {},
  of = "website-brief"): MarketingHave[] =>
  needs.map((n) => ({ artifact: n.artifact, version: 9,
    status: "signed-off" as const, clientApproved: true,
    period: "2026-12-01-31d",
      ...(n.artifact === of ? over : {}) }));
const ask = (h: MarketingHave[]) => marketingCanStart("website-build", h,
  { scope: SCOPE, period: "2026-12-01-31d", conditions: [],
    order: "acme-job-1",
    orders: [{ id: "acme-job-1", paid: true }] });

describe("website-build needs the signed-off website brief", () => {
  it("starts on it with no approval of the client", () => {
    expect(ask(have({ clientApproved: false })).ok).toBe(true);
  });
  it("is refused while the brief is a draft", () => {
    const r = ask(have({ status: "draft" }));
    expect(r.ok).toBe(false);
    expect(r.missing.map((m) => m.artifact)).toContain("website-brief");
  });
  it("is refused when there is no brief", () => {
    expect(ask(have().filter((h) => h.artifact !== "website-brief")).ok)
      .toBe(false);
  });
});

describe("website-build needs the words the client approved", () => {
  it("is refused while the client has not approved the copy", () => {
    const r = ask(have({ clientApproved: false }, "website-copy"));
    expect(r.ok).toBe(false);
    expect(r.missing.map((m) => m.artifact)).toEqual(["website-copy"]);
  });
});
