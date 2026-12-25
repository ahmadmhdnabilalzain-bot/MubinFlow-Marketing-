// A licence or permit number the client gave for their ads is on every
// ad: one without it is refused.
import { describe, expect, it } from "vitest";
import { licenceNumbers, licenceWhy } from "../src/ads-licence";
import { creativesFrom } from "../src/ads-maker";

describe("the licence number on an ad", () => {
  it("is read from the client's own answer", () => {
    expect(licenceNumbers("Yes, trade licence CN-1234567."))
      .toEqual(["CN-1234567"]);
    expect(licenceNumbers("Permit 7123456789, renewed 2026"))
      .toEqual(["7123456789"]);
    expect(licenceNumbers("رقم الرخصة ١٢٣٤٥٦")).toEqual(["123456"]);
    expect(licenceNumbers("No, we need none")).toEqual([]);
  });
  it("must be in every language of the ad", () => {
    const n = ["123456"];
    expect(licenceWhy({ en: "Homes. Permit 123456", ar: "" }, n))
      .toBeNull();
    expect(licenceWhy({ en: "Homes. Permit 123456", ar: "بيوت" }, n))
      .toContain("123456");
    expect(licenceWhy({ en: "Homes 123456", ar: "بيوت ١٢٣٤٥٦" }, n))
      .toBeNull();
  });
  it("refuses a written ad that leaves it out", () => {
    const plan = { platforms: [{ platform: "meta" }] } as never;
    const said = (en: string) => creativesFrom(JSON.stringify({ ads: [
      { platform: "meta", en, ar: "" }] }), plan, [], ["en"], ["123456"]);
    expect(said("A home in Dubai")).toMatchObject({ ok: false });
    expect(said("A home in Dubai. Permit 123456"))
      .toMatchObject({ ok: true });
  });
});
