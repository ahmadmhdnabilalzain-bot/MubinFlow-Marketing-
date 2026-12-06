import { describe, expect, it } from "vitest";
import { MarketingMeasurementPlan } from
  "../src/marketing-art-measurement-plan";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("measurement-plan");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingMeasurementPlan, withPath(good, p, v));

describe("measurement-plan", () => {
  it("accepts the pack's example", () => {
    const r = MarketingMeasurementPlan.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["a missing build list", "body.buildList", undefined],
    ["an event name with spaces", "body.events.list.0.event",
      "generate lead"],
    ["an event value that is a number", "body.events.list.0.valueAed", 0],
    ["a KPI kind outside the three", "body.kpiMap.0.kind", "result"],
    ["a currency other than AED", "body.baselineAudit.reporting.currency",
      "USD"],
    ["a build date that is words", "body.buildList.0.due", "next week"],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });

  it.each([[2], [6]])("rejects %i decisions, at the list", (n) => {
    const rows = Array.from({ length: n },
      (_x, i) => good.body.decisions[i % 4]);
    expect(path("body.decisions", rows)).toBe("body.decisions");
  });
  it("rejects an undercount over 100 percent", () => {
    expect(path("body.events.offline.undercount", 150))
      .toBe("body.events.offline.undercount");
  });
  it("rejects a fault severity outside the three", () => {
    expect(path("body.baselineAudit.faults.0.severity", "minor"))
      .toBe("body.baselineAudit.faults.0.severity");
  });
  it("rejects a build verified by a person who is not an agent id", () => {
    expect(path("body.buildList.0.verifiedBy", "Analyst"))
      .toBe("body.buildList.0.verifiedBy");
  });
});
