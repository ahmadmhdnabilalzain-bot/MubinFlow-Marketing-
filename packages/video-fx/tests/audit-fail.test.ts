import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { decodeFrames, runVideoFx, VIDEO_FX_PRESETS } from "../src";

const dir = mkdtempSync(join(tmpdir(), "audit-fx-"));
const clip = join(dir, "in.mp4");
execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i",
  "testsrc=s=640x360:d=1:r=12", "-pix_fmt", "yuv420p", clip]);
const preset = Object.keys(VIDEO_FX_PRESETS)[0]!;

describe("a clip that cannot be worked on", () => {
  it("is refused when ffmpeg is not there", async () => {
    const run = async () => {
      for await (const f of decodeFrames(clip, { width: 64, height: 36,
        ffmpeg: join(dir, "no-such-ffmpeg") })) void f;
    };
    await expect(run()).rejects.toThrow(/ffmpeg|frames/);
  });

  it("ends, and says so, when the film cannot be written", async () => {
    const output = join(dir, "no-such-folder", "out.mp4");
    await expect(runVideoFx({ input: clip, output, preset }))
      .rejects.toThrow(/encode/);
    expect(existsSync(output)).toBe(false);
  }, 30_000);
});
