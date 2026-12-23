import { describe, expect, it } from "vitest";
import {
  MARKETING_OUTPUT_CEILINGS, MARKETING_OUTPUT_KINDS, marketingCeilingOf,
  marketingCeilingStated,
} from "@payroll/contract";
import {
  marketingSizeForDestinations as size,
} from "../../src/marketing/right-size-kinds";
import {
  marketingSlotDestinationsOf as slots,
} from "../../src/marketing/slot-destinations";

const d = (platform: string, kind: string) => ({ platform, kind }) as never;

describe("marketingSizeForDestinations", () => {
  it("holds a piece to a stated ceiling, aspect kept", () => {
    const r = size({ asked: { width: 2160, height: 2700 },
      destinations: [d("instagram", "image")] });
    expect(r.size).toEqual({ width: 1080, height: 1350 });
    expect(r.uses[0]).toMatchObject({ use: "stated",
      source: "https://help.instagram.com/1631821640426723" });
  });
  it("never goes above the size asked", () => {
    const r = size({ asked: { width: 720, height: 900 },
      destinations: [d("instagram", "image")] });
    expect(r.size).toEqual({ width: 720, height: 900 });
  });
  it("turns a stated video box to the way the piece is held", () => {
    const portrait = size({ asked: { width: 1080, height: 1920 },
      destinations: [d("x", "video")] });
    expect(portrait.size).toEqual({ width: 720, height: 1280 });
    const wide = size({ asked: { width: 1920, height: 1080 },
      destinations: [d("x", "video")] });
    expect(wide.size).toEqual({ width: 1280, height: 720 });
  });
  it("takes the highest stated ceiling among destinations", () => {
    const r = size({ asked: { width: 2160, height: 3840 },
      destinations: [d("x", "video"), d("youtube", "reel")] });
    expect(r.size).toEqual({ width: 1080, height: 1920 });
  });
  it("keeps the asked size where a destination states none", () => {
    const r = size({ asked: { width: 2160, height: 3840 },
      destinations: [d("x", "video"), d("snapchat", "video")] });
    expect(r.size).toEqual({ width: 2160, height: 3840 });
    expect(r.uses.map((u) => u.use)).toEqual(["stated", "none"]);
    expect(r.uses[1]!.note).toBe("no stated ceiling");
    expect(r.uses[1]!.source).toMatch(/snapchat/);
  });
  it("keeps the asked size with all destinations unstated", () => {
    const r = size({ asked: { width: 1080, height: 1920, fps: 30 },
      destinations: [d("tiktok", "story"), d("nowhere", "image")] });
    expect(r.size).toEqual({ width: 1080, height: 1920, fps: 30 });
    expect(r.uses.every((u) => u.use === "none")).toBe(true);
  });
  it("caps the rate and weight a ceiling states", () => {
    const r = size({ asked: { width: 1280, height: 720, bitrate: 8000,
      fps: 60 }, destinations: [d("x", "video")] });
    expect(r.size.bitrate).toBe(2048);
    expect(r.size.fps).toBe(60);
  });
  it("a render for one platform is never above its ceiling", () => {
    for (const [platform, row] of Object.entries(
      MARKETING_OUTPUT_CEILINGS)) {
      for (const kind of MARKETING_OUTPUT_KINDS) {
        const c = marketingCeilingOf(platform, kind)!;
        if (!marketingCeilingStated(c)) continue;
        for (const asked of [{ width: 4000, height: 3000 },
          { width: 3000, height: 4000 }]) {
          const r = size({ asked, destinations: [d(platform, kind)] });
          const s = r.size;
          if (c.width && c.height) {
            const [lo, hi] = [Math.min(c.width, c.height),
              Math.max(c.width, c.height)];
            expect(Math.min(s.width!, s.height!)).toBeLessThanOrEqual(lo);
            expect(Math.max(s.width!, s.height!)).toBeLessThanOrEqual(hi);
          } else if (c.width) {
            expect(s.width!).toBeLessThanOrEqual(c.width);
          }
          expect(s.width!).toBeLessThanOrEqual(asked.width);
        }
      }
    }
  });
  it("a piece with no destination is left as asked", () => {
    expect(size({ asked: { width: 100, height: 50 }, destinations: [] })
      .size).toEqual({ width: 100, height: 50 });
  });
});

describe("the ceilings data", () => {
  it("has every kind for every connector, each sourced and dated", () => {
    for (const row of Object.values(MARKETING_OUTPUT_CEILINGS)) {
      for (const kind of MARKETING_OUTPUT_KINDS) {
        const c = row[kind] as never as Record<string, string>;
        expect(c).toBeDefined();
        expect(c.source ?? c.page).toMatch(/^https:\/\//);
        expect(c.read).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      }
    }
  });
});

describe("marketingSlotDestinationsOf", () => {
  const body = { postSlots: [{ id: "rim_202612_001", platform: "x" },
    { id: "rim_202612_002", platform: "instagram" },
    { id: "rim_202612_003", platform: "linkedin" }],
  postContent: [{ id: "rim_202612_001", contentType: "reel" },
    { id: "rim_202612_002", contentType: "static" },
    { id: "rim_202612_003", contentType: "text" }] };
  it("names the platform and the kind its content type makes", () => {
    expect(slots(body, "rim-202612-001")).toEqual(
      [{ platform: "x", kind: "reel" }]);
    expect(slots(body, "rim-202612-002")).toEqual(
      [{ platform: "instagram", kind: "image" }]);
  });
  it("gives none for text, an unknown slot or an unreadable body", () => {
    expect(slots(body, "rim-202612-003")).toEqual([]);
    expect(slots(body, "nope")).toEqual([]);
    expect(slots("x", "rim-202612-001")).toEqual([]);
  });
});
