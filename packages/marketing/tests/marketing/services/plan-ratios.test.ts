import { describe, expect, it } from "vitest";
import {
  marketingPlanRatioGap, marketingSlotOf,
} from "../../../src/marketing/services/plan-ratios";

const cal = { postSlots: [{ id: "ig_202612_001", platform: "instagram" },
  { id: "ig_202612_002", platform: "tiktok" }],
postContent: [{ id: "ig_202612_001", contentType: "static" },
  { id: "ig_202612_002", contentType: "video" }] };

describe("the plan's ratios against the slot's platform", () => {
  it("finds the slot's platform and kind by its key", () => {
    expect(marketingSlotOf(cal, "ig-202612-001")).toEqual({
      platform: "instagram", contentType: "static" });
    expect(marketingSlotOf(cal, "ig-202612-009")).toBeNull();
  });
  it("accepts a 4:5 layout for the feed", () => {
    const s = marketingSlotOf(cal, "ig-202612-001")!;
    expect(marketingPlanRatioGap(["4:5", "9:16"], s)).toBeNull();
    expect(marketingPlanRatioGap(["1:1"], s)).toBeNull();
  });
  it("refuses a 9:16-only plan for the feed, with the reason", () => {
    const s = marketingSlotOf(cal, "ig-202612-001")!;
    expect(marketingPlanRatioGap(["9:16"], s)).toMatch(
      /designed 9:16; instagram\.feed-image takes 4:5 to 1\.91:1/);
    expect(marketingPlanRatioGap([], s)).toMatch(/no ratio/);
  });
  it("asks nothing of a slot that is not a still", () => {
    const s = marketingSlotOf(cal, "ig-202612-002")!;
    expect(marketingPlanRatioGap(["9:16"], s)).toBeNull();
  });
});
