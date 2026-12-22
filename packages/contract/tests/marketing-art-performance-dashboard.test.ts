import { describe, expect, it } from "vitest";
import { MarketingPerformanceDashboard } from
  "../src/marketing-art-performance-dashboard";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("performance-dashboard");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingPerformanceDashboard, withPath(good, p, v));

describe("performance-dashboard", () => {
  it("accepts the pack's example", () => {
    const r = MarketingPerformanceDashboard.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["no tool", "body.purposeAndAudience.tool", undefined],
    ["no sample period", "body.pageMap.sampleData.period", undefined],
    ["a visual with no reason", "body.visualSpec.visuals.0.reason",
      undefined],
    ["a metric with no comparison basis",
      "body.metricDictionary.0.comparisonBasis", undefined],
    ["no maintenance owner", "body.maintenance.refreshOwner", undefined],
    ["a language toggle that is text", 
      "body.interactivityAndAccess.languageToggle", "yes"],
    ["a group size that is a decimal",
      "body.interactivityAndAccess.minimumGroupSize",
      { value: 1.5, unit: "count" }],
    ["a page with no visuals", "body.pageMap.pages.0.visuals", []],
    ["a first page that is not the outcome page", "body.pageMap.pages.0.page",
      "Source"],
    ["a last page that is not data health", "body.pageMap.pages.3.page",
      "Cohort"],
    ["a sign-off by the wrong agent", "envelope.signOff",
      { by: "performance-lead", date: "2027-01-14" }],
  ])("rejects %s, at its path", (_n, p, value) => {
    const want = p === "envelope.signOff" ? "envelope.signOff.by"
      : p.endsWith("minimumGroupSize") ? `${p}.value` : p;
    expect(path(p, value)).toBe(want);
  });
  it.each([
    ["two health tiles", "body.qualityRules.healthTiles",
      [{ tile: "a", redWhen: "b" }, { tile: "c", redWhen: "d" }]],
  ])("takes %s: no limit (4za)", (_n, p, value) => {
    expect(path(p, value)).toBe("");
  });
});
