// Copy limits as settled (org/settled/platforms.json).
import { describe, expect, it } from "vitest";
import { getCopyLimit } from "../src";

describe("the settled copy limits", () => {
  it("takes five hashtags at most on Instagram and TikTok", () => {
    expect([getCopyLimit("instagram.caption")?.hashtagsMax,
      getCopyLimit("tiktok.caption")?.hashtagsMax]).toEqual([5, 5]);
  });
  it("puts a pin title's point in the first 25 characters", () => {
    expect(getCopyLimit("pinterest.title")?.recommendedMax).toBe(25);
  });
});
