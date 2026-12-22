import { describe, expect, it } from "vitest";
import { MarketingPaidReport } from "../src/marketing-art-paid-report";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("paid-report");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingPaidReport, withPath(good, p, v));

describe("paid-report", () => {
  it("accepts the pack's example", () => {
    const r = MarketingPaidReport.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["a figure with no target", "body.scorecard.figures.0.target",
      undefined],
    ["a direction that is a symbol", "body.scorecard.figures.0.direction",
      "<="],
    ["no value of the platform orders", "body.reconciliation.platformValue",
      undefined],
    ["a change with no reason", "body.whatChanged.0.reason", undefined],
    ["a test date in words", "body.nextPeriod.tests.0.from", "April"],
    ["spend that is a number", "body.nextPeriod.budget.total", 35000],
    ["a diagnosis amount in text", "body.diagnosis.0.amount", "AED 4,690"],
    ["an outcome that is not a word", "body.diagnosis.0.outcome", "lost"],
    ["a change date in words", "body.whatChanged.0.date", "3 March"],
    ["a review by the author", "envelope.reviews",
      [{ by: "ppc-specialist", verdict: "agree", date: "2027-04-01" }]],
  ])("rejects %s, at its path", (_n, p, value) => {
    const want = p === "envelope.reviews" ? "envelope.reviews.0.by" : p;
    expect(path(p, value)).toBe(want);
  });
  it.each([
    ["two headline sentences", "body.headline", ["a", "b"]],
  ])("takes %s: no limit (4za)", (_n, p, value) => {
    expect(path(p, value)).toBe("");
  });
});
