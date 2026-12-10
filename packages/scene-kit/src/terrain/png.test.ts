import { deflateSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { decodePng, encodePng } from "./png";

describe("png", () => {
  it("round trips RGB and RGBA", () => {
    for (const ch of [1, 3, 4]) {
      const data = new Uint8Array(5 * 4 * ch).map((_, i) => (i * 37) & 255);
      const back = decodePng(encodePng({ width: 5, height: 4, channels: ch,
        data }));
      expect(back.channels).toBe(ch);
      expect([...back.data]).toEqual([...data]);
    }
  });
  it("reads Sub, Up, Average and Paeth filtered rows", () => {
    const rows = [[1, 10, 5, 5], [2, 1, 1, 1], [3, 2, 2, 2], [4, 3, 3, 3]];
    const raw = Buffer.from(rows.flat());
    const enc = encodePng({ width: 3, height: 4, channels: 1,
      data: new Uint8Array(12) });
    // Swap the pixel payload for our filtered rows, keep the chunk frame.
    const idat = enc.indexOf("IDAT");
    const head = enc.subarray(0, idat - 4);
    const body = deflateSync(raw);
    const len = Buffer.alloc(4); len.writeUInt32BE(body.length);
    const crc = Buffer.alloc(4);
    const out = Buffer.concat([head, len, Buffer.from("IDAT"), body, crc,
      enc.subarray(enc.length - 12)]);
    const r = decodePng(out);
    expect([...r.data.subarray(0, 3)]).toEqual([10, 15, 20]);
    expect([...r.data.subarray(3, 6)]).toEqual([11, 16, 21]);
    expect([...r.data.subarray(6, 9)]).toEqual([7, 13, 19]);
    expect([...r.data.subarray(9, 12)]).toEqual([10, 16, 22]);
  });
  it("refuses what it cannot read", () => {
    expect(() => decodePng(new Uint8Array(20))).toThrow(/bad header/);
  });
});
