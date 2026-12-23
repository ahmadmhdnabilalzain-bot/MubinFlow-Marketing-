import { describe, expect, it } from "vitest";
import { secretCheck } from "../src/checks";

const held = (text: string, ...values: string[]) =>
  !secretCheck("x", text, values).ok;

describe("a held value", () => {
  it.each(["<p>Alia Trading</p>", "Quality first", "عليا للتجارة"])(
    "is not seen inside another word: %s", (text) => {
      expect(held(text, "Ali", "علي")).toBe(false);
    });

  it.each(["<b>Ali</b> Hassan", "Ask for Ali.", "data:,N%3AAli%0D%0A",
    "تواصل مع علي", "وعلي"])("is seen as a whole value: %s", (text) => {
    expect(held(text, "Ali", "علي")).toBe(true);
  });

  it.each(["+971 50 123 4567", "+971-50-123-4567", "tel:+971501234567",
    "wa.me/971501234567", "TEL:+971 50 123\r\n  4567"])(
    "catches a held phone written as %s", (text) => {
      expect(held(text, "+971501234567")).toBe(true);
      expect(held(text, "+971 50 123 4567")).toBe(true);
    });

  it("catches a held account number written in groups", () => {
    const iban = "AE070331234567890123456";
    expect(held("IBAN AE07 0331 2345 6789 0123 456", iban)).toBe(true);
    expect(held("IBAN AE07-0331-2345-6789-0123-456", iban)).toBe(true);
  });

  it("does not see a number inside a longer one", () => {
    expect(held("ref 99715012345678", "+971501234567")).toBe(false);
  });
});
