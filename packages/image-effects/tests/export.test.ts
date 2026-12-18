import { inflateSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import {
  marketingExportAt, marketingJpeg, marketingPng, marketingRaster,
  marketingRender, marketingSampleScene, marketingToRgba8,
} from "../src";

const scene = marketingSampleScene(64, 48);

describe("PNG", () => {
  it("has the signature, the size, and the pixels it was given", () => {
    const png = marketingPng(scene);
    expect([...png.subarray(0, 8)]).toEqual([137, 80, 78, 71, 13, 10, 26,
      10]);
    const dv = new DataView(png.buffer, png.byteOffset);
    expect(dv.getUint32(16)).toBe(64);
    expect(dv.getUint32(20)).toBe(48);
    let at = 8, idat: Uint8Array = new Uint8Array(0);
    while (at < png.length) {
      const len = dv.getUint32(at);
      const type = String.fromCharCode(...png.subarray(at + 4, at + 8));
      if (type === "IDAT") idat = png.subarray(at + 8, at + 8 + len);
      at += 12 + len;
    }
    const raw = inflateSync(idat);
    const px = marketingToRgba8(scene);
    for (let y = 0; y < 48; y += 7) {
      for (let x = 0; x < 64; x += 9) {
        const i = y * (64 * 4 + 1) + 1 + x * 4;
        expect(raw[i]).toBe(px[(y * 64 + x) * 4]);
      }
    }
  });
});

describe("JPEG", () => {
  it("starts and ends right and carries its size", () => {
    const j = marketingJpeg(scene, 85);
    expect([j[0], j[1]]).toEqual([0xff, 0xd8]);
    expect([j[j.length - 2], j[j.length - 1]]).toEqual([0xff, 0xd9]);
    const sof = j.findIndex((b, i) => b === 0xff && j[i + 1] === 0xc0);
    expect((j[sof + 5]! << 8) | j[sof + 6]!).toBe(48);
    expect((j[sof + 7]! << 8) | j[sof + 8]!).toBe(64);
  });
});

describe("sizes", () => {
  it("keeps proportions at the chosen long edge", () => {
    const r = marketingExportAt(marketingRaster(200, 100), 50);
    expect([r.width, r.height]).toEqual([50, 25]);
  });
});

describe("glyph exports", () => {
  it("gives a plain-text and an SVG version of the grid", () => {
    const r = marketingRender("ascii-art-generator",
      marketingSampleScene(240, 320), { nums: { columns: 60 } }, 1);
    const lines = (r.txt ?? "").trimEnd().split("\n");
    expect(lines.length).toBeGreaterThan(20);
    expect(lines.every((l) => l.length <= 60)).toBe(true);
    expect(r.svg).toMatch(/^<svg xmlns=/);
    expect(r.svg).toContain("<text ");
  });
});
