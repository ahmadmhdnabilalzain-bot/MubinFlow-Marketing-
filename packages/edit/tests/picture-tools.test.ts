// The four picture tools, on footage FFmpeg makes with lavfi.
import { execFileSync } from "node:child_process";
import path from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { deinterlace, detectInterlace } from "../src/deinterlace";
import { rgbAt } from "../src/ff";
import { redact } from "../src/redact";
import { sphereView } from "../src/sphere";
import { coverZoom, straighten } from "../src/straighten";
import { work } from "./support/env";
import { END_709 } from "../../../tools/lib/rec709.mjs";

let dir = "";
const f = (n: string) => path.join(dir, n);
const make = (out: string, src: string, ...more: string[]) =>
  execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", src,
    ...more, f(out)]);
const x264 = ["-c:v", "libx264", "-crf", "10", "-pix_fmt", "yuv420p"];

beforeAll(() => {
  dir = work("picture-tools");
  make("flat.mp4", "testsrc2=s=320x240:r=30:d=2", ...x264);
  make("plain.mkv", "testsrc=s=320x240:r=30:d=2", "-c:v", "ffv1");
  make("tff.mkv", "testsrc2=s=320x240:r=60:d=2", "-vf",
    "interlace=scan=tff", "-c:v", "ffv1");
  make("bff.mkv", "testsrc2=s=320x240:r=60:d=2", "-vf",
    "interlace=scan=bff", "-c:v", "ffv1");
  make("sphere.mp4", "testsrc2=s=1280x640:r=30:d=1", ...x264);
});

describe("redact", () => {
  const box = { x: 40, y: 30, w: 120, h: 90 };
  for (const mode of ["blur", "pixelate", "delogo"] as const) {
    it(`${mode}: the box changes and the rest does not`, async () => {
      const r = await redact(f("flat.mp4"), f(`r-${mode}.mp4`),
        { box, mode, strength: 12 });
      expect(r.checks.insideChanged).toBe(true);
      expect(r.checks.outsideUnchanged).toBe(true);
      expect(r.checks.insideDiff).toBeGreaterThan(r.checks.outsideDiff * 3);
      expect([r.width, r.height, r.fps]).toEqual([320, 240, 30]);
      expect(r.seconds).toBeCloseTo(2, 1);
    });
  }

  it("redacts only inside the asked seconds", async () => {
    const r = await redact(f("flat.mp4"), f("r-timed.mp4"),
      { box: { ...box, from: 1, to: 1.5 } });
    expect(r.checks.measuredAt).toBeCloseTo(1.25, 2);
    expect(r.checks.insideChanged).toBe(true);
    // the source read as the output is marked (Rec.709)
    const before = await rgbAt(f("flat.mp4"), 0.3, 320, 240, END_709);
    const after = await rgbAt(f("r-timed.mp4"), 0.3, 320, 240);
    let d = 0;
    for (let i = 0; i < before.length; i++) {
      d += Math.abs((before[i] ?? 0) - (after[i] ?? 0));
    }
    expect(d / before.length).toBeLessThan(1);
  });

  it("refuses an empty box, one off the frame and a bad window", async () => {
    const run = (b: object, mode?: "delogo") =>
      redact(f("flat.mp4"), f("no.mp4"),
        { box: b as typeof box, ...(mode ? { mode } : {}) });
    await expect(run({ ...box, w: 0 })).rejects.toThrow(/empty/);
    await expect(run({ ...box, x: 300 }))
      .rejects.toThrow(/outside the 320x240/);
    await expect(run({ ...box, x: -1 })).rejects.toThrow(/outside/);
    await expect(run({ ...box, w: 10.5 })).rejects.toThrow(/whole pixels/);
    await expect(run({ ...box, x: 0 }, "delogo")).rejects.toThrow(/delogo/);
    await expect(run({ ...box, from: 1, to: 1 })).rejects.toThrow(/end second/);
    await expect(run({ ...box, from: 9 })).rejects.toThrow(/past the end/);
  });
});

describe("straighten", () => {
  it("crop hides the corners and keeps size and rate", async () => {
    const r = await straighten(f("flat.mp4"), f("s-crop.mp4"),
      { degrees: 7, fit: "crop" });
    expect([r.width, r.height, r.fps]).toEqual([320, 240, 30]);
    expect(r.checks.zoom).toBeCloseTo(coverZoom(7, 320, 240), 5);
    expect(r.checks.zoom).toBeGreaterThan(1);
    expect(r.checks).toMatchObject({ sizeKept: true, fpsKept: true,
      cornersAsExpected: true });
  });

  it("pad keeps the whole picture on the colour", async () => {
    const r = await straighten(f("flat.mp4"), f("s-pad.mp4"),
      { degrees: -12, fit: "pad", colour: "#00ff00" });
    expect(r.checks).toMatchObject({ zoom: 1, sizeKept: true,
      fpsKept: true, cornersAsExpected: true });
    const px = await rgbAt(f("s-pad.mp4"), 1, 320, 240);
    // the top-left corner is bare fill: green
    expect(px[0]).toBeLessThan(40);
    expect(px[1]).toBeGreaterThan(200);
    expect(px[2]).toBeLessThan(40);
  });

  it("refuses angles beyond 45 and a bad colour", async () => {
    await expect(straighten(f("flat.mp4"), f("no.mp4"),
      { degrees: 46, fit: "crop" })).rejects.toThrow(/-45 to 45/);
    await expect(straighten(f("flat.mp4"), f("no.mp4"),
      { degrees: Number.NaN, fit: "crop" })).rejects.toThrow(/-45 to 45/);
    await expect(straighten(f("flat.mp4"), f("no.mp4"),
      { degrees: 3, fit: "pad", colour: "red;rm" })).rejects.toThrow(/RRGGBB/);
  });
});

describe("sphere view", () => {
  const aim = { yaw: 0, pitch: 0, roll: 0, hFov: 90, vFov: 60,
    width: 320, height: 200 };

  it("makes a flat view of the size asked and the source rate", async () => {
    const r = await sphereView(f("sphere.mp4"), f("v0.mp4"), aim);
    expect([r.width, r.height, r.fps]).toEqual([320, 200, 30]);
    expect(r.checks).toMatchObject({ sourceRatio: 2, sizeAsAsked: true,
      fpsKept: true, hasPicture: true });
  });

  it("turning the yaw shows other picture", async () => {
    await sphereView(f("sphere.mp4"), f("v90.mp4"), { ...aim, yaw: 90 });
    const a = await rgbAt(f("v0.mp4"), 0.5, 320, 200);
    const b = await rgbAt(f("v90.mp4"), 0.5, 320, 200);
    let d = 0;
    for (let i = 0; i < a.length; i++) d += Math.abs((a[i] ?? 0) - (b[i] ?? 0));
    expect(d / a.length).toBeGreaterThan(10);
  });

  it("refuses fields out of range and a source that is not 2:1", async () => {
    const run = (o: object, src = "sphere.mp4") =>
      sphereView(f(src), f("no.mp4"), { ...aim, ...o });
    await expect(run({ yaw: 181 })).rejects.toThrow(/yaw 181/);
    await expect(run({ pitch: -91 })).rejects.toThrow(/pitch/);
    await expect(run({ roll: 200 })).rejects.toThrow(/roll/);
    await expect(run({ hFov: 180 })).rejects.toThrow(/hFov/);
    await expect(run({ vFov: 0 })).rejects.toThrow(/vFov/);
    await expect(run({ width: 321 })).rejects.toThrow(/width/);
    await expect(run({}, "flat.mp4")).rejects.toThrow(/2:1/);
  });
});

describe("deinterlace", () => {
  it("measures field order and progressive footage", async () => {
    const a = await detectInterlace(f("tff.mkv"));
    expect(a).toMatchObject({ interlaced: true, order: "tff" });
    const b = await detectInterlace(f("bff.mkv"));
    expect(b).toMatchObject({ interlaced: true, order: "bff" });
    expect((await detectInterlace(f("plain.mkv"))).interlaced).toBe(false);
  });

  it("frame mode keeps the rate and removes combing", async () => {
    const r = await deinterlace(f("tff.mkv"), f("d-frame.mp4"),
      { mode: "frame" });
    expect(r.detected.order).toBe("tff");
    expect(r.fps).toBeCloseTo(30, 1);
    expect(r.checks).toMatchObject({ fpsAsExpected: true, sizeKept: true,
      combReduced: true });
  });

  it("field mode doubles the rate, for bottom-first too", async () => {
    const r = await deinterlace(f("bff.mkv"), f("d-field.mp4"),
      { mode: "field" });
    expect(r.detected.order).toBe("bff");
    expect(r.fps).toBeCloseTo(60, 1);
    expect(r.checks.fpsAsExpected).toBe(true);
    expect(r.checks.combReduced).toBe(true);
  });

  it("refuses progressive footage unless forced", async () => {
    await expect(deinterlace(f("plain.mkv"), f("no.mp4"), { mode: "frame" }))
      .rejects.toThrow(/measured as progressive/);
    const r = await deinterlace(f("plain.mkv"), f("d-force.mp4"),
      { mode: "frame", force: true });
    expect(r.fps).toBeCloseTo(30, 1);
  });
});
