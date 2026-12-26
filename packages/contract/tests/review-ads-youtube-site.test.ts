// REVIEW: a YouTube ad opens the address given on the ads form, so the
// account's website is not asked for it.
import { describe, expect, it } from "vitest";
import { adsSiteRefusal } from "../src";

describe("the website asked before payment", () => {
  it("is not the account's for YouTube alone", () => {
    expect(adsSiteRefusal(["youtube"], "visits", undefined))
      .toBeUndefined();
  });
  it("is still asked for a platform beside it", () => {
    expect(adsSiteRefusal(["youtube", "tiktok"], "visits", undefined))
      .toMatch(/^TikTok: /);
  });
});
