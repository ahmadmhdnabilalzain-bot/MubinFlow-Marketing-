import { describe, expect, it } from "vitest";
import { tiersShown } from "../src/lib/shown";

describe("a proposal is shown only with a total for each option", () => {
  const priced = { totalMonthly: "500.00" };
  it("shows one whose options all state a total", () => {
    expect(tiersShown([priced, priced, priced])).toBe(true);
  });
  it("keeps back an option with no total, or whose prices follow", () => {
    expect(tiersShown([priced, {}, priced])).toBe(false);
    expect(tiersShown([priced, { totalMonthly: "1.00",
      pricesToFollow: true }])).toBe(false);
    expect(tiersShown([])).toBe(false);
    expect(tiersShown(undefined)).toBe(false);
  });
});
