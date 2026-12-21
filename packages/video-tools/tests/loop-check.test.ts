import { describe, expect, it } from "vitest";
import { copyFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { loopCheck } from "../src";
import { box } from "./motion";
import { clip, tmp } from "./media";

const dir = tmp();
const make = (name: string, x: string) => box(join(dir, `${name}.mp4`), x);

// 90 frames at 30 fps; the overlay counter n is the frame index.
const SINE = "140+100*sin(2*PI*n/90)";
const RAMP = "20+3*n";
const BOUNCE = "20+2.5*min(n,90-n)";
const DUP = "140+100*sin(2*PI*n/89)";

describe("loop check", () => {
  it("passes a made seamless loop on both measures", async () => {
    const r = await loopCheck(make("sine", SINE));
    expect(r.seam.verdict).toBe("pass");
    expect(r.direction.verdict).toBe("pass");
    expect(r.frames).toBe(90);
  });
  it("fails a clip with a jump, naming the frame and the measure",
    async () => {
      const r = await loopCheck(make("ramp", RAMP));
      expect(r.seam.verdict).toBe("fail");
      const f = r.seam.findings[0];
      expect(f?.frame).toBe(89);
      expect(f?.endFrame).toBe(0);
      expect(f?.detail).toContain("jump at the seam");
      expect(f?.detail).toMatch(/\d+\.\d+%/);
      expect(r.seamStep).toBeGreaterThan(r.usualStep * 2);
    });
  it("fails a clip whose last frame repeats the first", async () => {
    const r = await loopCheck(make("dup", DUP));
    expect(r.seam.verdict).toBe("fail");
    expect(r.seam.findings[0]?.detail).toContain("stalled seam");
    expect(r.seam.findings[0]?.frame).toBe(89);
  });
  it("compares the motion direction at the seam", async () => {
    const same = await loopCheck(make("same", SINE));
    expect(same.incoming.dx * same.outgoing.dx).toBeGreaterThan(0);
    const r = await loopCheck(make("bounce", BOUNCE));
    expect(r.seam.verdict).toBe("pass");
    expect(r.incoming.dx).toBeLessThan(0);
    expect(r.outgoing.dx).toBeGreaterThan(0);
    expect(r.direction.verdict).toBe("fail");
    expect(r.direction.findings[0]?.detail).toContain("reverses");
  });
  it("holds a clip too short to judge", async () => {
    const p = clip(join(dir, "short.mp4"), "testsrc2", 0.2);
    const r = await loopCheck(p);
    expect(r.seam.verdict).toBe("held for machine check");
    expect(r.direction.verdict).toBe("held for machine check");
  });
  it("reads a relative file name that starts with a dash", async () => {
    const made = make("dashsrc", SINE);
    const name = "-loop-check-dash.mp4";
    copyFileSync(made, name);
    try {
      const r = await loopCheck(name);
      expect(r.frames).toBe(90);
      expect(r.file).toBe(name);
    } finally { rmSync(name, { force: true }); }
  });
});
