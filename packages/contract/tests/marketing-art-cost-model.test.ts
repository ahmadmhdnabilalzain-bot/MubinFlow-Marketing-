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
    ["a price that is not the sum of the items sold (4ml)",
      "body.totals.price", "992.00"],
    ["a price worked from cost, not an item sold", "body.items", []],
    ["a margin that is not the price less the cost",
      "body.totals.margin", "4801.00"],
    ["a line that costs an item not sold", "body.lines.0.item", "poster"],
    ["an item cost that is not the sum of its lines",
      "body.items.0.cost", "198.00"],
    ["a flag that is not cost above half the price",
      "body.items.0.costOverHalf", true],
    ["no line listed apart", "body.apart", []],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });
  it("holds no multiplier of cost anywhere (4ml)", () => {
    const text = JSON.stringify(good);
    expect(text).not.toMatch(/multipl|times five|x 5/i);
  });
});
