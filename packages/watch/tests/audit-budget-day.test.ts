// A budget alert is one per day in the UAE, not per day in UTC.
import { describe, expect, it } from "vitest";
import { evaluate } from "../src/rules";

const snap = (at: string) => ({ at, queue: [], vendors: [], grants: [],
  lastHour: { finished: 0, failed: 0 }, costByVendor: [],
  costByClient: [{ name: "demo-bakery", spentAed: 90, budgetAed: 100 }] });
const keys = (at: string) => evaluate(snap(at) as never).map((c) => c.key);

describe("the day of a budget alert", () => {
  it("turns at midnight in Dubai", () => {
    // 23:00 and 01:00 in Dubai: the same UTC date, two days there
    expect(keys("2026-12-10T19:00:00Z"))
      .not.toEqual(keys("2026-12-10T21:00:00Z"));
    expect(keys("2026-12-10T21:00:00Z"))
      .toEqual(keys("2026-12-11T12:00:00Z"));
  });
});
