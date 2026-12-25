// Ads run on the client's own ad account: the money is not taken for a
// platform where we know of none.
import { describe, expect, it } from "vitest";
import { adsAccountRefusal } from "../src";

const on = (platform: string, adAccount: string | null = null) =>
  ({ platform: platform as "tiktok", adAccount });

describe("an ad account for each platform", () => {
  it("names the platform with none, and where to make one", () => {
    const why = adsAccountRefusal([on("tiktok"), on("x", "18ce5")], []);
    expect(why).toContain("TikTok");
    expect(why).toContain("ads.tiktok.com");
    expect(why).not.toContain("ads.x.com");
  });
  it("is content with one typed or one already linked", () => {
    expect(adsAccountRefusal([on("meta", "act_1")], [])).toBeUndefined();
    expect(adsAccountRefusal([on("meta")], ["meta"])).toBeUndefined();
  });
  it("lets the Google Ads account buy the YouTube ads", () => {
    expect(adsAccountRefusal([on("google", "123-456-7890"),
      on("youtube")], [])).toBeUndefined();
    expect(adsAccountRefusal([on("youtube")], []))
      .toContain("ads.google.com");
  });
});
