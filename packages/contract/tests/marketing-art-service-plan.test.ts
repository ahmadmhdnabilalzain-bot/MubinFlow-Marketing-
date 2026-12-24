import { describe, expect, it } from "vitest";
import { MarketingServicePlan } from "../src/marketing-art-service-plan";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("service-plan");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingServicePlan, withPath(good, p, v));

describe("service-plan", () => {
  it("accepts the pack's example", () => {
    const r = MarketingServicePlan.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["the marketing route", "body.route", "marketing"],
    ["two revision rounds", "body.scope.roundsSold", 2],
    ["a price paid in part", "body.price.paidInFull", false],
    ["a price with a cent missing", "body.price.amount", "2400"],
    ["terms shown before the sheet", "body.price.termsShownOn",
      "2027-01-30"],
    ["a host type on a logo plan", "body.hostType", "shared"],
    ["an apart line the agency pays", "body.apartLines.0.paidBy", "agency"],
    ["no approvals", "body.approvals", []],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });
  it("milestones are in date order", () => {
    expect(path("body.milestones.0.date", "2027-03-01"))
      .toBe("body.milestones.1.date");
  });
  it("a website plan names its host type", () => {
    expect(path("body.route", "website")).toBe("body.hostType");
  });
  it("accepts a French order", () => {
    expect(MarketingServicePlan.safeParse(withPath(good,
      "body.scope.languages", ["fr"])).success)
      .toBe(true);
  });
});
