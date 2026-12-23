import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  decodeFrames, fitEven, probeClip, runVideoFx, VIDEO_FX_PRESETS,
} from "../src";

let dir = "", clip = "";
beforeAll(() => {
  dir = mkdtempSync(join(tmpdir(), "video-fx-"));
  clip = join(dir, "src.mp4");
  execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i",
    "testsrc2=size=160x90:rate=12:duration=1", "-pix_fmt", "yuv420p", clip]);
});
afterAll(() => rmSync(dir, { recursive: true, force: true }));

describe("decode", () => {
  it("fits even sizes inside a width", () => {
    expect(fitEven(1920, 1080, 480)).toEqual({ width: 480, height: 270 });
    expect(fitEven(101, 51, 480)).toEqual({ width: 102, height: 52 });
  });
  it("yields every frame of the clip", async () => {
    let n = 0;
    for await (const f of decodeFrames(clip, { width: 80, height: 46 })) {
      expect(f.width).toBe(80);
      n++;
    }
    expect(n).toBe(12);
  });
});

describe("runVideoFx", () => {
  for (const id of Object.keys(VIDEO_FX_PRESETS)) {
    it(`${id}: same frame count and length, H.264`, async () => {
      const out = join(dir, `${id}.mp4`);
      const r = await runVideoFx({ input: clip, output: out, preset: id,
        maxWidth: 96 });
      expect(r.frames).toBe(12);
      expect(statSync(out).size).toBeGreaterThan(500);
      const info = await probeClip(out);
      expect(info.frames).toBe(12);
      expect(info.durationS).toBeCloseTo(1, 1);
      expect(info.width % 2).toBe(0);
      const codec = execFileSync("ffprobe", ["-v", "error", "-select_streams",
        "v:0", "-show_entries", "stream=codec_name,pix_fmt", "-of",
        "csv=p=0", out]).toString().trim();
      expect(codec).toBe("h264,yuv420p");
    }, 60_000);
  }
  it("refuses an unknown preset", async () => {
    await expect(runVideoFx({ input: clip, output: join(dir, "x.mp4"),
      preset: "nope" })).rejects.toThrow(/no preset/);
  });
});

describe("runVideoFx, the two later presets", () => {
  /** Mean absolute difference between two clips' frames, 0 to 1. */
  const diff = async (a: string, b: string) => {
    let sum = 0, n = 0;
    const it2 = decodeFrames(b, { width: 80, height: 46 })[Symbol
      .asyncIterator]();
    for await (const f of decodeFrames(a, { width: 80, height: 46 })) {
      const g = (await it2.next()).value;
      for (let i = 0; i < f.data.length; i += 4) {
        sum += Math.abs((f.data[i] ?? 0) - (g?.data[i] ?? 0)); n++;
      }
    }
    return sum / n;
  };
  for (const id of ["motion-blur", "crt"]) {
    it(`${id}: the clip differs from its source`, async () => {
      const out = join(dir, `${id}-diff.mp4`);
      await runVideoFx({ input: clip, output: out, preset: id,
        maxWidth: 80 });
      expect(await diff(clip, out)).toBeGreaterThan(0.002);
    }, 60_000);
  }
});
