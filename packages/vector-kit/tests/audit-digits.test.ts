import { describe, expect, it } from "vitest";
import { visualRuns } from "../src/bidi";
import { outlineText } from "../src/text";

const AR = "noto-kufi-arabic-bold";
const drawn = (t: string) => visualRuns(t).map((r) => r.text);

describe("numbers and Latin words inside an Arabic line", () => {
  it("keeps each in its own left-to-right run", () => {
    expect(drawn("متجر 205")).toEqual(["205", "متجر "]);
    expect(drawn("متجر ٢٠٥")).toEqual(["٢٠٥", "متجر "]);
    expect(drawn("هاتف +971 50 123 4567"))
      .toEqual(["+971 50 123 4567", "هاتف "]);
    expect(drawn("Noor متجر")).toEqual(["Noor", " متجر"]);
    expect(drawn("2025")).toEqual(["2025"]);
  });

  for (const n of ["205", "٢٠٥"]) {
    it(`draws ${n} as it is written`, async () => {
      const alone = await outlineText(AR, n, 100);
      const both = await outlineText(AR, `متجر ${n}`, 100);
      // The number is first from the left, unchanged.
      expect(both.d.startsWith(alone.d)).toBe(true);
    });
  }
});
