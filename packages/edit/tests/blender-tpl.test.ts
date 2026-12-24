// The 3D templates are plain job data until Blender runs: tested
// without Blender.
import { describe, expect, it } from "vitest";
import { checkSize } from "../src/blender-tpl-common";
import { stepDegrees, turntableJob } from "../src/blender-tpl-turntable";
import { gapInRadii, gemsJob, renderGems } from "../src/blender-tpl-gems";
import { makeTitle, towerJob } from "../src/blender-tpl-tower";

const base = { width: 1080, height: 1920, fps: 25, out: "/o", report: "/r" };
const msg = (r: { ok: boolean; refusals?: { message: string }[] }) =>
  (r.refusals ?? []).map((x) => x.message).join(" | ");

describe("delivery size", () => {
  it("refuses 4K unless asked, odd sides and odd fps", () => {
    expect(checkSize(base)).toEqual([]);
    expect(checkSize({ ...base, width: 3840, height: 2160 })).toHaveLength(1);
    expect(checkSize({ ...base, width: 3840, height: 2160,
      allow4k: true })).toEqual([]);
    expect(checkSize({ ...base, width: 1081 })).toHaveLength(1);
    expect(checkSize({ ...base, fps: 7 })).toHaveLength(1);
  });
});

describe("the turntable", () => {
  it("makes a whole turn over a whole number of frames", () => {
    const r = turntableJob({ ...base, seconds: 8, model: "/p.glb" });
    if (!r.ok) throw new Error(msg(r));
    expect(r.job.frames).toBe(200);
    expect(r.job.degreesPerFrame * r.job.frames).toBeCloseTo(360);
    expect(stepDegrees(200)).toBeCloseTo(1.8);
  });
  it("needs exactly one source, and a height for a picture", () => {
    expect(turntableJob({ ...base, seconds: 8 }).ok).toBe(false);
    expect(turntableJob({ ...base, seconds: 8, model: "a",
      picture: "b" }).ok).toBe(false);
    const p = turntableJob({ ...base, seconds: 8, picture: "b" });
    expect(msg(p as never)).toMatch(/height/);
    const lathed = turntableJob({ ...base, seconds: 8, picture: "b",
      heightM: 0.2 });
    expect(msg(lathed as never)).toMatch(/never drawn in code/);
  });
  it("refuses a fast spin", () => {
    expect(turntableJob({ ...base, seconds: 3, model: "a" }).ok).toBe(false);
  });
});

describe("the gem shot", () => {
  const g = { ...base, seconds: 6 };
  it("is refused: the band and stones are drawn from shapes", () => {
    const r = gemsJob({ ...g, stones: 7 });
    expect(r.ok).toBe(false);
    expect(msg(r as never)).toMatch(/never drawn in code/);
  });
  it("refuses a count that cannot sit on the arc", () => {
    expect(gapInRadii(7, 150, 0.0011)).toBeGreaterThan(2.15);
    const r = gemsJob({ ...g, stones: 20, arcDeg: 60 });
    expect(r.ok).toBe(false);
    expect(msg(r as never)).toMatch(/do not fit/);
  });
  it("refuses a fractional or zero count", () => {
    expect(gemsJob({ ...g, stones: 0 }).ok).toBe(false);
    expect(gemsJob({ ...g, stones: 6.5 }).ok).toBe(false);
  });
  it("is refused before Blender is ever asked for", async () => {
    const r = await renderGems({ ...g, stones: 5 }, "/tmp/x-none",
      "/nonexistent/python");
    expect(msg(r as never)).toMatch(/never drawn in code/);
  });
});

describe("the tower reveal", () => {
  it("needs an Arabic title picture and a sane sun", () => {
    expect(towerJob({ ...base, seconds: 12 }).ok).toBe(false);
    const ok = towerJob({ ...base, seconds: 12, titlePng: "/t.png",
      model: "/dev.glb" });
    expect(ok.ok).toBe(true);
    const drawn = towerJob({ ...base, seconds: 12, titlePng: "/t.png" });
    expect(msg(drawn as never)).toMatch(/never drawn in code/);
    expect(towerJob({ ...base, seconds: 12, titlePng: "t",
      sunElevationDeg: 120 }).ok).toBe(false);
  });
  it("refuses a title with no Arabic letters", () => {
    const r = makeTitle("Marina Tower", "/f.ttf", "/o.png", "python3");
    // The font does not exist either: the reason must be the letters.
    expect(r).toMatchObject({ ok: false, refusals: [{ where: "title",
      message: "the title has no Arabic letter" }] });
  });
});

it("shows a supplied jewel in macro and never a built one", () => {
  const size = { width: 1080, height: 1920, fps: 25, out: "o",
    report: "r", seconds: 8, stones: 5 };
  const own = gemsJob({ ...size, model: "ring.glb" });
  expect(own.ok && (own.job as { model: string }).model).toBe("ring.glb");
  expect(gemsJob(size).ok).toBe(false);
});
