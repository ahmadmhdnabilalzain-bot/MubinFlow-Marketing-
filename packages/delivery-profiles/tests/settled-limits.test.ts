// Copy limits as settled (org/settled/platforms.json).
import { describe, expect, it } from "vitest";
import { getCopyLimit, getProfile } from "../src";

describe("the settled copy limits", () => {
  it("takes five hashtags at most on Instagram and TikTok", () => {
    expect([getCopyLimit("instagram.caption")?.hashtagsMax,
      getCopyLimit("tiktok.caption")?.hashtagsMax]).toEqual([5, 5]);
  });
  it("puts a pin title's point in the first 25 characters", () => {
    expect(getCopyLimit("pinterest.title")?.recommendedMax).toBe(25);
  });
});

describe("X video and Reels ad text, as settled", () => {
  it("holds the free API size, 1920 x 1200 and 40 frames", () => {
    const p = getProfile("x.video")!;
    expect([p.fileBytes?.max, p.pixels?.max, p.frameRate?.max,
      p.lengthSeconds?.max])
      .toEqual([512_000_000, { w: 1920, h: 1200 }, 40, 1200]);
  });
  it("shows 44 characters of a Reels ad's primary text", () => {
    expect(getCopyLimit("meta-ads.reels-primary-text")?.recommendedMax)
      .toBe(44);
  });
});
