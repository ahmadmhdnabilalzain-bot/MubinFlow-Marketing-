// The mix is set to the target at export: a film far too quiet and a
// film far too loud both land on the target, the true peak under the
// limit, and the measured values are given back.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { normaliseLoudness } from "../src/loudnorm";
import { loudnessOf } from "../src/probe";

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "loudnorm-"));
const film = (name: string, vol: string, audio = true) => {
  const f = path.join(dir, name);
  execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i",
    "testsrc=size=320x240:rate=30:duration=4", ...(audio ? ["-f", "lavfi",
      "-i", "anoisesrc=d=4:c=pink:a=0.3:s=5", "-af", `volume=${vol}`, "-c:a",
      "aac", "-shortest"] : []), "-c:v", "libx264", "-pix_fmt", "yuv420p",
  f]);
  return f;
};
const T = { targetLufs: -14, maxTruePeakDb: -1 };
const A = { codec: "AAC", kbps: 128 };

describe("loudness set at export", () => {
  for (const [name, vol] of [["quiet", "0.01"], ["loud", "6"]] as const) {
    it(`brings a ${name} film to the target`, async () => {
      const f = film(`${name}.mp4`, vol);
      const was = await loudnessOf(f);
      const n = await normaliseLoudness(f, T, A);
      expect(n).not.toBeNull();
      expect(n!.beforeLufs).toBeCloseTo(was!.integrated, 0);
      const now = await loudnessOf(f);
      expect(Math.abs(now!.integrated - T.targetLufs)).toBeLessThan(1);
      expect(now!.truePeak).toBeLessThanOrEqual(T.maxTruePeakDb);
      expect(n!.passes.length).toBeGreaterThanOrEqual(1);
      expect(n!.passes.length).toBeLessThanOrEqual(8);
      expect(n!.afterTruePeakDb).toBeLessThanOrEqual(T.maxTruePeakDb);
      expect(n!.afterLufs).toBeCloseTo(now!.integrated, 1);
    }, 60000);
  }
  it("leaves a film with no sound alone", async () => {
    expect(await normaliseLoudness(film("mute.mp4", "1", false), T, A))
      .toBeNull();
  });
});
