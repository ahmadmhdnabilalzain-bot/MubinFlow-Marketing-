import { describe, expect, it } from "vitest";
import {
  MARKETING_RHYTHM, marketingRhythmRefusal, marketingRhythmRow,
} from "../src/marketing-rhythm";

describe("the rhythm table", () => {
  it("has one row for each platform and kind, with a source", () => {
    const keys = MARKETING_RHYTHM.map((r) => `${r.platform}/${r.kind}`);
    expect(new Set(keys).size).toBe(keys.length);
    for (const r of MARKETING_RHYTHM) {
      expect(r.source.length).toBeGreaterThan(0);
      expect(Number.isInteger(r.maxPerWeek) && r.maxPerWeek > 0).toBe(true);
    }
  });
  it("lets a rhythm at or under its row through", () => {
    const row = marketingRhythmRow("instagram", "image")!;
    expect(marketingRhythmRefusal({ platform: "instagram", kind: "image",
      perWeek: row.maxPerWeek })).toBeNull();
  });
  it("refuses a rhythm above its row, naming the row", () => {
    const why = marketingRhythmRefusal({ platform: "instagram",
      kind: "image", perWeek: 22 });
    expect(why).toMatch(/row instagram\/image, at most 5 a week/);
  });
  it("refuses a platform and kind with no row", () => {
    expect(marketingRhythmRefusal({ platform: "tiktok", kind: "image",
      perWeek: 1 })).toMatch(/row tiktok\/image does not exist/);
  });
});
