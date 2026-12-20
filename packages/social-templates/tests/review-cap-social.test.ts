// Review of the cm-ss units (cap-social): faults found by reading the
// code, each pinned by a test that failed before its fix.
import path from "node:path";
import { describe, expect, it } from "vitest";
import type { Browser } from "playwright-core";
import { placeOverlay, type OverlaySpec } from "../src/overlay";
import { overlaySlide } from "../src/overlay-set";
import { reflowPage, reflowSlide } from "../src/reflow";
import { renderSlide } from "../src/render";
import { realNameIn, renderTrend, type TrendInput } from "../src/trend";
import { BRAND, EN, input, photo, tmp } from "./kit";

/** A browser whose pages work until `evaluate` is called past `ok`
 * times in all; it counts the pages opened and closed. */
function fake(ok: number) {
  const s = { opened: 0, closed: 0, calls: 0 };
  const browser = { newPage: async () => { s.opened++;
    return { setContent: async () => undefined, screenshot: async () => 0,
      evaluate: async () => { if (++s.calls > ok) throw new Error("boom");
        return { headline: { x: 100, y: 500, w: 800, h: 200 }, text: [],
          marks: [] }; },
      close: async () => { s.closed++; } }; },
  close: async () => undefined } as unknown as Browser;
  return { s, browser };
}

describe("no page is left open when a step throws", () => {
  const out = path.join(tmp("review-pages"), "x.png");
  const slide = input({ role: "post", shape: "1:1", lang: "en" });
  it("renderSlide", async () => {
    const { s, browser } = fake(0);
    await expect(renderSlide(slide, out, browser)).rejects.toThrow("boom");
    expect(s.closed).toBe(s.opened);
  });
  it("renderTrend", async () => {
    const { s, browser } = fake(0);
    const t: TrendInput = { format: "caption", shape: "1:1", lang: "en",
      brand: BRAND, caption: "Me when the karak arrives" };
    await expect(renderTrend(t, out, browser)).rejects.toThrow("boom");
    expect(s.closed).toBe(s.opened);
  });
  it("reflowSlide", async () => {
    const { s, browser } = fake(0);
    await expect(reflowSlide({ shape: "1:1", lang: "en", brand: BRAND,
      copy: EN }, out, browser)).rejects.toThrow("boom");
    expect(s.closed).toBe(s.opened);
  });
  it("overlaySlide (the composing page)", async () => {
    const { s, browser } = fake(2);
    const file = photo(path.dirname(out));
    await expect(overlaySlide(slide, file, out, [{ layer: "circle",
      anchor: "top-end" }], browser)).rejects.toThrow("boom");
    expect(s.closed).toBe(s.opened);
  });
});

describe("the real-name check cannot be switched off", () => {
  const brand = { ...BRAND, handle: "@majlis.tea" };
  it("an empty allowNames entry changes nothing", () => {
    expect(realNameIn("Meet Mohammed Rahman at the counter today",
      { brand, allowNames: [""] })).not.toBeNull();
  });
  it("an Arabic handle is a handle", () => {
    expect(realNameIn("شكراً @محمد_علي على الشاي",
      { brand })).toMatch(/handle/);
  });
});

describe("numbers that are not numbers are refused", () => {
  const spec = (size: number): OverlaySpec => ({ width: 1080, height: 1350,
    lang: "en", headline: { x: 120, y: 480, w: 840, h: 280 },
    ink: "#3A2417", accent: "#B4572B",
    items: [{ layer: "burst", anchor: "top-end", size }] });
  it("an overlay size of NaN", () => {
    expect(() => placeOverlay(spec(Number.NaN))).toThrow(/size/);
  });
  it("a reflow focus of NaN never reaches the CSS", () => {
    const html = reflowPage({ shape: "4:5", lang: "en", brand: BRAND,
      copy: EN, focus: { x: Number.NaN, y: 0.3 } });
    expect(/--focus:([^;]*);/.exec(html)?.[1]).toBe("50% 30%");
  });
});
