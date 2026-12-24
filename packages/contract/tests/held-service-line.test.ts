import { describe, expect, it } from "vitest";
import { MarketingServiceLinePrice } from
  "../src/marketing-art-agency-recommendation";

describe("a service line of a recommendation", () => {
  it("states a figure or says the price is not set", () => {
    const ok = (v: string) =>
      MarketingServiceLinePrice.safeParse(v).success;
    expect(ok("1500.00")).toBe(true);
    expect(ok("price not set yet")).toBe(true);
    expect(ok("quoted later")).toBe(false);
  });
});
