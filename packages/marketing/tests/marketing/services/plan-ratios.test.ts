import { describe, expect, it } from "vitest";
import {
  marketingPlanRatioCheck, marketingPlanRatioGap, marketingSlotOf,
} from "../../../src/marketing/services/plan-ratios";

const cal = { postSlots: [{ id: "ig_202612_001", platform: "instagram" },
  { id: "ig_202612_002", platform: "tiktok" }],
postContent: [{ id: "ig_202612_001", contentType: "static",
  made: "studio" },
  { id: "ig_202612_002", contentType: "video" }] };

describe("the plan's ratios against the slot's platform", () => {
  it("finds the slot's platform and kind by its key", () => {
    expect(marketingSlotOf(cal, "ig-202612-001")).toEqual({
      platform: "instagram", contentType: "static", made: "studio" });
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

describe("a still slot's plan as it is written", () => {
  const written = (piece: object, key = "ig-202612-001",
    more: object = {}, body: object = cal) => {
    const doc = { envelope: { artifact: "content-calendar",
      status: "released" }, body };
    const tx = { list: async (_c: string, _n: string,
      f: (d: unknown) => boolean) => ({ ok: true, records:
      [doc].filter(f).map((record) => ({ record })) }) };
    return marketingPlanRatioCheck({ run: { client: "c", step: { key },
      task: {} } } as never, tx as never, { as: "for-review", document: {
      envelope: { artifact: "production-plan" },
      body: { piece, ...more } } } as
      never) as Promise<{ message?: string } | null>;
  };

  it.each(["video", "motion", "voice", "sound"])(
    "is refused as a %s plan, saying what to add", async (kind) => {
      expect((await written({ kind }))?.message).toMatch(new RegExp(
        'piece.kind "picture" and .*piece.ratios.*takes 4:5 to 1.91:1'));
    });
  it("passes as a picture with a ratio the platform takes", async () => {
    expect(await written({ kind: "picture", ratios: ["4:5"] })).toBeNull();
  });
  it("asks nothing of a slot that is a film", async () => {
    expect(await written({ kind: "video" }, "ig-202612-002")).toBeNull();
  });

  const still = { kind: "picture", ratios: ["4:5"] };
  const route = (r: string, file?: string) => ({ routes: [{ part: "shot",
    route: r, ...(file ? { file } : {}) }] });

  it("buys nothing and asks no generation for studio work", async () => {
    for (const more of [route("generated"),
      { steps: { pieceEstimate: 400_000 } }]) {
      expect((await written(still, undefined, more))?.message)
        .toContain("studio work: it buys nothing");
    }
    expect(await written(still, undefined, { ...route("drawn-in-code"),
      steps: { pieceEstimate: 0 } })).toBeNull();
  });
  it("takes a slot that does not say how it is made as studio work",
    async () => {
      const unsaid = { ...cal, postContent: [{ id: "ig_202612_001",
        contentType: "static" }] };
      expect((await written(still, undefined, route("generated"), unsaid))
        ?.message).toContain("does not say this still is to be generated");
      const made = { ...cal, postContent: [{ id: "ig_202612_001",
        contentType: "static", made: "generated" }] };
      expect(await written(still, undefined, route("generated"), made))
        .toBeNull();
    });
  it("names the client's own file where the source is theirs",
    async () => {
      expect((await written(still, undefined,
        route("supplied-by-client")))?.message).toContain("`file`");
      expect(await written(still, undefined,
        route("supplied-by-client", "shop-front.jpg"))).toBeNull();
    });
});
