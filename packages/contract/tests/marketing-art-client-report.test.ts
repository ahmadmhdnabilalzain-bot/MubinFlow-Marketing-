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
    ["a status outside the list",
      "body.resultsAgainstGoal.kpis.0.status", "late"],
    ["a goal with no date", "body.resultsAgainstGoal.kpis.0.goal.date",
      undefined],
    ["a source outside the list", "body.channelPerformance.rows.0.source",
      "memory"],
    ["a story's action with no owner",
      "body.theStoryOfTheMonth.0.nowWhat.owner", undefined],
    ["a client decision that is not yes or no",
      "body.recommendations.0.clientDecides", "maybe"],
    ["a risk with no response", "body.nextMonth.risks.0.response",
      undefined],
    ["a missing definitions list", "body.appendix.definitions", undefined],
    ["a known gap with no size", "body.appendix.knownGaps.0.size",
      undefined],
    ["a period that is words", "body.period", "March 2026"],
    ["spend that is not Money", "body.channelPerformance.rows.0.spend",
      17600],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });
  it.each([
    ["one reason, not two", "body.executiveSummary.reasons", ["only one"]],
  ])("takes %s: no limit (4za)", (_n, p, value) => {
    expect(path(p, value)).toBe("");
  });

  it("rejects a review by a non-reviewer, at its path", () => {
    const review = { by: "copywriter", verdict: "agree",
      date: "2026-04-06" };
    expect(path("envelope.reviews", [review]))
      .toBe("envelope.reviews.0.by");
  });

  describe("two or three insights", () => {
    const list = good.body.theStoryOfTheMonth as any[];
    it("takes one and four, at the table (rule 4za)", () => {
      expect(path("body.theStoryOfTheMonth", list.slice(0, 1)))
        .toBe("");
      expect(path("body.theStoryOfTheMonth", [...list, list[0]]))
        .toBe("");
    });
    it("accepts two", () => {
      expect(path("body.theStoryOfTheMonth", list.slice(0, 2))).toBe("");
    });
  });

  it("a skipped Arabic summary is a stated reason", () => {
    expect(path("body.appendix.arabicSummary",
      { notApplicable: "The client reads English only" })).toBe("");
    expect(path("body.appendix.arabicSummary", undefined))
      .toBe("body.appendix.arabicSummary");
  });
});
