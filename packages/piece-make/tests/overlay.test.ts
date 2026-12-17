// The screen of text over a take must not tint the take (a screen in
// YUV lifted both chroma planes and cast the film magenta).
import { execFileSync } from "node:child_process";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { ffmpeg } from "../src/ff";
import { screen } from "../src/overlay";
import { work } from "./kit";

function rgbAt(f: string): number[] {
  const o = execFileSync("ffmpeg", ["-loglevel", "error", "-i", f, "-vf",
    "crop=60:60:0:0,scale=1:1", "-frames:v", "1", "-f", "rawvideo",
    "-pix_fmt", "rgb24", "-"]);
  return [o[0]!, o[1]!, o[2]!];
}

describe("screen of text over a take", () => {
  it("keeps the take's colour outside the band", async () => {
    const dir = work("overlay");
    const base = path.join(dir, "base.mp4"), over = path.join(dir, "o.mp4");
    const out = path.join(dir, "out.mp4");
    const mk = (f: string, colour: string) => ffmpeg(["-f", "lavfi", "-i",
      `color=c=${colour}:s=360x640:r=10:d=1`, "-pix_fmt", "yuv420p", f]);
    await mk(base, "0xC8783C"); await mk(over, "black");
    await screen(base, over, out, 1, { width: 360, height: 640, fps: 10 },
      { y: 0.4, h: 0.2, alpha: 0.5 });
    const a = rgbAt(base), b = rgbAt(out);
    for (let i = 0; i < 3; i++) {
      expect(Math.abs(a[i]! - b[i]!), `${a} vs ${b}`).toBeLessThan(14);
    }
  });
});
