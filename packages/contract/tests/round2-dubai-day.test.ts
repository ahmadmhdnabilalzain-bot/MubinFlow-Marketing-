import { describe, expect, it } from "vitest";
import { marketingPeriodHas } from "../src/marketing-period";
import { marketingReadDay } from "../src/marketing-public-figures";

describe("a time is read as its Dubai day", () => {
  const P = "2026-12-01-31d";
  it("puts the evening before the start into the period", () => {
    expect(marketingPeriodHas(P, "2026-11-30T21:00:00Z")).toBe(true);
    expect(marketingPeriodHas(P, "2026-12-31T20:30:00Z")).toBe(false);
    expect(marketingPeriodHas(P, "2026-12-31T23:30:00+04:00")).toBe(true);
  });
  it("leaves a plain day as it is", () => {
    expect(marketingPeriodHas(P, "2026-12-31")).toBe(true);
    expect(marketingPeriodHas(P, "2026-12-32")).toBe(false);
  });
  it("dates a public reading by Dubai", () => {
    expect(marketingReadDay("2026-12-20T21:00:00Z")).toBe("2026-12-21");
  });
});
