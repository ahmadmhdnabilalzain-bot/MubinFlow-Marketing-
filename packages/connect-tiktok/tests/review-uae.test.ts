// TikTok ad locations are the UAE only, as on the other ad platforms.
import { describe, expect, it } from "vitest";
import { targetingOf, TikTokSettings } from "../src/ads-plan";

const aud = (locations: string[], over: object = {}) => ({
  source: "targeting", targeting: { locations, languages: [],
    interests: [], ...over } }) as never;

describe("tiktok locations", () => {
  it.each([[["SA"]], [["AE", "US"]], [[]]])("refuses audience %j", (l) => {
    const a: any = targetingOf(aud(l), ["290557"]);
    expect(a.ok).toBe(false);
    expect(a.message).toContain("only the UAE");
  });
  it("takes the UAE", () => {
    expect(targetingOf(aud(["AE"]), ["290557"]))
      .toMatchObject({ ok: true });
  });
  it.each([[["784"]], [["290557", "6252001"]], [[]]])(
    "the plan cannot name %j", (ids) => {
      expect(TikTokSettings.shape.locationIds.safeParse(ids).success)
        .toBe(false);
    });
});
