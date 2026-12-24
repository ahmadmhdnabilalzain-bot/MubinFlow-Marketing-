// The proof of the local finishing steps, on made-up clips: a warm
// look changes the colour and keeps the edges; an identity look is
// not proved; grain falls under the denoiser; shake falls under the
// two-pass stabiliser. Each figure is measured from pixels before and
// after, by the same code.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import {
  denoiseClip, gradeClip, readLook, stabiliseClip, shakeOf, pathOf,
} from "../src";
import { rawFrames } from "../src/grade-frames";
import { noiseSigma } from "../src/grade-measure";
import {
  grainy, shaky, steady, still, writeCube,
} from "./clip-kit";

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "finish-clip-"));
afterAll(() => fs.rmSync(dir, { recursive: true, force: true }));
const p = (n: string) => path.join(dir, n);
still(p("still.png"));
shaky(p("still.png"), p("shaky.mp4"));
grainy(p("still.png"), p("grainy.mp4"));
steady(p("still.png"), p("steady.mp4"));
writeCube(p("warm.cube"), (r, g, b) => [r * 1.1 + 0.03, g * 0.95,
  b * 0.8]);
writeCube(p("identity.cube"), (r, g, b) => [r, g, b]);

describe("a look file", () => {
  it("reads a good look and says why it refuses a bad one", () => {
    const ok = readLook(p("warm.cube"));
    expect(ok.ok && ok.look.size).toBe(17);
    fs.writeFileSync(p("short.cube"), "LUT_3D_SIZE 2\n0 0 0\n");
    const short = readLook(p("short.cube"));
    expect(!short.ok && short.why).toContain("needs 8");
    fs.writeFileSync(p("oned.cube"), "LUT_1D_SIZE 4\n");
    const oned = readLook(p("oned.cube"));
    expect(!oned.ok && oned.why).toContain("3D");
    expect(readLook(p("none.cube")).ok).toBe(false);
  });
});

describe("the colour grade", () => {
  it("is proved by a measured change with the edges kept", async () => {
    const r = await gradeClip({ input: p("steady.mp4"),
      look: p("warm.cube"), out: p("graded.mp4") });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.proof.proved).toBe(true);
    expect(r.after.rgb[0] - r.before.rgb[0]).toBeGreaterThan(3);
    expect(r.after.rgb[2]).toBeLessThan(r.before.rgb[2] - 3);
    expect(r.proof.edgeKept).toBeGreaterThan(0.8);
  });

  it("is not proved when the look changes nothing", async () => {
    const r = await gradeClip({ input: p("steady.mp4"),
      look: p("identity.cube"), out: p("same.mp4") });
    expect(r.ok && r.proof.proved).toBe(false);
    expect(r.ok && r.proof.problems[0]).toContain("counts as a change");
  });

  it("mixes a look in at half strength, between the two", async () => {
    const full = await gradeClip({ input: p("steady.mp4"),
      look: p("warm.cube"), out: p("full.mp4") });
    const half = await gradeClip({ input: p("steady.mp4"),
      look: p("warm.cube"), out: p("half.mp4"), strength: 0.5 });
    if (!full.ok || !half.ok) throw new Error("grade failed");
    const d = (a: typeof full) => a.after.rgb[0] - a.before.rgb[0];
    expect(d(half)).toBeGreaterThan(d(full) * 0.3);
    expect(d(half)).toBeLessThan(d(full) * 0.7);
  });

  it("refuses a bad strength, a bad look and a missing clip", async () => {
    const o = { look: p("warm.cube"), out: p("x.mp4") };
    expect((await gradeClip({ input: p("steady.mp4"), ...o,
      strength: 0 })).ok).toBe(false);
    const bad = await gradeClip({ input: p("steady.mp4"),
      look: p("short.cube"), out: p("x.mp4") });
    expect(!bad.ok && bad.why).toContain("rows");
    const gone = await gradeClip({ input: p("gone.mp4"), ...o });
    expect(!gone.ok && gone.why).toContain("not a clip");
  });
});

describe("the temporal denoise", () => {
  it("cuts the grain and keeps the edges, measured", async () => {
    const r = await denoiseClip({ input: p("grainy.mp4"),
      out: p("clean.mp4") });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.before.noise).toBeGreaterThan(r.after.noise);
    // one figure with the edit bench: the grain falls by 30 per cent
    expect(r.proof.bounds.noiseRatio).toBe(0.7);
    expect(r.proof.noiseRatio).toBeLessThan(0.7);
    expect(r.proof.edgeKept).toBeGreaterThan(0.85);
    expect(r.proof.proved).toBe(true);
  });

  it("does not claim a proof on a clip with no grain to cut", async () => {
    const r = await denoiseClip({ input: p("steady.mp4"),
      out: p("same2.mp4") });
    expect(r.ok && r.proof.proved).toBe(false);
  });

  it("refuses a strength out of range", async () => {
    const r = await denoiseClip({ input: p("grainy.mp4"),
      out: p("x.mp4"), strength: [99, 1, 1, 1] });
    expect(!r.ok && r.why).toContain("0 to 30");
  });
});

describe("the two-pass stabilisation", () => {
  it("measures the shake and finds the clip steadier after", async () => {
    const r = await stabiliseClip({ input: p("shaky.mp4"),
      out: p("calm.mp4") });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.before).toBeGreaterThan(0.5);
    expect(r.after).toBeLessThan(r.before);
    expect(r.proof.shakeRatio).toBeLessThanOrEqual(0.5);
    expect(r.proof.proved).toBe(true);
  });

  it("proves nothing on a clip that was not shaking", async () => {
    const r = await stabiliseClip({ input: p("steady.mp4"),
      out: p("calm2.mp4") });
    expect(r.ok && r.proof.proved).toBe(false);
    expect(r.ok && r.proof.problems[0]).toContain("not shaking");
  });

  it("refuses a missing clip and a smoothing out of range", async () => {
    const a = await stabiliseClip({ input: p("gone.mp4"),
      out: p("x.mp4") });
    expect(!a.ok && a.why).toContain("not a clip");
    const b = await stabiliseClip({ input: p("shaky.mp4"),
      out: p("x.mp4"), smoothing: 0 });
    expect(!b.ok && b.why).toContain("smoothing");
  });
});

describe("the measures themselves", () => {
  it("read more grain and more shake where there is more", async () => {
    const g = await rawFrames(p("grainy.mp4"), "gray", 480, 6);
    const s = await rawFrames(p("steady.mp4"), "gray", 480, 6);
    expect(noiseSigma(g!.frames, g!.w, g!.h))
      .toBeGreaterThan(noiseSigma(s!.frames, s!.w, s!.h) * 2);
    const k = await rawFrames(p("shaky.mp4"), "gray", 160, 40);
    const t = await rawFrames(p("steady.mp4"), "gray", 160, 40);
    const shake = (x: NonNullable<typeof k>) =>
      shakeOf(pathOf(x.frames, x.w, x.h, 8), x.w);
    expect(shake(k!)).toBeGreaterThan(shake(t!) + 0.5);
  });
});
