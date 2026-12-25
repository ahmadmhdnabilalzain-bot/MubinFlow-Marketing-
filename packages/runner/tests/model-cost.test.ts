// An Opus seat's expected cost is the Sonnet figure times the price
// ratio; a Sonnet seat's is the figure itself.
import { describe, expect, it } from "vitest";
import { priced } from "../src/model-cost";

describe("the expected cost of a call", () => {
  it("is twice the measured figure on Opus, once on Sonnet", () => {
    expect(priced("claude-opus-5-6", 590_000)).toBe(1_180_000);
    expect(priced("claude-sonnet-5-6", 590_000)).toBe(590_000);
  });
});
