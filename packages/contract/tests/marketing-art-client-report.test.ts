import { describe, expect, it } from "vitest";
import { MarketingClientReport } from "../src/marketing-art-client-report";
import { loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("client-report");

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
  ])("rejects %s", (_n, path, value) => {
    expect(MarketingClientReport.safeParse(withPath(good, path, value)).success)
      .toBe(false);
  });
});
