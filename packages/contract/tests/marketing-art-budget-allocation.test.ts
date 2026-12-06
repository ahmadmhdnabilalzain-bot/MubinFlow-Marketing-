import { describe, expect, it } from "vitest";
import { MarketingBudgetAllocation } from
  "../src/marketing-art-budget-allocation";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("budget-allocation");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingBudgetAllocation, withPath(good, p, v));

describe("budget-allocation", () => {
  it("accepts the pack's example", () => {
    const r = MarketingBudgetAllocation.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["a missing unit-economics section", "body.unitEconomics", undefined],
    ["an envelope that is a number", "body.allocation.envelope", 35000],
    ["a channel role outside the four",
      "body.allocation.channelLines.0.role", "grow"],
    ["a forecast that is words",
      "body.allocation.channelLines.0.forecast.low", "high"],
    ["a checkpoint date that is words",
      "body.pacing.checkpoints.dates", ["early Feb"]],
  ])("rejects %s, at its path", (_n, p, value) => {
    const want = p.endsWith("dates") ? `${p}.0` : p;
    expect(path(p, value)).toBe(want);
  });

  it("rejects lines that do not add to the envelope", () => {
    expect(path("body.allocation.channelLines.0.amount", "13000.00"))
      .toBe("body.allocation.envelope");
  });
  it("rejects shares that do not add to 100", () => {
    expect(path("body.allocation.reserve.share", 9))
      .toBe("body.allocation.totalsCheck.sharesTotal");
  });
  it("rejects a stated total that is not the sum", () => {
    expect(path("body.allocation.totalsCheck.linesTotal", "34000.00"))
      .toBe("body.allocation.totalsCheck.linesTotal");
  });
  it("rejects an inclusive price basis without its adjustment", () => {
    expect(path("body.unitEconomics.priceBasis", "inclusive"))
      .toBe("body.unitEconomics.vatAdjustment");
  });
  it("rejects a sign-off by the wrong agent, at its path", () => {
    const signed = withPath(good, "envelope.signOff",
      { by: "account-manager", date: "2027-01-27" });
    expect(firstIssuePath(MarketingBudgetAllocation, signed))
      .toBe("envelope.signOff.by");
  });
});
