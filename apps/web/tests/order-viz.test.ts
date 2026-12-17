// The plan's data visualisation carries the real order: shares add up
// to the whole, a line with nothing to pay has no segment, and the
// timeline follows the order's state.
import { describe, expect, it } from "vitest";
import { shares, stepsOf } from "../src/components/client/order-viz";

describe("where one package goes", () => {
  it("shares of the real lines add up to 100", () => {
    const s = shares([{ netFils: 9636 }, { netFils: 60376 },
      { netFils: 40000 }, { netFils: 150000 }]);
    expect(s).toEqual([3.7, 23.2, 15.4, 57.7]);
    expect(Math.round(s.reduce((a, b) => a + b, 0))).toBe(100);
    expect(s[3]!).toBeGreaterThan(s[0]!);
  });
  it("a line with nothing to pay has no share", () => {
    expect(shares([{ netFils: 0 }, { netFils: 500 }])).toEqual([0, 100]);
    expect(shares([{ netFils: 0 }])).toEqual([0]);
  });
});

describe("where the order stands", () => {
  it("unpaid: payment is now, the month is next", () => {
    expect(stepsOf("awaiting-payment").map((x) => x.state))
      .toEqual(["done", "now", "next"]);
  });
  it("paid: payment is done, the month is now", () => {
    expect(stepsOf("paid").map((x) => x.state))
      .toEqual(["done", "done", "now"]);
  });
});
