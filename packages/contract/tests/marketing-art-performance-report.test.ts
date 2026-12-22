import { describe, expect, it } from "vitest";
import { MarketingPerformanceReport } from
  "../src/marketing-art-performance-report";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("performance-report");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingPerformanceReport, withPath(good, p, v));

describe("performance-report", () => {
  it("accepts the pack's example", () => {
    const r = MarketingPerformanceReport.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["a missing verdict stamp", "body.verdict.dataPulledAt", undefined],
    ["a status that is not a word", "body.scorecard.0.status", "fine"],
    ["a week that is a month", "body.period", "2026-11"],
    ["a kind that is not a word", "body.recommendations.0.kind", "gain"],
    ["a missing source", "body.scorecard.0.source", undefined],
    ["no signal that it worked", "body.recommendations.0.signal",
      undefined],
    ["a score row that is text", "body.scorecard.1.thisWeek", "420"],
    ["drivers that miss the total", "body.whatChangedAndWhy.bridge.total",
      { value: 9000, unit: "aed" }],
  ])("rejects %s, at its path", (_n, p, value) => {
    const want = _n === "four findings"
      ? "body.whatChangedAndWhy.findings" : p;
    const got = path(p, value);
    expect(got).toBe(
      p === "body.whatChangedAndWhy.bridge.total"
        ? "body.whatChangedAndWhy.bridge.total.value" : want);
  });
  it.each([
    ["four findings", "body.whatChangedAndWhy.findings",
      [1, 2, 3, 4].map(() => good.body.whatChangedAndWhy.findings[0])],
  ])("takes %s: no limit (4za)", (_n, p, value) => {
    const got = path(p, value);
    expect(got).toBe("");
  });
  it("rejects a ranking out of order", () => {
    const recs = structuredClone(good.body.recommendations).reverse();
    recs.forEach((r: any, i: number) => { r.rank = i + 1; });
    expect(path("body.recommendations", recs))
      .toBe("body.recommendations.1.impact");
  });
});
