import { describe, expect, it } from "vitest";
import {
  MarketingHooks,
  MarketingLangCode,
  MarketingLanguageChoice,
  marketingLanguageChoiceOf,
  marketingLanguageCodes,
} from "../src";

describe("a French social order (4rk, 5bf)", () => {
  it("is stored and read by the shared fields", () => {
    for (const c of ["fr", "fr+en", "ar", "en", "both"]) {
      expect(MarketingLanguageChoice.parse(c)).toBe(c);
    }
    expect(MarketingLangCode.safeParse("French").success).toBe(false);
    expect(marketingLanguageCodes("both")).toEqual(["en", "ar"]);
    expect(marketingLanguageChoiceOf(["en", "ar"])).toBe("both");
    expect(marketingLanguageChoiceOf(["fr"])).toBe("fr");
  });
  it("carries its hook under the language code", () => {
    expect(MarketingHooks.parse({ fr: "Bonjour" })).toEqual(
      { fr: "Bonjour" });
    expect(MarketingHooks.safeParse({ french: "Bonjour" }).success)
      .toBe(false);
    expect(MarketingHooks.safeParse({}).success).toBe(false);
  });
});
