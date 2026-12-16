import { describe, expect, it } from "vitest";
import { join } from "node:path";
import { motionChecks } from "../src";
import { box, DEAD, EASED, POP, STEPPED } from "./motion";
import { clip, tmp } from "./media";

const dir = tmp();
const make = (name: string, x: string) => box(join(dir, `${name}.mp4`), x);

describe("motion checks", () => {
  it("passes a clean eased move on all three", async () => {
    const r = await motionChecks(make("eased", EASED));
    expect(r.pops.verdict).toBe("pass");
    expect(r.deadStops.verdict).toBe("pass");
    expect(r.stepping.verdict).toBe("pass");
  });
  it("finds a pop at its frame", async () => {
    const r = await motionChecks(make("pop", POP));
    expect(r.pops.verdict).toBe("fail");
    expect(r.pops.findings.map((f) => f.frame)).toEqual([45]);
    expect(r.pops.findings[0]?.seconds).toBeCloseTo(1.5, 2);
    expect(r.stepping.verdict).toBe("pass");
  });
  it("finds a dead stop where the move ends", async () => {
    const r = await motionChecks(make("dead", DEAD));
    expect(r.deadStops.verdict).toBe("fail");
    const f = r.deadStops.findings[0];
    expect(f?.frame).toBeGreaterThanOrEqual(35);
    expect(f?.frame).toBeLessThanOrEqual(37);
    expect(r.pops.verdict).toBe("pass");
  });
  it("finds stepping with the effective rate", async () => {
    const r = await motionChecks(make("steps", STEPPED));
    expect(r.stepping.verdict).toBe("fail");
    expect(r.stepping.findings[0]?.detail).toMatch(/effective 7\.\d fps/);
    expect(r.deadStops.verdict).toBe("pass");
  });
  it("holds a still picture and a short clip", async () => {
    const still = clip(join(dir, "still.mp4"), "color=c=red", 2);
    const r = await motionChecks(still);
    expect(r.deadStops.verdict).toBe("held for machine check");
    expect(r.stepping.reason).toBe("no motion to judge");
  });
  it("refuses a missing file", async () => {
    await expect(motionChecks(join(dir, "none.mp4"))).rejects
      .toThrow(/no such file/);
  });
});
