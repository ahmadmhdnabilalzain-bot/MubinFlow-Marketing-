// The fal.ai price table: rows only from a page's own price text.
import { describe, expect, it } from "vitest";
import { FAL_PRICES } from "../src/prices-fal";
import { priceOf } from "../src/prices";

const rows = Object.entries(FAL_PRICES.rows);

describe("the fal.ai price table", () => {
  it("gives every row a figure, a unit and a fal.ai page", () => {
    for (const [key, r] of rows) {
      expect(r.micros, key).toBeGreaterThan(0);
      expect(r.unit, key).not.toBe("");
      expect(r.source, key).toMatch(/^https:\/\/fal\.ai\//);
    }
  });
  it("keeps the two rows read on 2026-12-06", () => {
    expect(priceOf(FAL_PRICES, "bytedance/seedance-2.0/text-to-video", 5))
      .toBe(5 * 303_400);
    expect(FAL_PRICES.rows["bytedance/seedance-2.0/fast/text-to-video"]
      ?.micros).toBe(241_900);
  });
  it("prices film by the second from the pages read on 2026-12-11", () => {
    expect(priceOf(FAL_PRICES, "fal-ai/veo3.1/fast", 8)).toBe(8 * 150_000);
    expect(priceOf(FAL_PRICES, "kling/v4/text-to-video", 10))
      .toBe(1_570_000);
    expect(priceOf(FAL_PRICES, "fal-ai/sync-lipsync/v2", 60))
      .toBe(3_000_000);
  });
  it("prices MiniMax H3, Happy Wan and Bria film by the second", () => {
    expect(priceOf(FAL_PRICES, "minimax/h3-max/text-to-video", 5))
      .toBe(400_000);
    expect(priceOf(FAL_PRICES, "alibaba/happy-wan/text-to-video", 5))
      .toBe(500_000);
    expect(priceOf(FAL_PRICES, "bria/video/background-removal", 10))
      .toBe(1_400_000);
  });
  it("prices Wan 3.0 and Seedance 2.5 rows from the 2026-12-11 pages",
    () => {
      expect(priceOf(FAL_PRICES, "alibaba/wan-3.0/text-to-video", 5))
        .toBe(500_000);
      expect(priceOf(FAL_PRICES, "alibaba/wan-3.0-prime/text-to-video", 5))
        .toBe(700_000);
      expect(priceOf(FAL_PRICES,
        "bytedance/seedance-2.5/reference-to-video", 10)).toBe(4_730_000);
    });
  it("states fal's token rates, dearer than Google's direct ones", () => {
    const fal = FAL_PRICES.rows["google/nano-banana-3:out-image"]!.micros;
    expect(fal).toBeCloseTo(35.294, 3);
    expect(fal / 30).toBeCloseTo(1.176, 2);
  });
  it("names the unit that is not a second", () => {
    expect(FAL_PRICES.rows["fal-ai/seedvr/upscale/video"]!.unit)
      .toContain("megapixel");
    expect(FAL_PRICES.rows["bytedance/seedream/v5.5/text-to-image"]!.unit)
      .toBe("picture");
  });
  it("refuses a model the table does not hold", () => {
    expect(() => priceOf(FAL_PRICES, "fal-ai/not-a-model", 1))
      .toThrow("no price row");
  });
});
