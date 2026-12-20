// The effects and the feedback engine in headless Chromium (software
// WebGL2): each map on the GPU against the plain-code map, shatter
// against its reference, and the GPU loop against the CPU loop.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser, Page } from "playwright-core";
import { flowTaps, flowVelocity, FEEDBACK, FeedbackSim, LIGHT_TRAIL,
  liquifyMap, polarMap, shatterMap, stretchMap, swirlMap, type V2,
  type Segment } from "../src/index";
import { bundle, chromiumFound, openPage } from "../live/bundle";

const has = chromiumFound();
let browser: Browser, page: Page;
type Warp = { mode: string; reason: string | null; w: number;
  px: number[] };
type Run = { mode: string; reason: string | null; means: number[];
  w: number; px: number[] };

beforeAll(async () => {
  if (!has) return;
  ({ browser, page } = await openPage(await bundle()));
}, 60_000);
afterAll(async () => { await browser?.close(); });

const live = <T,>(fn: string, ...a: unknown[]) =>
  page.evaluate(([f, args]) => (globalThis as unknown as {
    LIVE: Record<string, (...x: unknown[]) => unknown> })
    .LIVE[f as string]!(...(args as unknown[])), [fn, a] as const) as
    Promise<T>;

const W = 96, H = 54, A = W / H;
type Mapper = (u: number, v: number) => V2;
const IN = (v: number) => v > 0.06 && v < 0.94;
/** Red is u and green is v in the ramp: a pixel says where it read. */
async function agree(id: string, params: object, t: number, m: Mapper) {
  const o = await live<Warp>("warp", [{ id, params }], t, W, H);
  expect(o.mode).toBe("webgl");
  let n = 0, worst = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const s = m((x + 0.5) / W, 1 - (y + 0.5) / H);
    if (!IN(s[0]) || !IN(s[1])) continue;
    const i = (y * W + x) * 4;
    worst = Math.max(worst, Math.abs(o.px[i]! / 255 - s[0]),
      Math.abs(o.px[i + 1]! / 255 - s[1]));
    n++;
  }
  return { n, worst };
}

describe.skipIf(!has)("each map on the GPU matches its plain code", () => {
  it("swirl", async () => {
    const p = { centre: [0.45, 0.55] as const, radius: 0.5, strength: 6 };
    const r = await agree("distort-swirl", p, 0, (u, v) =>
      swirlMap(u, v, A, p));
    expect(r.n).toBeGreaterThan(3000); expect(r.worst).toBeLessThan(0.02);
  });
  it("polar, and unwrap", async () => {
    for (const unwrap of [0, 1]) {
      const p = { centre: [0.5, 0.5] as const, amount: 0.8, unwrap };
      const r = await agree("distort-polar", p, 0, (u, v) =>
        polarMap(u, v, A, p));
      expect(r.n).toBeGreaterThan(1500); expect(r.worst).toBeLessThan(0.02);
    }
  });
  it("stretch", async () => {
    const p = { centre: [0.4, 0.5] as const, angle: 30, amount: 2.5,
      width: 0.15 };
    const r = await agree("distort-stretch", p, 0, (u, v) =>
      stretchMap(u, v, A, p));
    expect(r.n).toBeGreaterThan(3000); expect(r.worst).toBeLessThan(0.02);
  });
  it("liquify at two times", async () => {
    const p = { amount: 0.04, scale: 3, speed: 0.7 };
    for (const t of [0, 2.5]) {
      const r = await agree("distort-liquify", p, t, (u, v) =>
        liquifyMap(u, v, A, t, p));
      expect(r.n).toBeGreaterThan(4000); expect(r.worst).toBeLessThan(0.02);
    }
  });
  it("flow, averaged over its taps", async () => {
    const p = { amount: 0.06, scale: 2, speed: 0.5, smear: 0.7 };
    const t = 1.5;
    const o = await live<Warp>("warp", [{ id: "distort-flow", params: p }],
      t, W, H);
    let n = 0, worst = 0;
    for (let y = 4; y < H - 4; y++) for (let x = 4; x < W - 4; x++) {
      const taps = flowTaps((x + 0.5) / W, 1 - (y + 0.5) / H, A, t, p);
      if (taps.some((q) => !IN(q[0]) || !IN(q[1]))) continue;
      const i = (y * W + x) * 4;
      const e = [0, 1].map((k) => taps.reduce((a, q) => a + q[k]!, 0)
        / taps.length);
      worst = Math.max(worst, Math.abs(o.px[i]! / 255 - e[0]!),
        Math.abs(o.px[i + 1]! / 255 - e[1]!));
      n++;
    }
    expect(n).toBeGreaterThan(3000); expect(worst).toBeLessThan(0.02);
    expect(Math.hypot(...flowVelocity(0.5, 0.5, A, t, p))).toBeGreaterThan(0);
  });
  it("shatter: same shards and cracks as the reference", async () => {
    const p = { centre: [0.5, 0.5] as const, cells: 8, amount: 0.8,
      spin: 0.6, shade: 0.5 };
    const o = await live<Warp>("warp", [{ id: "distort-shatter",
      params: p }], 0, W, H);
    let same = 0, n = 0, clear = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const h = shatterMap((x + 0.5) / W, 1 - (y + 0.5) / H, A, p);
      const i = (y * W + x) * 4, a = o.px[i + 3]!;
      n++;
      const dark = o.px[i]! + o.px[i + 1]! + o.px[i + 2]! < 12;
      if (!h) { clear++; if (a < 8 || dark) same++; continue; }
      const u = h.uv[0], v = h.uv[1];
      if (!IN(u) || !IN(v)) { same++; continue; }
      const wantR = u * h.dim, wantG = v * h.dim;
      if (Math.abs(o.px[i]! / 255 - wantR) < 0.03
        && Math.abs(o.px[i + 1]! / 255 - wantG) < 0.03) same++;
    }
    expect(clear / n).toBeGreaterThan(0.02);
    expect(same / n).toBeGreaterThan(0.97);
  });
  it("shatter at amount 0 leaves the picture whole", async () => {
    const o = await live<Warp>("warp", [{ id: "distort-shatter",
      params: { amount: 0 } }], 0, W, H);
    let bad = 0;
    for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) {
      const i = (y * W + x) * 4;
      if (o.px[i + 3]! < 250 || Math.abs(o.px[i]! / 255 - (x + 0.5) / W)
        > 0.03) bad++;
    }
    expect(bad / (W * H)).toBeLessThan(0.01);
  });
  it("refuses a bad param without drawing", async () => {
    const o = await live<Warp>("warp", [{ id: "distort-swirl",
      params: { radius: 9 } }], 0, 32, 32);
    expect(o.mode).toBe("refused");
    expect(o.reason).toMatch(/radius 9 is outside/);
  });
});

const FW = 64, FH = 36;
const sweep = (f: number, n: number): Segment[] => [{
  x0: 0.1 + 0.8 * f / n, y0: 0.5 + 0.2 * Math.sin(f / 6),
  x1: 0.1 + 0.8 * (f + 1) / n, y1: 0.5 + 0.2 * Math.sin((f + 1) / 6) }];
const script = (n: number) => Array.from({ length: n }, (_, f) =>
  sweep(f, n));

describe.skipIf(!has)("the feedback engine on the GPU", () => {
  const run = (o: object) => live<Run>("feedbackRun", {
    w: FW, h: FH, name: "ramp", ...o });
  it("runs on WebGL2 and follows the CPU loop for 40 frames", async () => {
    const params = { decay: 0.9, zoom: 1.02, rotate: 2, shift: 8,
      inject: 0.3, colour: "#33aaff", radius: 0.06 };
    const g = await run({ frames: 40, segs: script(40), params });
    expect(g.mode).toBe("webgl");
    const sim = new FeedbackSim(FW, FH);
    const src = new Float32Array(FW * FH * 3);
    for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) {
      src.set([Math.round(255 * (x + 0.5) / FW) / 255,
        Math.round(255 * (1 - (y + 0.5) / FH)) / 255, 64 / 255],
        (y * FW + x) * 3);
    }
    const p = { ...FEEDBACK, ...params };
    for (let f = 0; f < 40; f++) sim.step(src, script(40)[f]!, p);
    const want = sim.frame(src, p);
    let worst = 0, sum = 0;
    for (let i = 0; i < FW * FH; i++) for (let c = 0; c < 3; c++) {
      const d = Math.abs(g.px[i * 4 + c]! - want[i * 4 + c]!);
      worst = Math.max(worst, d); sum += d;
    }
    expect(sum / (FW * FH * 3)).toBeLessThan(2.5);
    expect(worst).toBeLessThan(40);
  });
  it("is stable over 60 frames with the harshest settings", async () => {
    const g = await run({ frames: 60, segs: script(60), params: {
      decay: 0.995, zoom: 1.1, rotate: 10, shift: 30, inject: 1,
      driftX: 0.05 } });
    expect(g.means).toHaveLength(60);
    for (const m of g.means) {
      expect(Number.isFinite(m)).toBe(true);
      expect(m).toBeGreaterThanOrEqual(0); expect(m).toBeLessThanOrEqual(1);
    }
    expect(g.px.every((v) => v >= 0 && v <= 255)).toBe(true);
  });
  it("settles on a fixed source: late frames barely change", async () => {
    const g = await run({ frames: 60, segs: [], params: { zoom: 1.01,
      rotate: 1 } });
    const d = (i: number) => Math.abs(g.means[i]! - g.means[i - 1]!);
    expect(d(59)).toBeLessThan(0.0015);
    expect(d(59)).toBeLessThan(d(3));
  });
  it("draws a light trail that lingers, then fades", async () => {
    const dark = { name: null, preset: "trail",
      params: { shift: 0, base: 0 } };
    const on = await run({ ...dark, frames: 10, segs: script(10) });
    const gone = await run({ ...dark, frames: 100,
      segs: [...script(10), ...Array(90).fill([])] });
    expect(on.means[9]!).toBeGreaterThan(0.002);
    expect(gone.means[99]!).toBeLessThan(on.means[9]! * 0.05);
    expect(gone.means[20]!).toBeGreaterThan(gone.means[99]!);
    expect(LIGHT_TRAIL.inject).toBe(0);
  });
  it("falls back to the CPU engine with the same picture", async () => {
    const o = { frames: 12, segs: script(12), params: { decay: 0.9,
      inject: 0.3 } };
    const g = await run(o), c = await run({ ...o, cpu: true });
    expect(c.mode).toBe("cpu");
    expect(c.reason).toMatch(/CPU/);
    let sum = 0;
    for (let i = 0; i < g.px.length; i++) sum += Math.abs(g.px[i]!
      - c.px[i]!);
    expect(sum / g.px.length).toBeLessThan(2.5);
  });
  it("refuses a bad setting or size with a reason", async () => {
    const bad = await run({ frames: 1, segs: [], params: { decay: 2 } });
    expect(bad.mode).toBe("refused"); expect(bad.reason).toMatch(/decay/);
    const big = await live<Run>("feedbackRun", { w: 4096, h: 4, frames: 0,
      name: null, segs: [] });
    expect(big.mode).toBe("refused"); expect(big.reason).toMatch(/size/);
  });
});
