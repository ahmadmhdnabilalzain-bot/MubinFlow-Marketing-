import { describe, expect, it } from "vitest";
import { MarketingUsageReport } from "../src/marketing-art-usage-report";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("usage-report");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingUsageReport, withPath(good, p, v));

describe("usage-report", () => {
  it("accepts the pack's example", () => {
    const r = MarketingUsageReport.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["a negative cost", "body.byStep.0.costUsd", -1],
    ["a match that is not one of three", "body.balanceCheck.0.match", "ok"],
    ["a fractional call count", "body.totals.calls", 6.5],
    ["a scope that is neither step nor delivery", "body.scope.at", "week"],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });
  it("the rows add up to the calls in the totals", () => {
    expect(path("body.totals.calls", 7)).toBe("body.byStep");
  });
  it("a call of unknown cost has a row", () => {
    expect(path("body.unknownCost", [])).toBe("body.unknownCost");
  });
  it("the verdict is within the cap only when the cost is", () => {
    expect(path("body.verdict.withinCap", false))
      .toBe("body.verdict.withinCap");
  });
});
