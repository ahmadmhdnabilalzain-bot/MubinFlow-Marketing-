import { describe, expect, it } from "vitest";
import { MarketingAccountPlan } from "../src/marketing-art-account-plan";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("account-plan");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingAccountPlan, withPath(good, p, v));

describe("account-plan", () => {
  it("accepts the pack's example", () => {
    const r = MarketingAccountPlan.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["no client quote", "body.accountSummary.clientQuote", undefined],
    ["a fee that is a float", "body.accountSummary.fee", 14500],
    ["a score above 20", "body.health.scores.payment.score", 21],
    ["a band outside the three", "body.health.band", "yellow"],
    ["a status outside the three", "body.goalsAndResults.0.status", "late"],
    ["a total that is not the sum", "body.health.total", 75],
    ["a review not 120 days before renewal",
      "body.nextQuarter.reviewDate", "2026-05-02"],
    ["a quarterly review with no rows", "body.quarterlyReview.objectives", []],
    ["an objective with no name",
      "body.quarterlyReview.objectives.0.objective", undefined],
    ["a row with no next-quarter change",
      "body.quarterlyReview.objectives.1.nextQuarterChange", undefined],
    ["a sign-off by someone else", "envelope.signOff.by", "account-manager"],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });
  it("rejects a roadmap objective left out of the rows", () => {
    const p = "body.quarterlyReview.objectiveCount";
    expect(path(p, 4)).toBe("body.quarterlyReview.objectives");
  });
});
