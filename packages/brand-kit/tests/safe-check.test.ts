import { describe, expect, it } from "vitest";
import { checkFrame, checkPiece } from "../src/safe-check";
import { neededRatio, sampleHex } from "../src/safe-contrast";
import type { Image } from "../src/raster";
import type { Element } from "../src/safe-types";
import { zoneFor, zoneRect } from "../src/safe-zone";

function solid(w: number, h: number, rgb: [number, number, number]): Image {
  const data = new Uint8Array(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    data.set([rgb[0], rgb[1], rgb[2], 255], i * 4);
  }
  return { w, h, data };
}

const REEL = "instagram.reel";
const text = (over: Partial<Element> = {}): Element => ({
  id: "headline", kind: "text", colour: "#FFFFFF", sizePx: 48,
  box: { x: 200, y: 600, w: 600, h: 100 }, ...over,
});

describe("safe zone from delivery-profiles", () => {
  it("turns the Reels margins into a rectangle", () => {
    const z = zoneFor(REEL, 1080, 1920)!;
    expect(z.x0).toBeCloseTo(64.8);
    expect(z.y0).toBeCloseTo(268.8);
    expect(z.x1).toBeCloseTo(1015.2);
    expect(z.y1).toBeCloseTo(1248);
  });
  it("reads pixel margins as pixels", () => {
    const z = zoneRect({ unit: "px", top: 10, bottom: 20, left: 30,
      right: 40 }, 200, 100);
    expect(z).toEqual({ x0: 30, y0: 10, x1: 160, y1: 80 });
  });
  it("is null for a profile that states none", () => {
    expect(zoneFor("instagram.feed-image", 1080, 1350)).toBeNull();
  });
  it("refuses an unknown profile", () => {
    expect(() => zoneFor("nowhere.x", 10, 10)).toThrow(/no delivery/);
  });
});

describe("contrast on the pixels behind the text", () => {
  it("passes white on dark", () => {
    const r = checkFrame(REEL, { frame: "a", image: solid(1080, 1920,
      [10, 20, 40]), elements: [text()] });
    expect(r.ok).toBe(true);
    expect(r.contrast[0]!.worst).toBeGreaterThan(15);
  });
  it("fails white on light and says the ratio", () => {
    const r = checkFrame(REEL, { frame: "a", image: solid(1080, 1920,
      [240, 240, 235]), elements: [text()] });
    expect(r.ok).toBe(false);
    expect(r.findings[0]).toMatchObject({ rule: "contrast" });
    expect(r.findings[0]!.message).toMatch(/:1 is needed/);
  });
  it("uses the worse end, not the mean, of a busy picture", () => {
    const img = solid(1080, 1920, [10, 10, 10]);
    for (let y = 600; y < 700; y++) {
      for (let x = 200; x < 400; x++) {
        img.data.set([255, 255, 255, 255], (y * 1080 + x) * 4);
      }
    }
    const r = checkFrame(REEL, { frame: "a", image: img,
      elements: [text()] });
    expect(r.ok).toBe(false);
    expect(r.contrast[0]!.worst).toBeLessThan(1.1);
  });
  it("asks 3:1 for large text and 4.5:1 for small", () => {
    expect(neededRatio(text({ sizePx: 24 }))).toBe(3);
    expect(neededRatio(text({ sizePx: 19, bold: true }))).toBe(3);
    expect(neededRatio(text({ sizePx: 18 }))).toBe(4.5);
  });
  it("names an input gap instead of passing it", () => {
    const e = text(); delete e.colour;
    const r = checkFrame(REEL, { frame: "a", image: solid(1080, 1920,
      [0, 0, 0]), elements: [e] });
    expect(r.findings[0]!.rule).toBe("input");
  });
  it("skips transparent pixels", () => {
    const img = { w: 4, h: 4, data: new Uint8Array(64) };
    expect(sampleHex(img, { x: 0, y: 0, w: 4, h: 4 })).toEqual([]);
  });
});

describe("text and logo inside the zone", () => {
  const dark = () => solid(1080, 1920, [10, 20, 40]);
  it("refuses text in the bottom band and says by how much", () => {
    const r = checkFrame(REEL, { frame: "a", image: dark(), elements: [
      text({ box: { x: 200, y: 1500, w: 600, h: 100 } })] });
    expect(r.ok).toBe(false);
    expect(r.findings[0]).toMatchObject({ rule: "safe-zone" });
    expect(r.findings[0]!.message).toMatch(/352 px over the bottom/);
  });
  it("refuses a logo over the top edge", () => {
    const r = checkFrame(REEL, { frame: "a", image: dark(), elements: [
      { id: "logo", kind: "logo",
        box: { x: 100, y: 40, w: 120, h: 120 } }] });
    expect(r.findings[0]!.message).toMatch(/over the top/);
  });
  it("passes elements wholly inside", () => {
    const r = checkFrame(REEL, { frame: "a", image: dark(), elements: [
      text(), { id: "logo", kind: "logo",
        box: { x: 100, y: 300, w: 120, h: 120 } }] });
    expect(r.ok).toBe(true);
  });
  it("accepts a stated zone over the profile's", () => {
    const r = checkFrame("instagram.feed-image", { frame: "a",
      image: dark(), elements: [text()] },
    { zone: { x0: 500, y0: 0, x1: 1080, y1: 1920 } });
    expect(r.findings[0]!.message).toMatch(/over the left/);
  });
});

describe("a video as sampled frames", () => {
  const frame = (name: string, rgb: [number, number, number]) => ({
    frame: name, image: solid(1080, 1920, rgb), elements: [text()] });
  it("fails when one frame fails, and names it", () => {
    const r = checkPiece(REEL, [frame("0s", [0, 0, 30]),
      frame("4s", [250, 250, 250])]);
    expect(r.ok).toBe(false);
    expect(r.frames.filter((f) => !f.ok).map((f) => f.frame))
      .toEqual(["4s"]);
  });
  it("says when a profile has no zone", () => {
    const r = checkPiece("instagram.feed-image", [{ frame: "a",
      image: solid(1080, 1350, [0, 0, 0]), elements: [text()] }]);
    expect(r.ok).toBe(true);
    expect(r.notes[0]).toMatch(/confirm with the platform/);
  });
  it("refuses no frames", () => {
    expect(() => checkPiece(REEL, [])).toThrow(/no frame/);
  });
});
