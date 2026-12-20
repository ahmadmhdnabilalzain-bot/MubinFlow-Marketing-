import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { firstFrame, frameAt, lastFrame } from "../src/frames";
import { VideoToolsError } from "../src/run";
import { ff, tmp } from "./media";

const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

/** Red channel of the top-left pixel: the frame counter. */
function counter(png: string): number {
  const raw = execFileSync("ffmpeg", ["-v", "error", "-i", png, "-vf",
    "crop=1:1:0:0", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"]);
  return raw[0]!;
}

/** Lossless clip whose red value is 10 x the frame number. */
function counted(path: string, frames: number, rate = 10,
  extra: string[] = []): string {
  ff(["-f", "lavfi", "-i", `color=c=black:s=64x64:r=${rate}:d=${
    frames / rate}`, "-vf", "format=gbrp,geq=r='10*N':g=0:b=0",
  ...extra, "-c:v", "ffv1", "-pix_fmt", "gbrp", path]);
  return path;
}

describe("frames", () => {
  it("the last frame is the clip's last", async () => {
    const d = tmp();
    const v = counted(join(d, "c.mkv"), 20);
    const f = await lastFrame(v, join(d, "last.png"));
    expect(readFileSync(f.path).subarray(0, 8)).toEqual(PNG);
    expect(counter(f.path)).toBe(190);
    expect(f.timeS).toBeCloseTo(2, 1);
  });

  it("the first frame is the clip's first", async () => {
    const d = tmp();
    const v = counted(join(d, "c.mkv"), 20);
    const f = await firstFrame(v, join(d, "sub", "first.png"));
    expect(counter(f.path)).toBe(0);
    expect(f.timeS).toBe(0);
  });

  it("a frame at a time is the frame showing then", async () => {
    const d = tmp();
    const v = counted(join(d, "c.mkv"), 20);
    const f = await frameAt(v, join(d, "at.png"), 0.5);
    expect(counter(f.path)).toBe(50);
  });

  it("a one-frame clip gives the same frame first and last", async () => {
    const d = tmp();
    const v = counted(join(d, "one.mkv"), 1);
    const a = await firstFrame(v, join(d, "a.png"));
    const b = await lastFrame(v, join(d, "b.png"));
    expect(counter(a.path)).toBe(0);
    expect(counter(b.path)).toBe(0);
  });

  it("a variable-rate clip still ends on its last frame", async () => {
    const d = tmp();
    const v = counted(join(d, "vfr.mkv"), 20, 10, ["-vf",
      "format=gbrp,geq=r='10*N':g=0:b=0,setpts='if(lt(N,5),N/10,"
      + "5+(N-5)*2)/TB'", "-fps_mode", "vfr"]);
    const f = await lastFrame(v, join(d, "v.png"));
    expect(counter(f.path)).toBe(190);
  });

  it("an old frame far from the end is still found", async () => {
    const d = tmp();
    const v = join(d, "gap.mkv");
    ff(["-f", "lavfi", "-i", "color=c=black:s=64x64:r=1:d=3", "-vf",
      "format=gbrp,geq=r='10*N':g=0:b=0,setpts='N*100/TB'", "-fps_mode",
      "vfr", "-c:v", "ffv1", "-pix_fmt", "gbrp", v]);
    const f = await lastFrame(v, join(d, "g.png"));
    expect(counter(f.path)).toBe(20);
  });
});

describe("refusals in words", () => {
  it("a missing file", async () => {
    const d = tmp();
    const err = await lastFrame(join(d, "nope.mp4"), join(d, "o.png"))
      .catch((e) => e);
    expect(err).toBeInstanceOf(VideoToolsError);
    expect(err.message).toMatch(/does not exist/);
    expect(err.message).toContain("nope.mp4");
  });

  it("a file that is not a clip", async () => {
    const d = tmp();
    const t = join(d, "note.mp4");
    writeFileSync(t, "not a video");
    await expect(firstFrame(t, join(d, "o.png")))
      .rejects.toThrow(/not a clip FFmpeg can read/);
  });

  it("a clip with sound only", async () => {
    const d = tmp();
    const a = join(d, "s.wav");
    ff(["-f", "lavfi", "-i", "sine=d=1", a]);
    await expect(lastFrame(a, join(d, "o.png")))
      .rejects.toThrow(/has no picture/);
  });

  it("a time at the clip's own end gives the last frame", async () => {
    const d = tmp();
    const v = counted(join(d, "c.mkv"), 20);
    const f = await frameAt(v, join(d, "end.png"), 2);
    expect(counter(f.path)).toBe(190);
    const g = await frameAt(v, join(d, "near.png"), 1.97);
    expect(counter(g.path)).toBe(190);
  });

  it("a time outside the clip", async () => {
    const d = tmp();
    const v = counted(join(d, "c.mkv"), 20);
    await expect(frameAt(v, join(d, "o.png"), 9))
      .rejects.toThrow(/after the end.*2\.000 s long/);
    await expect(frameAt(v, join(d, "o.png"), -1))
      .rejects.toThrow(/zero or more/);
  });
});
