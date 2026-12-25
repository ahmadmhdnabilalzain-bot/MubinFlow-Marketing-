// LEDGER 5bf: the client's language answer rules every piece of the
// order; a piece lacking a chosen language, or holding another, is
// refused.
import { describe, expect, it } from "vitest";
import { marketingAdLanguages, marketingLanguageFault }
  from "../src/marketing-order-languages";

const EN = "Fresh bread in Dubai. Order today.";
const AR = "خبز طازج في دبي. اطلبوا اليوم.";

describe("5bf: the ads answer", () => {
  it("is English alone, Arabic alone or both, English first", () => {
    expect(marketingAdLanguages(["english"])).toEqual(["en"]);
    expect(marketingAdLanguages(["emirati-arabic"])).toEqual(["ar"]);
    expect(marketingAdLanguages(
      ["modern-standard-arabic", "english"])).toEqual(["en", "ar"]);
  });
  it("is never assumed: no answer is refused", () => {
    expect(() => marketingAdLanguages([])).toThrow(/language/);
  });
});

describe("5bf: the block", () => {
  const why = marketingLanguageFault;
  it("passes exactly the chosen languages", () => {
    expect(why({ en: EN, ar: "" }, ["en"])).toBeNull();
    expect(why({ en: "", ar: AR }, ["ar"])).toBeNull();
    expect(why({ en: EN, ar: AR }, ["en", "ar"])).toBeNull();
  });
  it("refuses a chosen language that is missing", () => {
    expect(why({ en: EN, ar: "" }, ["en", "ar"])).toMatch(/Arabic/);
    expect(why({ en: "", ar: AR }, ["en", "ar"])).toMatch(/English/);
    expect(why({ en: "", ar: "" }, ["ar"])).toMatch(/Arabic/);
  });
  it("refuses a language the client did not choose", () => {
    expect(why({ en: EN, ar: AR }, ["en"])).toMatch(/Arabic/);
    expect(why({ en: EN, ar: AR }, ["ar"])).toMatch(/English/);
  });
  it("refuses Arabic inside English, and an Arabic text with none",
    () => {
      expect(why({ en: AR, ar: "" }, ["en"])).toMatch(/Arabic/);
      expect(why({ en: "", ar: EN }, ["ar"])).toMatch(/no Arabic/);
    });
});
