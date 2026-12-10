import { describe, expect, it } from "vitest";
import { deflateSync, crc32 } from "node:zlib";
import { generateTexture, type TexturePort } from "../src/textures/generate";
import { mediaTexturePort, type MediaLike } from "../src/textures/media-port";
import { pbrFromAlbedo } from "../src/textures/pbr";
import { decodePng, encodePng } from "../src/textures/png";
import { texturePrompt } from "../src/textures/prompt";
import { makeRaster, resize } from "../src/textures/raster";
import {
  makeSeamless, seamScore, tilePreview,
} from "../src/textures/seamless";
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

describe("seamless", () => {
  it("makes a plain tile show a seam, and the fix hide it", () => {
    const r = standIn(128);
    const before = seamScore(r);
    expect(before).toBeGreaterThan(1.8);
    const s = makeSeamless(r);
    expect(seamScore(s)).toBeLessThan(1.3);
    expect(seamScore(s)).toBeLessThan(before / 1.5);
    expect(s.w).toBe(128);
  });
  it("can tile on one axis only", () => {
    const r = standIn(96, 64);
    const x = makeSeamless(r, "x");
    expect(seamScore(x, "x")).toBeLessThan(1.3);
    expect(seamScore(x, "y")).toBeGreaterThan(seamScore(x, "x") * 1.2);
  });
  it("keeps the middle of the picture as it was", () => {
    const r = standIn(64);
    const s = makeSeamless(r), i = (32 * 64 + 32) * 4;
    expect(s.data[i]).toBe(r.data[i]);
  });
  it("tiles a preview", () => {
    const p = tilePreview(standIn(16), 3);
    expect(p.w).toBe(48);
    expect(p.data[0]).toBe(p.data[16 * 4]);
  });
});

describe("pbr maps", () => {
  it("gives a flat normal for a flat picture", () => {
    const flat = makeRaster(16, 16);
    flat.data.fill(120);
    const m = pbrFromAlbedo(flat);
    expect(Array.from(m.normal.data.subarray(0, 3))).toEqual([128, 128, 255]);
  });
  it("tilts normals where the picture changes", () => {
    const m = pbrFromAlbedo(makeSeamless(standIn(64)));
    const xs = new Set<number>();
    for (let i = 0; i < 64 * 64; i++) xs.add(m.normal.data[i * 4]!);
    expect(xs.size).toBeGreaterThan(10);
    expect(m.height.w).toBe(64);
    expect(m.roughness.data[3]).toBe(255);
  });
  it("wraps: the left edge is lit by the right", () => {
    const r = makeRaster(8, 8);
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      const v = x === 7 ? 255 : 0, i = (y * 8 + x) * 4;
      r.data.set([v, v, v, 255], i);
    }
    const n = pbrFromAlbedo(r, { blur: 0, strength: 4 }).normal;
    expect(n.data[0]).not.toBe(128);
  });
});

describe("prompt", () => {
  it("asks for a flat, even, tileable material", () => {
    const p = texturePrompt({ subject: "weathered  sandstone wall",
      palette: "warm sand" });
    expect(p).toContain("Seamless texture of weathered sandstone wall");
    expect(p).toContain("no perspective");
    expect(p).toContain("all four edges");
  });
  it("names one axis, or none", () => {
    expect(texturePrompt({ subject: "rope", seamless: "x" }))
      .toContain("left and right");
    expect(texturePrompt({ subject: "rope", seamless: "none" }))
      .not.toContain("tiles with no seam");
  });
  it("refuses scenes, lettering and empty or long subjects", () => {
    expect(() => texturePrompt({ subject: " " })).toThrow("subject");
    expect(() => texturePrompt({ subject: "a woman in a room" }))
      .toThrow("scene");
    expect(() => texturePrompt({ subject: "x".repeat(1300) }))
      .toThrow("at most");
  });
});

const portOf = (calls: { n: number; seeds: (number | undefined)[] },
  size = 128, cost = 40_000): TexturePort => async (r) => {
  calls.n++; calls.seeds.push(r.seed);
  return { bytes: standInPng(size), costMicros: cost };
};

describe("generateTexture", () => {
  it("makes a tile that wraps, with maps, from a stand-in model", async () => {
    const c = { n: 0, seeds: [] as (number | undefined)[] };
    const t = await generateTexture(portOf(c), { subject: "red brick",
      width: 128, seed: 7 }, { tries: 3 });
    expect(t.seam).toBeLessThan(1.6);
    expect(c.n).toBe(1);
    expect(t.maps.normal.w).toBe(128);
    expect(decodePng(t.png).w).toBe(128);
    expect(t.costMicros).toBe(40_000);
  });
  it("tries again, with a new seed, until a tile is good enough", async () => {
    const c = { n: 0, seeds: [] as (number | undefined)[] };
    const t = await generateTexture(portOf(c), { subject: "red brick",
      width: 128, seed: 7, seamless: "both" },
    { tries: 3, maxSeamScore: 0.5 });
    expect(c.n).toBe(3);
    expect(c.seeds).toEqual([7, 8, 9]);
    expect(t.tries).toBe(3);
  });
  it("stops when the budget is spent", async () => {
    const c = { n: 0, seeds: [] as (number | undefined)[] };
    await generateTexture(portOf(c), { subject: "red brick", width: 128 },
      { tries: 4, maxSeamScore: 0.1, budgetMicros: 50_000 });
    expect(c.n).toBe(2);
  });
  it("resizes a picture the model sized differently", async () => {
    const c = { n: 0, seeds: [] as (number | undefined)[] };
    const t = await generateTexture(portOf(c, 100), { subject: "tiles",
      width: 64 });
    expect(t.tile.w).toBe(64);
  });
  it("leaves an unseamless request alone", async () => {
    const c = { n: 0, seeds: [] as (number | undefined)[] };
    const t = await generateTexture(portOf(c), { subject: "tiles",
      width: 128, seamless: "none" });
    expect(Array.from(t.tile.data)).toEqual(Array.from(
      standIn(128).data));
  });
});

describe("media port", () => {
  const media = (est: number): MediaLike & { sheets: string[] } => ({
    sheets: [],
    estimate: async () => ({ ok: true, estimate: est }),
    generate: async () => ({ ok: true, result: "file:1", actualCost: 39_000 }),
  });
  const opt = (m: ReturnType<typeof media>) => ({ client: "c",
    piece: "p", component: "k", maxCallMicros: 100_000,
    writeSheet: async (p: string) => { m.sheets.push(p); return "sheet:1"; },
    readFile: async () => standInPng(32) });
  it("estimates first and returns the file and the real cost", async () => {
    const m = media(50_000);
    const a = await mediaTexturePort(m, opt(m))({ prompt: "x", width: 32,
      height: 32 });
    expect(a.costMicros).toBe(39_000);
    expect(m.sheets).toEqual(["x"]);
  });
  it("does not buy a call estimated over the ceiling", async () => {
    const m = media(500_000);
    await expect(mediaTexturePort(m, opt(m))({ prompt: "x", width: 32,
      height: 32 })).rejects.toThrow("over the ceiling");
  });
});

describe("resize", () => {
  it("keeps the colour of a flat picture", () => {
    const r = makeRaster(4, 4); r.data.fill(77);
    expect(resize(r, 9, 7).data[40]).toBe(77);
  });
});
