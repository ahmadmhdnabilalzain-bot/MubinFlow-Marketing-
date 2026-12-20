import fs from "node:fs";
import path from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { ff, rgbAt } from "../src/ff";
import { ALPHA_TOLERANCE, compareAlpha, hevcAlphaEncoder, packWebAlpha }
  from "../src/web-alpha";
import { makeRingFrames, makeRingMatte } from "./support/alpha-frames";
import { work } from "./support/env";

let ring = "", matte = { colour: "", matte: "" };
beforeAll(async () => {
  ring = path.join(work("web-alpha"), "ring");
  await makeRingFrames(ring);
  matte = await makeRingMatte(path.join(work("web-alpha-m"), "m"));
});
const probe = async (f: string, show: string) =>
  (await ff("ffprobe", ["-v", "error", "-count_frames", "-select_streams",
    "v:0", "-show_entries", show, "-of", "default=nw=1", f])).out;

describe("a VP9 alpha loop from matte output", () => {
  it("makes a webm that carries alpha and keeps every frame", async () => {
    const r = await packWebAlpha({ source: { dir: ring }, fps: 24,
      outDir: path.join(work("web-alpha-a"), "o"), name: "ring" });
    const info = await probe(r.webm,
      "stream=codec_name,nb_read_frames:stream_tags=alpha_mode");
    expect(info).toContain("codec_name=vp9");
    expect(info).toContain("TAG:alpha_mode=1");
    expect(info).toContain("nb_read_frames=24");
    expect([r.width, r.height]).toEqual([320, 180]);
    expect(r.checks.frames).toBe(12);
    expect(r.checks.edgeMeanDiff).toBeLessThan(ALPHA_TOLERANCE.edgeMean);
    expect(r.checks.coreLowShare).toBeLessThan(ALPHA_TOLERANCE.coreLow);
    expect(r.checks.outsideHighShare).toBeLessThan(ALPHA_TOLERANCE.outsideHigh);
    expect(r.checks.areaDiff).toBeLessThan(ALPHA_TOLERANCE.area);
  });

  it("takes colour frames and a grey matte as well", async () => {
    const r = await packWebAlpha({ source: { dir: matte.colour,
      matteDir: matte.matte }, fps: 24, name: "ring",
    outDir: path.join(work("web-alpha-b"), "o") });
    expect((await probe(r.webm, "stream_tags=alpha_mode")))
      .toContain("alpha_mode=1");
    expect(r.checks.core).toBeGreaterThan(50000);
    expect(r.checks.edge).toBeGreaterThan(10000);
  });

  it("scales down to the width asked and keeps the edges true",
    async () => {
      const r = await packWebAlpha({ source: { dir: ring }, fps: 24,
        maxWidth: 160, name: "small",
        outDir: path.join(work("web-alpha-c"), "o") });
      expect([r.width, r.height]).toEqual([160, 90]);
      expect(r.checks.areaDiff).toBeLessThan(ALPHA_TOLERANCE.area);
    });
});

describe("the other rungs", () => {
  it("writes HEVC alpha only where the encoder is listed", async () => {
    expect(hevcAlphaEncoder(" V....D libx265 H.265 / HEVC")).toBeNull();
    expect(hevcAlphaEncoder(" V....D hevc_videotoolbox VideoToolbox"))
      .toBe("hevc_videotoolbox");
    const r = await packWebAlpha({ source: { dir: ring }, fps: 24,
      encoders: " V....D libx265 H.265", name: "ring",
      outDir: path.join(work("web-alpha-d"), "o") });
    expect(r.mov).toBeNull();
    expect(r.movReason).toContain("hevc_videotoolbox");
    expect(r.manifest.mov).toBeNull();
    expect(fs.existsSync(path.join(path.dirname(r.webm), "ring.mov")))
      .toBe(false);
  });

  it("ends in an image sequence with alpha, capped in length",
    async () => {
      const r = await packWebAlpha({ source: { dir: ring }, fps: 24,
        maxSequence: 8, name: "ring",
        outDir: path.join(work("web-alpha-e"), "o") });
      expect(r.sequence).toMatchObject({ step: 3, count: 8 });
      const files = fs.readdirSync(r.sequence.dir).sort();
      expect(files).toEqual(Array.from({ length: 8 },
        (_, i) => `${String(i + 1).padStart(4, "0")}.webp`));
      expect(r.manifest.sequence).toEqual({ count: 8,
        pattern: "ring-seq/%04d.webp" });
      expect(r.manifest.poster).toBe("ring-seq/0001.webp");
      expect(JSON.parse(fs.readFileSync(r.manifestFile, "utf8")))
        .toEqual(r.manifest);
    });

  it("reads the sequence's alpha: corner empty, wall solid", async () => {
    const dir = path.join(work("web-alpha-f"), "o");
    const r = await packWebAlpha({ source: { dir: ring }, fps: 24,
      name: "ring", outDir: dir });
    const f = path.join(r.sequence.dir, "0001.webp");
    const raw = await rgbAt(f, 0, 320, 180,
      "format=rgba,alphaextract,format=rgb24");
    expect(raw[0]).toBe(0);                          // top-left corner
    expect(raw[(90 * 320 + 160 - 45) * 3]).toBe(255); // inside the wall
  });
});

describe("what is refused", () => {
  const out = () => path.join(work("web-alpha-r"), "o");
  it("frames with no alpha and no matte", async () => {
    await expect(packWebAlpha({ source: { dir: matte.colour }, fps: 24,
      name: "x", outDir: out() })).rejects.toThrow(/no alpha and no matte/);
  });
  it("frames with a gap in their numbers", async () => {
    const d = path.join(work("web-alpha-g"), "gap");
    fs.cpSync(ring, d, { recursive: true });
    fs.rmSync(path.join(d, "0010.png"));
    await expect(packWebAlpha({ source: { dir: d }, fps: 24, name: "x",
      outDir: out() })).rejects.toThrow(/gap/);
  });
  it("a folder with no frames and a bad frame rate", async () => {
    const d = work("web-alpha-h");
    await expect(packWebAlpha({ source: { dir: d }, fps: 24, name: "x",
      outDir: out() })).rejects.toThrow(/no frames/);
    await expect(packWebAlpha({ source: { dir: ring }, fps: 0, name: "x",
      outDir: out() })).rejects.toThrow(/fps/);
  });
});

describe("the edge check", () => {
  const W = 40, H = 30;
  const disc = (r: number) => {
    const a = new Uint8Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const d = Math.hypot(x - 20, y - 15);
      a[y * W + x] = Math.max(0, Math.min(255, Math.round(255 * (r + .5 - d))));
    }
    return a;
  };
  it("passes the same matte read back", () => {
    const c = compareAlpha([disc(9)], [disc(9)], W, H);
    expect(c.edgeMeanDiff).toBe(0);
    expect(c.areaDiff).toBe(0);
  });
  it("refuses a cut-out that shrank, grew or grew a halo", () => {
    expect(() => compareAlpha([disc(9)], [disc(7)], W, H))
      .toThrow(/do not match the matte/);
    expect(() => compareAlpha([disc(9)], [disc(11)], W, H))
      .toThrow(/do not match the matte/);
    const halo = disc(9).map((v) => Math.max(v, 60));
    expect(() => compareAlpha([disc(9)], [halo], W, H))
      .toThrow(/halo/);
  });
  it("refuses a matte with nothing cut out", () => {
    const solid = new Uint8Array(W * H).fill(255);
    expect(() => compareAlpha([solid], [solid], W, H))
      .toThrow(/nothing was cut out/);
    const empty = new Uint8Array(W * H);
    expect(() => compareAlpha([empty], [empty], W, H))
      .toThrow(/nothing was cut out/);
  });
});
