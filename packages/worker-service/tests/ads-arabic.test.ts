// The ad gate asks for Arabic only when the brief does (4yz).
import { describe, expect, it } from "vitest";
import { adWordsWhy } from "../src";

describe("Arabic in an ad", () => {
  it("is not asked of a brief that did not ask for it", () => {
    expect(adWordsWhy({ en: "Fresh bread at dawn", ar: "" }, [], false))
      .toBeNull();
  });
  it("is asked of a brief that did", () => {
    expect(adWordsWhy({ en: "Fresh bread at dawn", ar: "" }, [], true))
      .toBe("both languages are needed");
  });
  it("must be Arabic when it is given at all", () => {
    expect(adWordsWhy({ en: "Fresh bread", ar: "bread" }, [], false))
      .toBe("the Arabic holds no Arabic");
  });
});
