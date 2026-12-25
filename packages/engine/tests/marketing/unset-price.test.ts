// LEDGER 5ca: the engine's price is the file's. 0 is not set: refused
// for a live order, taken as 0 only by a practice one; a set figure is
// carried by the same check the agents' drafts meet.
import { describe, expect, it, vi } from "vitest";
import {
  marketingCheckFixedLine, marketingFixedPriceFils, marketingPriceHeld,
} from "../../src/marketing";

vi.mock("../../../../org/prices.json", () => ({ default: { items: [
  { id: "social-package-1", price: 1234 },
  { id: "social-package-2", price: 0 }] } }));

describe("5ca: the engine reads the price file", () => {
  it("carries a set price", () => {
    expect(marketingFixedPriceFils("social-package-1"))
      .toEqual({ ok: true, fils: 123_400 });
    expect(marketingPriceHeld("social-package-1")).toBe(false);
    expect(marketingCheckFixedLine("social-package-1", 123_400))
      .toEqual({ ok: true });
  });
  it("refuses an unset price, and gives 0 only to practice", () => {
    expect(marketingFixedPriceFils("social-package-2"))
      .toMatchObject({ ok: false, code: "no-price" });
    expect(marketingPriceHeld("social-package-2")).toBe(true);
    expect(marketingFixedPriceFils("social-package-2", true))
      .toEqual({ ok: true, fils: 0 });
  });
});
