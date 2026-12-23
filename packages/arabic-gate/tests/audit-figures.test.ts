import { describe, expect, it } from "vitest";
import { marketingBilingualFaults } from "../src/engine-checks";

const faults = (en: string, ar: string) =>
  marketingBilingualFaults({ id: "l", en, ar }).map((f) => f.excerpt);

describe("figures in both languages", () => {
  it("does not accept a longer figure for a shorter one", () => {
    expect(faults("50 AED", "500 درهم")).toEqual(["50"]);
    expect(faults("5 AED", "1.5 درهم")).toEqual(["5"]);
  });
  it("reads thousands and Arabic separators alike", () => {
    expect(faults("1,000 AED", "١٠٠٠ درهم")).toEqual([]);
    expect(faults("1,000,000 AED", "1,000,000 درهم")).toEqual([]);
    expect(faults("2.5 km", "٢٫٥ كم")).toEqual([]);
  });
  it("does not read a number inside another Arabic word", () => {
    expect(faults("6 rooms", "استمتع بالغرف")).toEqual(["6"]);
    expect(faults("10 rooms", "عشرين غرفة")).toEqual(["10"]);
    expect(faults("5 rooms", "خمسين غرفة")).toEqual(["5"]);
  });
  it("still reads a figure written as a word", () => {
    for (const [en, ar] of [["1 hour", "ساعة واحدة"],
      ["2 days", "خلال يومين"], ["3 rooms", "وثلاث غرف"],
      ["4 rooms", "الأربعة"], ["6 rooms", "ستة غرف"],
      ["8 rooms", "ثماني غرف"], ["2 rooms", "غرفتان اثنتان"]] as const) {
      expect(faults(en, ar), ar).toEqual([]);
    }
  });
});
