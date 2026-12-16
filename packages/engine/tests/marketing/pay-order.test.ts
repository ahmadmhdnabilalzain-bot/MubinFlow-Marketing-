import { describe, expect, it } from "vitest";
import { MarketingServiceId } from "@payroll/contract";
import type { MarketingArtifactId } from "@payroll/contract";
import type { MarketingHave } from "../../src/marketing/gates";
import { marketingCanStart } from "../../src/marketing/gates";
import {
  marketingMonthOrder, orderPaid, type OrderPayment,
} from "../../src/marketing/pay-gate";
import { marketingLifecycleRow } from "../../src/marketing/common";
import { marketingNextSteps } from "../../src/marketing/lifecycle";
import type { MarketingHaveDoc } from "../../src/marketing/lifecycle";

// LEDGER 4lt: payment is by order. The build waits for its own order;
// another order's payment never counts; a month maps to its order.
const SCOPE = MarketingServiceId.options.filter((x) => x !== "agency-only");
const core: MarketingHave[] = ["website-copy", "website-visuals",
  "website-design", "measurement-plan", "website-brief",
  "website-motion-choice"].map((artifact) => ({
  artifact: artifact as MarketingArtifactId, version: 1,
  status: "signed-off" as const, clientApproved: true,
  period: "2026-12" }));
const build = (more: Record<string, unknown>) =>
  marketingCanStart("website-build", core,
    { scope: SCOPE, period: "2026-12", conditions: [], ...more });
const A = { id: "acme-site", paid: true };
const B = { id: "bolt-site", paid: false, note: "awaiting-payment" };

describe("orderPaid", () => {
  it("passes only the order asked about, when it is paid", () => {
    expect(orderPaid("acme-site", [A, B]).ok).toBe(true);
  });
  it("refuses an unpaid order and says which", () => {
    const v = orderPaid("bolt-site", [A, B]);
    expect(v.ok).toBe(false);
    if (!v.ok) expect(v.reason).toContain("bolt-site");
  });
  it("refuses no order and an unknown order", () => {
    expect(orderPaid(undefined, [A]).ok).toBe(false);
    expect(orderPaid("zed-site", [A]).ok).toBe(false);
    expect(orderPaid("acme-site", undefined).ok).toBe(false);
  });
  it("maps a month to the client's order of that month", () => {
    expect(marketingMonthOrder("c-0001", "2026-12")).toBe("c-0001-2026-12");
  });
});

describe("the build reads the job's order", () => {
  it("is refused when that order is unpaid", () => {
    const r = build({ order: "bolt-site", orders: [A, B] });
    expect(r.ok).toBe(false);
    expect(r.code).toBe("unpaid");
  });
  it("runs when that order is paid", () => {
    expect(build({ order: "acme-site", orders: [A, B] }).ok).toBe(true);
  });
  it("does not count another order's payment", () => {
    const r = build({ order: "bolt-site", orders: [A] });
    expect(r.code).toBe("unpaid");
    expect(build({ order: "zed-site", orders: [A, B] }).code)
      .toBe("unpaid");
  });
  it("is refused with no order named, and with no orders known", () => {
    expect(build({ orders: [A] }).code).toBe("unpaid");
    expect(build({ order: "acme-site" }).code).toBe("unpaid");
  });
});

describe("a monthly plan maps its month to its order", () => {
  const needs = marketingLifecycleRow("website-build")!.needs;
  const docs: MarketingHaveDoc[] = needs.map((n) => ({
    artifact: n.artifact, version: 1, status: "signed-off" as const,
    clientApproved: true, period: "2026-12" }));
  const startsBuild = (orders: OrderPayment[], order?: string) => {
    const r = marketingNextSteps(docs, { major: false, conditions: [],
      client: "walk-client", period: "2026-12", today: "2026-12-20",
      level: 1, scope: SCOPE, orders, ...(order ? { order } : {}) });
    if (!r.ok) throw new Error(r.message);
    return r.steps.some((s) => s.kind === "start"
      && s.artifact === "website-build");
  };
  it("starts the build when the client's order of the month is paid",
    () => {
      expect(startsBuild([{ id: "walk-client-2026-12", paid: true }]))
        .toBe(true);
    });
  it("holds it when that month is unpaid, or another's is paid", () => {
    expect(startsBuild([{ id: "walk-client-2026-12", paid: false }]))
      .toBe(false);
    expect(startsBuild([{ id: "walk-client-2026-11", paid: true }]))
      .toBe(false);
    expect(startsBuild([{ id: "other-client-2026-12", paid: true }]))
      .toBe(false);
  });
  it("lets a named order stand in for the month's", () => {
    expect(startsBuild([{ id: "walk-client-site", paid: true }],
      "walk-client-site")).toBe(true);
  });
});
