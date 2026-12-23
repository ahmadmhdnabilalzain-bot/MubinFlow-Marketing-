// What the client is told while their posts are made names both
// languages only when the order asked for both (4yz).
import { describe, expect, it } from "vitest";
import { makingLine } from "../src/social-order-lines";

describe("the making line follows the order's languages", () => {
  it("names both only for an order in both", () => {
    const both = makingLine({ brief: { languages: ["en", "ar"] } }, 4);
    expect(both.en).toContain("in English and Arabic");
  });
  it.each([[undefined], [["en"]], [["ar"]]])("names none: %s", (l) => {
    const got = makingLine({ brief: { languages: l } }, 4);
    expect(got.en).toContain("first 4 posts");
    expect(got.en + got.ar).not.toMatch(/English|Arabic|العربية/);
  });
});
