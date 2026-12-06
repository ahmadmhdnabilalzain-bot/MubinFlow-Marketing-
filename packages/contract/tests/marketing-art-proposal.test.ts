import { describe, expect, it } from "vitest";
import { MarketingProposal } from "../src/marketing-art-proposal";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("proposal");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingProposal, withPath(good, p, v));

describe("proposal", () => {
  it("accepts the pack's example", () => {
    const r = MarketingProposal.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["no deliverables", "body.scopeOfWork.deliverables", []],
    ["a fee that is not Money", "body.feesAndBilling.fees.0.amount", 12000],
    ["an unknown fee model", "body.feesAndBilling.feeModel", "fixed"],
    ["a validity that is not a date", "body.feesAndBilling.validUntil",
      "next month"],
    ["a missing exclusions list", "body.exclusions.items", []],
    ["a missing situation goal", "body.situation.goal", undefined],
    ["a review by a non-reviewer", "envelope.reviews",
      [{ by: "copywriter", verdict: "agree", date: "2026-11-19" }]],
  ])("rejects %s, at its path", (_n, p, value) => {
    const want = p === "envelope.reviews" ? "envelope.reviews.0.by" : p;
    expect(path(p, value)).toBe(want);
  });
  it("rejects two moves where three to five are asked", () => {
    const moves = (good.body.approach.moves as unknown[]).slice(0, 2);
    expect(path("body.approach.moves", moves)).toContain("body.approach");
  });
});
