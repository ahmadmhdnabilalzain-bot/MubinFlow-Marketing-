import { execFileSync } from "node:child_process";
import { chmodSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { pinFile, trackClip, VideoToolsError } from "../src";
import type { TrackSpec } from "../src";
import { tmp } from "./media";

const W = 320;
const H = 240;
const N = 40;
const SIDE = 56;

function haveCv(): boolean {
  try {
    execFileSync("python3", ["-c", "import cv2"], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

/** A textured square moving right, made frame by frame in Python. */
function made(dir: string, cover?: [number, number]): string {
  const out = join(dir, "sq.mp4");
  const code = `
import cv2, numpy as np, subprocess, sys
rng = np.random.default_rng(3)
tex = cv2.GaussianBlur(rng.integers(40, 230, (${SIDE}, ${SIDE}),
  dtype=np.uint8), (3, 3), 0)
p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f",
  "rawvideo", "-pix_fmt", "gray", "-s", "${W}x${H}", "-r", "30", "-i",
  "-", "-c:v", "libx264", "-crf", "10", "-pix_fmt", "yuv420p",
  sys.argv[1]], stdin=subprocess.PIPE)
for i in range(${N}):
    img = np.full((${H}, ${W}), 118, np.uint8)
    x = 40 + 4 * i
    if not (${cover?.[0] ?? -1} <= i < ${cover?.[1] ?? -1}):
        img[90:90 + ${SIDE}, x:x + ${SIDE}] = tex
    p.stdin.write(img.tobytes())
p.stdin.close()
p.wait()`;
  execFileSync("python3", ["-c", code, out]);
  return out;
}

const run = haveCv() ? describe : describe.skip;

run("track", () => {
  it("follows a moving square within 1 px", async () => {
    const r = await trackClip(made(tmp()), { mode: "point",
      at: [40 + SIDE / 2, 90 + SIDE / 2], radius: 40 });
    expect(r.verdict).toBe("pass");
    expect(r.track.frames).toHaveLength(N);
    for (const f of r.track.frames) {
      expect(Math.abs(f.x! - (40 + SIDE / 2 + 4 * f.frame))).toBeLessThan(1);
      expect(Math.abs(f.y! - (90 + SIDE / 2))).toBeLessThan(1);
    }
  });

  it("reports a lost track, never invents one", async () => {
    const r = await trackClip(made(tmp(), [20, 30]), { mode: "point",
      at: [40 + SIDE / 2, 90 + SIDE / 2], radius: 40 });
    expect(r.verdict).toBe("held for machine check");
    expect(r.lostAt).toBe(20);
    expect(r.reason).toMatch(/lost from frame 20/);
    for (const f of r.track.frames.slice(20)) {
      expect(f.found).toBe(false);
      expect(f.x).toBeUndefined();
    }
    const pin = pinFile(r.track);
    expect(pin.points[19]).not.toBeNull();
    expect(pin.points.slice(20).every((p) => p === null)).toBe(true);
  });

  it("refuses a region with nothing to follow, in words", async () => {
    await expect(trackClip(made(tmp()), { mode: "point", at: [290, 20],
      radius: 8 })).rejects.toThrow(/trackable corners/);
    await expect(trackClip(made(tmp()), { mode: "plane",
      quad: [[1, 2]] as never })).rejects.toBeInstanceOf(VideoToolsError);
  });
});


function fake(body: string): string {
  const f = join(tmp(), "python-ish");
  writeFileSync(f, `#!/bin/sh\n${body}\n`);
  chmodSync(f, 0o755);
  return f;
}

describe("the job's answer is checked, never trusted", () => {
  const spec: TrackSpec = { mode: "point", at: [10, 10] };

  it("says a refusal with no words as an error, not a crash", async () => {
    await expect(trackClip("x.mp4", spec, { python: fake("exit 2") }))
      .rejects.toBeInstanceOf(VideoToolsError);
  });

  it("says an answer that is not JSON as an error", async () => {
    await expect(trackClip("x.mp4", spec, { python: fake("echo oops") }))
      .rejects.toBeInstanceOf(VideoToolsError);
  });

  it("refuses numbers the job could not take, before it runs", async () => {
    const o = { python: fake("exit 0") };
    for (const bad of [{ start: 1.5 }, { start: -1 }, { frames: 0 }]) {
      await expect(trackClip("x.mp4", spec, { ...o, ...bad }))
        .rejects.toBeInstanceOf(VideoToolsError);
    }
    await expect(trackClip("x.mp4", { mode: "point", at: [NaN, 1] }, o))
      .rejects.toThrow(/finite/);
    await expect(trackClip("x.mp4", { mode: "point", at: [1, 1],
      radius: 0 }, o)).rejects.toThrow(/radius/);
  });
});
