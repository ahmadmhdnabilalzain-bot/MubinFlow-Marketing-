// The film sound proof: a mix with many sharp peaks still leaves the
// normaliser at its loudness, under the true-peak limit.
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { expect, it } from "vitest";
import { ffmpeg } from "../src/ff";
import { normaliseLoudness } from "../src/loudnorm";

it("holds the peak and the loudness of a very peaky mix", async () => {
  const file = path.join(mkdtempSync(path.join(tmpdir(), "peaky-")),
    "a.mp4");
  // a quiet tone with a sharp hit every 25 ms: more hits than the dips
  // the passes may hold
  await ffmpeg(["-f", "lavfi", "-i", "color=c=black:s=64x64:d=18:r=24",
    "-f", "lavfi", "-i", "aevalsrc='0.03*sin(2*PI*220*t)+0.55*"
    + "random(0)*lt(mod(t,0.025),0.0006)':s=48000:d=18", "-shortest",
    "-c:v", "libx264", "-c:a", "aac", "-b:a", "192k", file]);
  const got = await normaliseLoudness(file,
    { targetLufs: -14, maxTruePeakDb: -1 }, { codec: "AAC", kbps: 192 });
  expect(got!.afterTruePeakDb).toBeLessThanOrEqual(-1);
  expect(Math.abs(got!.afterLufs + 14)).toBeLessThanOrEqual(2);
}, 120_000);
