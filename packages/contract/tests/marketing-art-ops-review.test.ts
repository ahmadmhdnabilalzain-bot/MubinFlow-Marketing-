import { describe, expect, it } from "vitest";
import { MarketingOpsReview } from "../src/marketing-art-ops-review";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("ops-review");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingOpsReview, withPath(good, p, v));

describe("ops-review", () => {
  it("accepts the pack's example", () => {
    const r = MarketingOpsReview.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["no decision needed", "body.summary.decisionNeeded", undefined],
    ["a rework flag of 2", "body.logAndMethod.log.0.rework", 2],
    ["a severity of 5", "body.qualityAndCost.errors.0.severity", 5],
    ["spend that is a number", "body.qualityAndCost.spend.0.spend", 214],
    ["a rung of 5", "body.actions.0.rung", 5],
    ["four actions", "body.actions",
      Array.from({ length: 4 }, () => good.body.actions[0])],
    ["a period that ends before it starts",
      "body.logAndMethod.periodEnd", "2026-10-01"],
    ["a load above 80 with no decision",
      "body.workloadAndCapacity.rows.0.decision", undefined],
  ])("rejects %s, at its path", (_n, p, value) => {
    const got = path(p, value);
    expect(got).toBe(p);
  });
});
