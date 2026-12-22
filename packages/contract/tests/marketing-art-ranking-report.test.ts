import { describe, expect, it } from "vitest";
import { MarketingRankingReport } from "../src/marketing-art-ranking-report";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("ranking-report");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingRankingReport, withPath(good, p, v));

describe("ranking-report", () => {
  it("accepts the pack's example", () => {
    const r = MarketingRankingReport.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it("accepts a client with no local profile", () => {
    const na = { notApplicable: "No local profile" };
    expect(path("body.localAndLinks", na)).toBe("");
  });
  it.each([
    ["a missing tracker city", "body.methodNote.tracker.city", undefined],
    ["a date range in words", "body.methodNote.dateRange.from", "1 Nov"],
    ["a change set id that is a word", "body.workShipped.0.changeSet",
      "first"],
    ["a target in another unit", "body.scorecard.3.target",
      { value: 44, unit: "percent" }],
    ["a ranking count that is text", "body.rankings.0.inTop3", 3],
    ["a change set date in words", "body.workShipped.0.date", "12 October"],
    ["a score that is a bare number", "body.scorecard.0.target", 450],
    ["a release by a non-sign-off", "envelope.signOff",
      { by: "account-manager", date: "2026-12-03" }],
  ])("rejects %s, at its path", (_n, p, value) => {
    const want = p === "envelope.signOff" ? "envelope.signOff.by" : p;
    expect(path(p, value)).toBe(want);
  });
  it.each([
    ["six headline lines", "body.headline",
      ["a", "b", "c", "d", "e", "f"]],
  ])("takes %s: no limit (4za)", (_n, p, value) => {
    expect(path(p, value)).toBe("");
  });
});
