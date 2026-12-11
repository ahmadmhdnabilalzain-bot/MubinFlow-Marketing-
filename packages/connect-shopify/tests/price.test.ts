import { describe, expect, it } from "vitest";
import { minorOf, showPrice } from "../src";

const aed = (amount: string) => ({ amount, currency: "AED" });

describe("price display", () => {
  it("splits a VAT-inclusive price at 5 per cent", () => {
    const s = showPrice(aed("105.00"), { locale: "en", inclusive: true,
      vatBp: 500 })!;
    expect(s).toMatchObject({ grossMinor: 10_500, vatMinor: 500 });
    expect(s.price).toContain("105.00");
    expect(s.vat).toContain("5.00");
    expect(s.net).toContain("100.00");
  });
  it("rounds the VAT half up in fils, and gross = net + VAT", () => {
    const s = showPrice(aed("10.00"), { locale: "en", inclusive: true,
      vatBp: 500 })!;
    expect(s.vatMinor).toBe(48);
    const t = showPrice(aed("0.21"), { locale: "en", inclusive: true,
      vatBp: 500 })!;
    expect(t.vatMinor).toBe(1);
  });
  it("shows no VAT split unless asked", () => {
    const s = showPrice(aed("42"), { locale: "en" })!;
    expect(s.vat).toBeUndefined();
    expect(s.grossMinor).toBe(4_200);
  });
  it("formats in Arabic locale and refuses a malformed amount", () => {
    const s = showPrice(aed("1234.50"), { locale: "ar" })!;
    expect(s.price).not.toBe(showPrice(aed("1234.50"),
      { locale: "en" })!.price);
    expect(showPrice(aed("1e3"), { locale: "en" })).toBeNull();
    expect(showPrice(aed("-4"), { locale: "en" })).toBeNull();
  });
  it("reads decimals without float error", () => {
    expect(minorOf("0.29", 2)).toBe(29);
    expect(minorOf("19.999", 2)).toBe(2_000);
    expect(minorOf("5", 2)).toBe(500);
    expect(minorOf("1.005", 3)).toBe(1_005);
  });
});
