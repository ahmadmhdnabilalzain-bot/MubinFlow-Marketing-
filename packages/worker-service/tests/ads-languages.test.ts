// LEDGER 5bf: an ad's words are in the languages of the order's ads
// form, no other, and none of the chosen ones missing.
import { describe, expect, it } from "vitest";
import { adWordsWhy } from "../src/ads-words-gate";

const EN = "Fresh bread in Dubai. Order today.";
const AR = "خبز طازج في دبي. اطلبوا اليوم.";

describe("5bf: the ad words gate follows the answer", () => {
  it("asks for no Arabic when English alone was chosen", () => {
    expect(adWordsWhy({ en: EN, ar: "" }, [], ["en"])).toBeNull();
    expect(adWordsWhy({ en: EN, ar: AR }, [], ["en"])).toMatch(/Arabic/);
  });
  it("asks for no English when Arabic alone was chosen", () => {
    expect(adWordsWhy({ en: "", ar: AR }, [], ["ar"])).toBeNull();
    expect(adWordsWhy({ en: EN, ar: AR }, [], ["ar"])).toMatch(/English/);
  });
  it("asks for both whole when both were chosen", () => {
    expect(adWordsWhy({ en: EN, ar: AR }, [], ["en", "ar"])).toBeNull();
    expect(adWordsWhy({ en: EN, ar: "" }, [], ["en", "ar"]))
      .toMatch(/Arabic/);
  });
  it("keeps its other checks", () => {
    expect(adWordsWhy({ en: "We are the best.", ar: "" }, [], ["en"]))
      .toMatch(/claim/);
  });
});
