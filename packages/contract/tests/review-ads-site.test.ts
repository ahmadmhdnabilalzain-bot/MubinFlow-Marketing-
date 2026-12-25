// The till and the writer ask for the website by one rule; Google's
// search ad always links to it.
import { describe, expect, it } from "vitest";
import { adsSiteRefusal } from "../src/marketing-ads-needs";

describe("the website before payment", () => {
  it("is asked for Google under every goal it runs", () => {
    for (const goal of ["enquiries", "sales", "visits", "awareness"]) {
      expect(adsSiteRefusal(["google"], goal, undefined), goal)
        .toContain("website");
    }
  });
  it("is not asked of the profile for YouTube, whose form asks", () => {
    expect(adsSiteRefusal(["youtube"], "visits", undefined))
      .toBeUndefined();
  });
  it("is not asked where no ad links to it", () => {
    for (const p of ["tiktok", "snapchat", "linkedin", "x"]) {
      expect(adsSiteRefusal([p], "awareness", undefined), p)
        .toBeUndefined();
    }
  });
});
