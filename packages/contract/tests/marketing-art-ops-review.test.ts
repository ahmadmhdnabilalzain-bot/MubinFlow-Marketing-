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
    ["a share that is words", "body.qualityAndCost.spend.0.share.value", "x"],
    ["spend that is a number", "body.qualityAndCost.spend.0.spend", 214],
    ["a rung of 5", "body.actions.0.rung", 5],
    ["a period that ends before it starts",
      "body.logAndMethod.periodEnd", "2026-10-01"],
    ["a load above 80 left on hold",
      "body.workloadAndCapacity.rows.0.decision", "hold"],
    ["no 'sold' line", "body.promiseReview.sold", undefined],
    ["an empty 'measured' line", "body.promiseReview.measured", ""],
    ["a previous period dash on a later review", "body.metrics.firstReview",
      false],
  ])("rejects %s, at its path", (_n, p, value) => {
    const got = path(p, value);
    expect(got).toBe(p === "body.metrics.firstReview"
      ? "body.metrics.rows.0.previous" : p);
  });
  it.each([
    ["four actions", "body.actions",
      Array.from({ length: 4 }, () => good.body.actions[0])],
    ["two spans, not three", "body.whereWorkWaits.spans",
      good.body.whereWorkWaits.spans.slice(0, 2)],
  ])("takes %s: no limit (4za)", (_n, p, value) => {
    const got = path(p, value);
    expect(got).toBe("");
  });
  const rows = "body.promiseReview.changedWithoutOrder";
  it.each([
    ["no rows for changes without an order", rows, []],
    ["a change with neither an order nor a reason", `${rows}.0.route`, {}],
    ["a change with no owner", `${rows}.0.owner`, undefined],
  ])("rejects %s, as one union", (_n, p, value) => {
    expect(path(p, value)).toBe(rows);
  });
  it("accepts a stated 'none' for the changes line", () => {
    const ok = withPath(good, rows, { none: "every change had an order" });
    expect(MarketingOpsReview.safeParse(ok).success).toBe(true);
  });
});
