import { describe, expect, it } from "vitest";
import { createHub, createScrub } from "../src";
import { envOf, rec, run } from "./helpers";

const base = { kind: "scrub" as const, frames: 24, smoothMs: 40 };

describe("pointer-scrubbed frame sequence", () => {
  it("position mode: the place of the pointer picks the frame", () => {
    const t = rec(), got: number[] = [];
    const s = createScrub(t, { ...base, param: "p",
      onFrame: i => got.push(i) }, envOf());
    expect(got).toEqual([0]);
    s.move(1, 0.5, "mouse"); run(d => s.tick(d), 800);
    expect(s.index).toBe(23);
    expect(t.v["p"]).toBe(1);
    s.move(0.5, 0.5, "mouse"); run(d => s.tick(d), 800);
    expect(s.index).toBe(12);          // round(0.5 * 23)
    expect(got[got.length - 1]).toBe(12);
  });

  it("calls onFrame once per change, never twice for one frame", () => {
    const got: number[] = [], t = rec();
    const s = createScrub(t, { ...base, onFrame: i => got.push(i) },
      envOf());
    s.move(0.2, 0, "mouse"); run(d => s.tick(d), 800);
    s.move(0.2, 0.9, "mouse"); run(d => s.tick(d), 800);
    expect(new Set(got).size).toBe(got.length);
  });

  it("axis y scrubs by height", () => {
    const t = rec();
    const s = createScrub(t, { ...base, axis: "y" }, envOf());
    s.move(0, 1, "mouse"); run(d => s.tick(d), 800);
    expect(s.index).toBe(23);
  });

  it("trail mode: travel advances the frames and wraps round", () => {
    const t = rec();
    const s = createScrub(t, { ...base, mode: "trail" }, envOf());
    s.move(0, 0.5, "mouse");           // first point: nothing yet
    s.tick(16);
    expect(s.index).toBe(0);
    s.move(0.5, 0.5, "mouse");         // half a sweep: 12 frames
    run(d => s.tick(d), 800);
    expect(s.index).toBe(12);
    s.move(1, 0.5, "mouse");           // another half: back to 0 (wrap)
    run(d => s.tick(d), 800);
    expect(s.index).toBe(0);
  });

  it("touch needs drag to scrub; reduced motion holds the poster", () => {
    const t = rec();
    const s = createScrub(t, base, envOf({ touch: true }));
    s.move(1, 0, "touch"); run(d => s.tick(d), 800);
    expect(s.index).toBe(0);
    const d = createScrub(rec(), { ...base, touch: "drag" },
      envOf({ touch: true }));
    d.move(1, 0, "touch"); run(x => d.tick(x), 800);
    expect(d.index).toBe(23);
    const r = createScrub(rec(), { ...base, poster: 7 },
      envOf({ reducedMotion: true }));
    r.move(1, 0, "mouse"); run(x => r.tick(x), 800);
    expect(r.index).toBe(7);
  });

  it("the hub refuses a sequence with fewer than 2 frames", () => {
    expect(() => createHub(rec()).add({ ...base, frames: 1 }))
      .toThrow(/2 or more whole frames/);
  });
});
