// A wish of taste is no change (LEDGER 5dp): "make it more luxurious"
// names no thing, as what it becomes or how, in a change or a message.
import { expect, test } from "vitest";
import { MarketingChange, MarketingFiledPoint, MarketingPoint,
  marketingHoles } from "../src";

const change = { where: "the headline", wrong: "it names no offer",
  becomes: "the offer and its price", how: "lead with the price",
  stays: "the picture" };
const point = { ...change, id: "p1", rule: "brief", kind: "note" };

test.each(["becomes", "how"])("a bare wish as %s is refused", (part) => {
  for (const wish of ["make it more luxurious", "make it premium"]) {
    const bad = { [part]: wish };
    expect(MarketingChange.safeParse({ ...change, ...bad }).success)
      .toBe(false);
    expect(MarketingPoint.safeParse({ ...point, ...bad }).success)
      .toBe(false);
  }
});

test("a change that names a thing goes through", () => {
  expect(MarketingChange.safeParse(change).success).toBe(true);
  expect(MarketingPoint.safeParse(point).success).toBe(true);
});

test("a point already filed is read as it stands", () => {
  expect(MarketingFiledPoint.safeParse(
    { ...point, becomes: "more premium" }).success).toBe(true);
});

test("a message with a bare wish in a point is sent back", () => {
  const full = { piece: "p", why: "w", facts: "f", keep: "k", done: "d",
    changes: [change] };
  expect(marketingHoles("change", full)).toEqual([]);
  const got = marketingHoles("change", { ...full,
    changes: [{ ...change, becomes: "make it more luxurious" }] });
  expect(got).toHaveLength(1);
  expect(got[0]).toContain("what it must become");
});
