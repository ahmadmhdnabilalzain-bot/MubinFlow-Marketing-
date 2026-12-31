import { describe, expect, it } from "vitest";
import { deflateSync, crc32 } from "node:zlib";
import { decodePng, encodePng } from "../src/textures/png";
import { makeRaster, resize } from "../src/textures/raster";
import { standIn, standInPng } from "./textures-standin";

describe("png", () => {
  it("round-trips a picture exactly", () => {
    const a = standIn(37, 21);
    const b = decodePng(encodePng(a));
    expect(b.w).toBe(37);
    expect(Array.from(b.data)).toEqual(Array.from(a.data));
  });
  it("reads grey pictures and Sub and Up filters", () => {
    const rows = [[1, 10, 5, 5], [2, 1, 1, 1]];
    const raw = Buffer.from(rows.flat());
    const ch = (t: string, body: Buffer) => {
      const h = Buffer.alloc(8); h.writeUInt32BE(body.length); h.write(t, 4);
      const c = Buffer.alloc(4);
      c.writeUInt32BE(crc32(Buffer.concat([h.subarray(4), body])));
      return Buffer.concat([h, body, c]);
    };
    const ihdr = Buffer.alloc(13);
    ihdr.writeUInt32BE(3, 0); ihdr.writeUInt32BE(2, 4); ihdr[8] = 8;
    const png = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
      ch("IHDR", ihdr), ch("IDAT", deflateSync(raw)), ch("IEND",
        Buffer.alloc(0))]);
    const r = decodePng(png);
    expect([r.data[0], r.data[4], r.data[8]]).toEqual([10, 15, 20]);
    expect([r.data[12], r.data[16], r.data[20]]).toEqual([11, 16, 21]);
  });
  it("refuses what is not a png", () => {
    expect(() => decodePng(new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8, 9])))
      .toThrow("not a png");
  });
});







describe("resize", () => {
  it("keeps the colour of a flat picture", () => {
    const r = makeRaster(4, 4); r.data.fill(77);
    expect(resize(r, 9, 7).data[40]).toBe(77);
  });
});
