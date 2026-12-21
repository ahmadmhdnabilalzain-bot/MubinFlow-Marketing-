// A relative file name that starts with "-" must not be read by ffprobe
// as an option (follow-ups 3B, item 4): every check that hands a path
// to ffprobe resolves it to an absolute path first.
import { afterEach, describe, expect, it } from "vitest";
import { copyFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { frameRate, motionChecks } from "../src/motion-checks";
import { hasSound, mediaSeconds } from "../src/animatic";
import { firstFrame } from "../src/frames";
import { clip, ff, tmp } from "./media";

const dir = tmp();
const made: string[] = [];
const dashed = (src: string, name: string): string => {
  copyFileSync(src, name);
  made.push(name);
  return name;
};
afterEach(() => {
  for (const f of made.splice(0)) rmSync(f, { force: true });
});

describe("a file name that starts with a dash", () => {
  const video = clip(join(dir, "v.mp4"), "testsrc2", 1);
  it("frameRate reads its rate", () => {
    expect(frameRate(dashed(video, "-dash-rate.mp4"))).toBeCloseTo(30, 3);
  });
  it("the motion checks read it end to end", async () => {
    const r = await motionChecks(dashed(video, "-dash-motion.mp4"));
    expect(r.fps).toBeCloseTo(30, 3);
    expect(r.frames).toBe(30);
  });
  it("mediaSeconds reads its length", () => {
    expect(mediaSeconds(dashed(video, "-dash-len.mp4"))).toBeCloseTo(1, 1);
  });
  it("hasSound looks at its audio", () => {
    const wav = join(dir, "tone.wav");
    ff(["-f", "lavfi", "-i", "sine=f=440:d=0.5", wav]);
    expect(hasSound(dashed(wav, "-dash-tone.wav"))).toBe(true);
    expect(hasSound(dashed(video, "-dash-silent.mp4"))).toBe(false);
  });
  it("firstFrame accepts it", async () => {
    const f = await firstFrame(dashed(video, "-dash-frame.mp4"),
      join(dir, "first.png"));
    expect(f.timeS).toBe(0);
  });
});
