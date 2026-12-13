import { describe, expect, it } from "vitest";
import { MarketingCostModel } from "../src/marketing-art-cost-model";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("cost-model");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingCostModel, withPath(good, p, v));

describe("cost-model", () => {
  it("accepts the pack's example", () => {
    const r = MarketingCostModel.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["no cost line", "body.lines", []],
    ["a rate date that is words", "body.lines.0.rateDate", "January"],
    ["a cost that is not count times unit price", "body.lines.0.cost",
      "10.00"],
    ["a total that is not the sum of the lines", "body.totals.costTotal",
      "198.50"],
    ["a price that is not five times, rounded up to AED 10",
      "body.totals.price", "992.00"],
    ["no line listed apart", "body.apart", []],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });
});
