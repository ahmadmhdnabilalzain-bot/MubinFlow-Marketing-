import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { marketingSpreadByCost } from "../../src/marketing/cost-spread";

const sum = (x: { share: number }[]) => x.reduce((a, b) => a + b.share, 0);

describe("the monthly account cost spread over a tier's lines", () => {
  it("follows each line's own cost", () => {
    const r = marketingSpreadByCost(1000, [{ id: "a", cost: 100 },
      { id: "b", cost: 300 }]);
    expect(r).toEqual([{ id: "a", share: 250 }, { id: "b", share: 750 }]);
  });
  it("adds to the whole, however the remainders fall", () => {
    fc.assert(fc.property(fc.integer({ min: 0, max: 10 ** 9 }),
      fc.array(fc.integer({ min: 0, max: 10 ** 6 }), { minLength: 1,
        maxLength: 8 }), (total, costs) => {
        const r = marketingSpreadByCost(total, costs.map((cost, i) =>
          ({ id: String(i), cost })));
        expect(sum(r)).toBe(total);
      }));
  });
  it("shares equally where no line has a cost, and is the same twice",
    () => {
      const l = [{ id: "a", cost: 0 }, { id: "b", cost: 0 }];
      expect(marketingSpreadByCost(5, l)).toEqual([{ id: "a", share: 3 },
        { id: "b", share: 2 }]);
      expect(marketingSpreadByCost(5, l)).toEqual(marketingSpreadByCost(5, l));
    });
  it("spreads nothing over no lines", () => {
    expect(marketingSpreadByCost(10, [])).toEqual([]);
  });
});
