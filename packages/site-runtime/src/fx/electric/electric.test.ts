import { describe, expect, it } from "vitest";
import { createElectric, electricTier, type Ctx2, type Deps }
  from "./index";

function fakeCtx() {
  const log = { strokes: 0, clears: 0 };
  const noop = () => undefined;
  const ctx = { clearRect: () => { log.clears++; },
    stroke: () => { log.strokes++; }, beginPath: noop, moveTo: noop,
    lineTo: noop, closePath: noop, save: noop, restore: noop,
    strokeStyle: "", lineWidth: 1, globalAlpha: 1, shadowBlur: 0,
    shadowColor: "", lineCap: "butt", lineJoin: "miter" } as unknown as Ctx2;
  return { ctx, log };
}
function clock() {
  let now = 0; let cb: ((t: number) => void) | null = null;
  const deps: Deps = { now: () => now,
    raf: (f) => { cb = f; return 1; }, caf: () => { cb = null; } };
  return { deps, scheduled: () => cb !== null,
    tick(ms: number) { now += ms; const f = cb; cb = null; f?.(now); } };
}
const box = { width: 800, height: 500 };

describe("electricTier", () => {
  it("is still for reduced motion and data saver", () => {
    expect(electricTier({ reducedMotion: true, saveData: false }))
      .toBe("still");
    expect(electricTier({ reducedMotion: false, saveData: true }))
      .toBe("still");
    expect(electricTier({ reducedMotion: false, saveData: false }))
      .toBe("live");
  });
});

describe("still tier", () => {
  it("is one frozen bolt and never schedules a frame", () => {
    const { ctx, log } = fakeCtx(); const k = clock();
    const e = createElectric(ctx, box, { kind: "bolt", seed: 4 },
      { reducedMotion: true, saveData: false }, k.deps);
    expect(e.tier).toBe("still");
    expect(k.scheduled()).toBe(false);
    const first = log.strokes;
    expect(first).toBeGreaterThan(0);
    k.tick(5000);
    expect(log.strokes).toBe(first);
    expect(e.frames).toBe(1);
    expect(e.strike()).toBe(false);
    expect(e.strikes).toBe(1);
  });
  it("draws a still border and outline once", () => {
    for (const kind of ["border", "outline"] as const) {
      const { ctx, log } = fakeCtx(); const k = clock();
      const e = createElectric(ctx, box, { kind, seed: 2 },
        { reducedMotion: true, saveData: false }, k.deps);
      expect(e.frames).toBe(1);
      expect(log.strokes).toBeGreaterThan(0);
      expect(k.scheduled()).toBe(false);
    }
  });
});

describe("live tier", () => {
  it("keeps strikes under three a second however hard it is asked", () => {
    const { ctx } = fakeCtx(); const k = clock();
    const e = createElectric(ctx, box, { kind: "bolt", seed: 1 },
      { reducedMotion: false, saveData: false }, k.deps);
    expect(e.tier).toBe("live");
    const at: number[] = [];
    for (let i = 0; i < 6000; i++) {
      k.tick(10);
      if (e.strike()) at.push(i * 10);
    }
    for (const t of at) {
      expect(at.filter((u) => u >= t && u < t + 1000).length).toBeLessThan(3);
    }
    expect(at.length).toBeGreaterThan(30);
    const log = e.strikeLog;     // the controller's own record, auto too
    for (const t of log) {
      expect(log.filter((u) => u >= t && u < t + 1000).length).toBeLessThan(3);
    }
  });
  it("strikes by itself, at a safe rate, and stops cleanly", () => {
    const { ctx } = fakeCtx(); const k = clock();
    const e = createElectric(ctx, box, { kind: "bolt", seed: 1 },
      { reducedMotion: false, saveData: false }, k.deps);
    for (let i = 0; i < 1500; i++) k.tick(16);
    expect(e.strikes).toBeGreaterThan(3);
    expect(e.strikes).toBeLessThan(2 * 24 + 2);
    e.stop();
    expect(k.scheduled()).toBe(false);
  });
  it("animates a border without strobing", () => {
    const { ctx, log } = fakeCtx(); const k = clock();
    const e = createElectric(ctx, box, { kind: "border", seed: 3 },
      { reducedMotion: false, saveData: false }, k.deps);
    for (let i = 0; i < 30; i++) k.tick(16);
    expect(e.frames).toBeGreaterThan(20);
    expect(log.clears).toBe(e.frames);
    e.stop();
  });
});

describe("unusual input (review: capc-gl)", () => {
  it("an empty or one-point outline draws nothing, no throw", () => {
    for (const shape of [[], [{ x: 4, y: 4 }]]) {
      const { ctx } = fakeCtx(); const k = clock();
      const e = createElectric(ctx, box, { kind: "outline", shape },
        { reducedMotion: false, saveData: false }, k.deps);
      expect(() => { for (let i = 0; i < 5; i++) k.tick(16); }).not.toThrow();
      e.stop();
    }
  });
  it("a zero-size box paints only finite numbers", () => {
    const seen: number[] = [];
    const { ctx } = fakeCtx();
    (ctx as unknown as { lineTo: (x: number, y: number) => void }).lineTo =
      (x, y) => { seen.push(x, y); };
    (ctx as unknown as { moveTo: (x: number, y: number) => void }).moveTo =
      (x, y) => { seen.push(x, y); };
    const k = clock();
    createElectric(ctx, { width: 0, height: 0 }, { kind: "border" },
      { reducedMotion: false, saveData: false }, k.deps);
    k.tick(16);
    expect(seen.every(Number.isFinite)).toBe(true);
  });
});

describe("pausing", () => {
  it("pause stops the frame loop, resume starts it and stop wins", () => {
    const { ctx } = fakeCtx(); const k = clock();
    const e = createElectric(ctx, box, { kind: "border", seed: 3 },
      { reducedMotion: false, saveData: false }, k.deps);
    k.tick(16);
    e.pause();
    expect(k.scheduled()).toBe(false);
    const n = e.frames;
    k.tick(16);
    expect(e.frames).toBe(n);
    e.resume();
    expect(k.scheduled()).toBe(true);
    e.resume();                       // twice is still one loop
    k.tick(16);
    expect(e.frames).toBe(n + 1);
    e.stop(); e.resume();
    expect(k.scheduled()).toBe(false);
  });
  it("a paused bolt takes no strikes, and the still tier ignores pause", () => {
    const { ctx } = fakeCtx(); const k = clock();
    const e = createElectric(ctx, box, { kind: "bolt", seed: 1 },
      { reducedMotion: false, saveData: false }, k.deps);
    e.pause();
    expect(e.strike()).toBe(false);
    const s = createElectric(fakeCtx().ctx, box, { kind: "bolt" },
      { reducedMotion: true, saveData: false }, k.deps);
    s.pause(); s.resume();
    expect(s.frames).toBe(1);
  });
});
