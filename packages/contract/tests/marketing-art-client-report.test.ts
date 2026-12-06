import { describe, expect, it } from "vitest";
import { MarketingClientReport } from "../src/marketing-art-client-report";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("client-report");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingClientReport, withPath(good, p, v));

describe("client-report", () => {
  it("accepts the pack's example", () => {
    const r = MarketingClientReport.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["six summary lines", "body.executiveSummary",
      ["a", "b", "c", "d", "e", "f"]],
    ["a result that is text", "body.resultsAgainstGoal.measures.0.actual",
      "452"],
    ["a review by a non-reviewer", "envelope.reviews",
      [{ by: "copywriter", verdict: "agree", date: "2026-04-05" }]],
    ["a period that is words", "body.period", "March 2026"],
    ["spend that is not Money", "body.channelPerformance.0.spend", 17600],
  ])("rejects %s, at its path", (_n, p, value) => {
    const want = p === "envelope.reviews" ? "envelope.reviews.0.by" : p;
    expect(path(p, value)).toBe(want);
  });
});
