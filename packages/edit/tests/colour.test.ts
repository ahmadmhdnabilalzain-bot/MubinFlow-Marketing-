// Colour, light and repair, measured: match, expose, steady, grain,
// a look as a table, and a local correction by a mask.
import fs from "node:fs";
import { describe, expect, it } from "vitest";
import * as bench from "../src/bench";
import { writeCube } from "../src/lut";
import { gradeSchema } from "../src/grade";
import { readTimeline } from "../src/timeline";
import { SET, plain, useSet, work } from "./support/env";

useSet();

function tl(ids: string[]) {
  const r = readTimeline(plain(ids));
  if (!r.ok) throw new Error(JSON.stringify(r.refusals));
  return r.timeline;
}

describe("matching one shot to another", () => {
  it("brings the cool shot to the warm one within 6 of 255", async () => {
    const e = { base: "/", work: work("match") };
    const r = await bench.match(tl(["warm", "cool"]), e, "c-warm", "c-cool");
    console.log("match distance", r.distanceBefore, r.distanceAfter);
    expect(r.distanceBefore.mean).toBeGreaterThan(25);
    expect(r.distanceAfter.mean).toBeLessThan(6);
    expect(r.change.after.measures.balance.cast).toBe("warm");
    expect(fs.existsSync(r.change.sheet)).toBe(true);
  });
});

describe("brightening a dark shot", () => {
  it("reaches the target without clipping", async () => {
    const e = { base: "/", work: work("expose") };
    const r = await bench.expose(tl(["dark"]), e, "c-dark");
    const { before, after } = r.change;
    console.log("expose", before.measures.luma, after.measures.luma,
      after.measures.clipped, r.grade);
    expect(before.measures.exposure).toBe("under");
    expect(Math.abs(after.measures.luma.p50 - 0.42)).toBeLessThan(0.06);
    expect(after.measures.clipped).toBeLessThanOrEqual(0.005);
    expect(after.measures.luma.p99).toBeLessThan(0.97);
  });
});

describe("repair", () => {
  it("steadies the shaky shot by at least 40 per cent", async () => {
    const e = { base: "/", work: work("steady") };
    const r = await bench.steady(tl(["shaky"]), e, "c-shaky");
    console.log("shake", r.before.shake, r.after.shake);
    expect(r.before.shake).toBeGreaterThan(0.006);
    expect(r.after.shake).toBeLessThan(r.before.shake * 0.6);
  });

  it("cleans grain: noise falls by at least 30 per cent", async () => {
    const e = { base: "/", work: work("grain") };
    const r = await bench.denoise(tl(["noisy"]), e, "c-noisy", 8);
    console.log("noise", r.before.measures.noise, r.after.measures.noise);
    expect(r.after.measures.noise).toBeLessThan(
      r.before.measures.noise * 0.7);
  });
});

describe("a look as a table, and a local correction", () => {
  it("applies a LUT to the whole and leaves skin as it was", async () => {
    const dir = work("look-lut");
    const cube = `${dir}/teal.cube`;
    writeCube(cube, gradeSchema.parse({ temperature: -0.6, saturation: 1,
      contrast: 1.15, lift: [0, 0.03, 0.06] }));
    const t = tl(["a1"]);
    const e = { base: "/", work: dir };
    const lookChange = await bench.setLook(t, e, "c-a1", { lut: cube,
      strength: 1, protectSkin: true });
    const a = lookChange.before.measures;
    const b = lookChange.after.measures;
    console.log("look", a.rgb.mean, b.rgb.mean, a.skin, b.skin);
    expect(Math.abs(b.rgb.mean[2] - a.rgb.mean[2])).toBeGreaterThan(0.02);
    expect(Math.abs(b.skin - a.skin)).toBeLessThan(0.02);
  });

  it("changes light only inside the mask", async () => {
    const e = { base: "/", work: work("mask") };
    const mask = { shape: "ellipse" as const, x: 0.82, y: 0.3, w: 0.3,
      h: 0.3, feather: 0.2, invert: false };
    const r = await bench.localGrade(tl(["a1"]), e, "c-a1", mask,
      { exposure: -1.5 });
    expect(r.after.measures.luma.mean).toBeLessThan(
      r.before.measures.luma.mean);
    expect(r.after.measures.luma.mean).toBeGreaterThan(
      r.before.measures.luma.mean - 0.08);
  });
});
