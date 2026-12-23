// The still that stands in for a moving background keeps text readable:
// measured in Chromium, pixel by pixel, not assumed (W-WAVE1, motion).
import { chromium, type Browser } from "playwright-core";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { cssGradient } from "../src/fallback";

let browser: Browser;
beforeAll(async () => {
  browser = await chromium.launch({ args: ["--no-sandbox"],
    executablePath: "/opt/pw-browsers/chromium" });
});
afterAll(async () => { await browser?.close(); });

const lum = (rgb: number[]): number => {
  const [r, g, b] = rgb.map((v) => v / 255).map((v) =>
    v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};
const ratio = (a: number, b: number): number =>
  (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

/** The lowest contrast `text` has over any pixel of the still. */
async function worst(cols: string[], text: number[]): Promise<number> {
  const p = await browser.newPage({ viewport: { width: 480, height: 320 } });
  await p.setContent(`<body style="margin:0"><div style="height:320px;`
    + `background:${cssGradient(cols)}"></div>`);
  const png = (await p.screenshot()).toString("base64");
  const pixels = await p.evaluate(async (src) => {
    const img = new Image();
    img.src = `data:image/png;base64,${src}`;
    await img.decode();
    const c = document.createElement("canvas");
    c.width = img.width; c.height = img.height;
    const g = c.getContext("2d")!;
    g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data;
    const seen = new Set<number>();
    for (let i = 0; i < d.length; i += 4)
      seen.add((d[i]! << 16) | (d[i + 1]! << 8) | d[i + 2]!);
    return [...seen];
  }, png);
  await p.close();
  return Math.min(...pixels.map((n) => ratio(lum(text),
    lum([n >> 16, (n >> 8) & 255, n & 255]))));
}

const WHITE = [255, 255, 255], INK = [0, 0, 0];

describe("the still keeps its text readable", () => {
  it.each([
    ["a dark ground with bright accents", WHITE,
      ["#101820", "#ff2d2d", "#2dff5a", "#2d6bff", "#ffee2d"]],
    ["a light ground with deep accents", INK,
      ["#f4f6f8", "#1a237e", "#004d40", "#7f0000"]],
    ["two colours", WHITE, ["#0b0f14", "#e6f0ff"]],
  ])("%s: 4.5 to 1 at every pixel", async (_n, text, cols) => {
    expect(await worst(cols, text)).toBeGreaterThanOrEqual(4.5);
  });

  it("the measure can fail: a flat mid grey is not enough", async () => {
    expect(await worst(["#888888", "#888888"], WHITE)).toBeLessThan(4.5);
  });
});
