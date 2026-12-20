import { describe, expect, it } from "vitest";
import { checkFeedback, checkSegments, FEEDBACK, FeedbackSim, hueTurn,
  LIGHT_TRAIL, MAX_SEGMENTS, type FeedbackParams, type Segment }
  from "../src/index";

const W = 48, H = 32;
const grey = (v: number) => new Float32Array(W * H * 3).fill(v);
const px = (s: FeedbackSim, x: number, y: number) =>
  [0, 1, 2].map((c) => s.s[(y * W + x) * 3 + c]!);
const total = (s: FeedbackSim) => s.s.reduce((a, b) => a + b, 0);
/** A pointer sweeping across the middle, one segment a frame. */
const sweep = (f: number, n = 60): Segment[] => [{
  x0: 0.1 + 0.8 * f / n, y0: 0.5, x1: 0.1 + 0.8 * (f + 1) / n, y1: 0.5 }];

describe("the settings", () => {
  it("accept the presets and name the first fault", () => {
    expect(checkFeedback(FEEDBACK)).toBeNull();
    expect(checkFeedback(LIGHT_TRAIL)).toBeNull();
    expect(checkFeedback({ ...FEEDBACK, decay: 1 })).toMatch(/decay 1/);
    expect(checkFeedback({ ...FEEDBACK, zoom: NaN })).toMatch(/zoom/);
    expect(checkFeedback({ ...FEEDBACK, colour: "red" })).toMatch(/hex/);
  });
  it("cap the pointer segments of one frame", () => {
    const seg = { x0: 0, y0: 0, x1: 1, y1: 1 };
    expect(checkSegments(Array(MAX_SEGMENTS).fill(seg))).toBeNull();
    expect(checkSegments(Array(MAX_SEGMENTS + 1).fill(seg)))
      .toMatch(/at most/);
    expect(checkSegments([{ ...seg, x1: NaN }])).toMatch(/not a number/);
  });
});

describe("feedback with a pointer brush", () => {
  const p: FeedbackParams = { ...FEEDBACK, inject: 0, zoom: 1, rotate: 0,
    colour: "#ff0000", radius: 0.06 };
  it("draws where the pointer goes and nowhere else", () => {
    const s = new FeedbackSim(W, H);
    s.step(null, [{ x0: 0.25, y0: 0.5, x1: 0.75, y1: 0.5 }], p);
    expect(px(s, W / 2, H / 2)[0]).toBeGreaterThan(0.9);
    expect(px(s, W / 2, H / 2)[1]).toBe(0);
    expect(px(s, W / 2, 1)[0]).toBeLessThan(1e-6);
    expect(px(s, 1, H / 2)[0]).toBeLessThan(1e-6);
  });
  it("writes the pointer's height the right way up (v is up)", () => {
    const s = new FeedbackSim(W, H);
    s.step(null, [{ x0: 0.5, y0: 0.9, x1: 0.5, y1: 0.9 }], p);
    expect(px(s, W / 2, 2)[0]).toBeGreaterThan(0.5);
    expect(px(s, W / 2, H - 3)[0]).toBeLessThan(1e-6);
  });
  it("fades the old frame by the decay and keeps its colour", () => {
    const s = new FeedbackSim(W, H);
    s.step(null, [{ x0: 0.5, y0: 0.5, x1: 0.5, y1: 0.5 }], p);
    const a = px(s, W / 2, H / 2)[0]!;
    s.step(null, [], { ...p, decay: 0.5 });
    expect(px(s, W / 2, H / 2)[0]).toBeCloseTo(a * 0.5, 2);
    expect(px(s, W / 2, H / 2)[1]).toBe(0);
  });
  it("lets the source into the loop by inject", () => {
    const s = new FeedbackSim(W, H);
    s.step(grey(0.8), [], { ...p, inject: 0.5 });
    expect(px(s, 5, 5)[0]).toBeCloseTo(0.4, 5);
    const none = new FeedbackSim(W, H);
    none.step(grey(0.8), [], { ...p, inject: 0 });
    expect(total(none)).toBe(0);
  });
  it("zooms the loop outward and turns it, frame by frame", () => {
    const s = new FeedbackSim(W, H);
    s.step(null, [{ x0: 0.5, y0: 0.5, x1: 0.5, y1: 0.5 }],
      { ...p, radius: 0.03 });
    const q = { ...p, zoom: 1.06, rotate: 0 };
    const spread = () => {
      let r = 0, m = 0;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const v = s.s[(y * W + x) * 3]!;
        r += v * Math.hypot((x - W / 2) / H, (y - H / 2) / H); m += v;
      }
      return r / m;
    };
    const r0 = spread();
    for (let i = 0; i < 6; i++) s.step(null, [], q);
    expect(spread()).toBeGreaterThan(r0 * 1.2);
  });
  it("turns the hue of what lingers", () => {
    const c = hueTurn([1, 0, 0], 120);
    expect(c[1]).toBeGreaterThan(0.9); expect(c[0]).toBeLessThan(0.1);
    expect(hueTurn([0.3, 0.3, 0.3], 77)[0]).toBeCloseTo(0.3, 6);
  });
});

describe("a light trail", () => {
  const p = { ...LIGHT_TRAIL, shift: 0 };
  it("lights the path, leaves the source beneath, then fades away", () => {
    const s = new FeedbackSim(W, H), src = grey(0.2);
    s.step(src, sweep(0), p);
    const lit = px(s, Math.floor(W * 0.105), H / 2);
    expect(lit[0]).toBeGreaterThan(0.5);
    const shown = s.frame(src, p);
    expect(shown[(5 * W + 5) * 4]).toBe(Math.round(0.2 * 255));
    let last = total(s);
    for (let i = 0; i < 80; i++) {
      s.step(src, [], p);
      const t = total(s);
      expect(t).toBeLessThanOrEqual(last + 1e-6);
      last = t;
    }
    expect(Math.max(...s.s)).toBeLessThan(0.02);
  });
  it("leaves a tail: the newest end is brighter than the oldest", () => {
    const s = new FeedbackSim(W, H);
    for (let f = 0; f < 40; f++) s.step(null, sweep(f, 40), p);
    const head = px(s, Math.floor(W * 0.88), H / 2)[0]!;
    const tail = px(s, Math.floor(W * 0.2), H / 2)[0]!;
    expect(head).toBeGreaterThan(tail * 3);
    expect(tail).toBeGreaterThan(0);
  });
  it("shifts the colour along the tail when shift is set", () => {
    const s = new FeedbackSim(W, H);
    for (let f = 0; f < 40; f++) s.step(null, sweep(f, 40), LIGHT_TRAIL);
    const head = px(s, Math.floor(W * 0.88), H / 2);
    const tail = px(s, Math.floor(W * 0.3), H / 2);
    const hue = (c: number[]) => Math.atan2(Math.sqrt(3) * (c[1]! - c[2]!),
      2 * c[0]! - c[1]! - c[2]!);
    expect(Math.abs(hue(head) - hue(tail))).toBeGreaterThan(0.3);
  });
});

describe("stable over 60 frames of feedback", () => {
  const harsh: FeedbackParams = { ...FEEDBACK, decay: 0.995, zoom: 1.1,
    rotate: 10, shift: 30, inject: 1, driftX: 0.05, strength: 1 };
  it("stays inside 0 to 1 and finite, even with the harshest settings", () => {
    const s = new FeedbackSim(W, H), src = grey(0.9);
    for (let f = 0; f < 60; f++) {
      s.step(src, sweep(f), harsh);
      for (const v of s.s) {
        expect(Number.isFinite(v)).toBe(true);
        expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThanOrEqual(1);
      }
    }
  });
  it("settles: late frames change less than early ones", () => {
    const s = new FeedbackSim(W, H), src = grey(0.5);
    const p: FeedbackParams = { ...FEEDBACK, zoom: 1.01, rotate: 1 };
    const delta: number[] = [];
    for (let f = 0; f < 60; f++) {
      const before = s.s.slice();
      s.step(src, [], p);
      delta.push(s.s.reduce((a, v, i) => a + Math.abs(v - before[i]!), 0));
    }
    expect(delta[59]!).toBeLessThan(delta[1]! * 0.05);
    expect(delta[59]!).toBeLessThan(delta[10]! * 0.2);
  });
  it("is the same every run (no clock, no randomness)", () => {
    const run = () => {
      const s = new FeedbackSim(W, H);
      for (let f = 0; f < 60; f++) s.step(grey(0.4), sweep(f), FEEDBACK);
      return s.s;
    };
    expect(run()).toEqual(run());
  });
});
