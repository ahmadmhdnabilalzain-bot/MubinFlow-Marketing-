import { describe, expect, it } from "vitest";
import { decodePng } from "./fixtures/png";
import { testSheet } from "../src/sheet";

const svg = (body: string, vb = "0 0 100 100") =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">${body}</svg>`;
const disc = svg('<circle cx="50" cy="50" r="40"/>');
const slot = svg('<path fill-rule="evenodd" d="M10 10H90V90H10Z' +
  'M49 20H51V80H49Z"/>');
const bar = svg('<rect x="2" y="40" width="196" height="20"/>',
  "0 0 200 100");

describe("testSheet", () => {
  it("returns a PNG and lays out every test in order", async () => {
    const s = await testSheet(disc, { shelf: [slot, bar] });
    expect(s.png.subarray(1, 4).toString()).toBe("PNG");
    expect(s.labels).toEqual(["16 px", "24 px", "32 px", "80 px",
      "one colour", "reversed", "blur 0.03", "blur 0.06",
      "yours", "shelf 1", "shelf 2"]);
    expect(s.width).toBeLessThanOrEqual(1000);
  });

  it("passes a plain disc and flags a hairline slot", async () => {
    expect((await testSheet(disc)).flags).toEqual([]);
    const bad = await testSheet(slot);
    expect(bad.flags).toContain("counter-too-small");
    expect(bad.sizes.map((x) => x.size)).toEqual([16, 24, 32, 80]);
  });

  it("keeps at most eight shelf marks", async () => {
    const s = await testSheet(disc, { shelf: Array(11).fill(bar) });
    expect(s.labels.filter((l) => l.startsWith("shelf"))).toHaveLength(8);
  });

  it("wraps rows at the maximum width", async () => {
    const wide = await testSheet(disc, { shelf: Array(8).fill(bar),
      maxWidth: 500 });
    expect(wide.width).toBeLessThanOrEqual(500);
    const flat = await testSheet(disc, { shelf: Array(8).fill(bar) });
    expect(wide.height).toBeGreaterThan(flat.height);
  });

  it("blurs: a soft edge has mid grey the sharp one lacks", async () => {
    const sharp = await decodePng((await testSheet(disc,
      { blur: [0.001, 0.001] })).png);
    const soft = await decodePng((await testSheet(disc,
      { blur: [0.1, 0.1] })).png);
    const mid = (p: Uint8ClampedArray) => {
      let n = 0;
      for (let i = 0; i < p.length; i += 4) {
        if (p[i]! > 60 && p[i]! < 200) n++;
      }
      return n;
    };
    expect(mid(soft.data)).toBeGreaterThan(mid(sharp.data));
  });
});
