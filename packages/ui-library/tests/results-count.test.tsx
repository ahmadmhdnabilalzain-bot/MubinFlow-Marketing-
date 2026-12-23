// The command palette says how many results in the page's language,
// with Arabic's plural forms (W-WAVE1, motion).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { MARKETING_STRINGS, marketingResultKey } from "../src/strings";
import { shownLang } from "../../../org/client-arabic/lines";

const AR = JSON.parse(readFileSync(join(__dirname,
  "../../../org/client-arabic/ar.json"), "utf8"))["ui-count"];

describe("the count of results", () => {
  it("takes each Arabic form by the number", () => {
    const at = [1, 2, 3, 10, 11, 99, 100, 103];
    expect(at.map((n) => marketingResultKey("ar", n)))
      .toEqual(["oneResult", "twoResults", "fewResults", "fewResults",
        "manyResults", "manyResults", "manyResults", "fewResults"]);
    for (const k of new Set(["oneResult", "twoResults", "fewResults",
      "manyResults"])) expect(AR[k], k).toMatch(/[\u0621-\u064A]/);
  });
  it("is a sentence in English", () => {
    expect(MARKETING_STRINGS.en.results(1)).toBe("1 result");
    expect(MARKETING_STRINGS.en.results(3)).toBe("3 results");
  });
  it("is Arabic on an Arabic page, never an English sentence", () => {
    const said = MARKETING_STRINGS.ar.results(3);
    expect(said).toBe(shownLang("ar", "ui-count.fewResults") === "ar"
      ? "3 نتائج" : "3");
  });
});
