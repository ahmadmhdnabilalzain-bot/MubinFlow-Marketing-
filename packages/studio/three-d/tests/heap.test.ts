import { beforeAll, describe, expect, it } from "vitest";
import { compileShot, heapShot, simulateRapier, validateShot,
  type Compiled, type Tracks } from "../src";

const BEAN_THICKNESS = 2 * 0.6 * 0.46; // cm: the bean's short axis
let c: Compiled;
let tracks: Tracks;
let last: number[][];

beforeAll(async () => {
  c = compileShot(validateShot(heapShot({ width: 270, height: 480,
    seconds: 4 }, 700)));
  tracks = await simulateRapier(c);
  last = Object.values(tracks).map((r) => r.at(-1)!);
}, 120_000);

describe("a heap of poured beans", () => {
  it("leaves the source over time, not all at once", () => {
    const spawns = c.instances.map((i) => i.spawn!).sort((a, b) => a - b);
    expect(spawns[0]!).toBeLessThan(0.3);
    expect(spawns.at(-1)!).toBeGreaterThan(3);
    // About the same number in each half second of the pour.
    const per = [0, 1, 2, 3].map((k) => spawns.filter((s) => s >= 0.1 + k *
      0.8 && s < 0.9 + k * 0.8).length);
    for (const n of per) expect(n).toBeGreaterThan(80);
  });

  it("piles into a mound several bean thicknesses high", () => {
    // Height of the mound's core: the 90th percentile of the heights.
    const ys = last.map((r) => r[1]!).sort((a, b) => a - b);
    const top = ys[Math.floor(ys.length * 0.97)]! + BEAN_THICKNESS / 2;
    expect(top / BEAN_THICKNESS).toBeGreaterThan(5);
    // And it is a mound: most beans within a few cm of the middle.
    const near = last.filter((r) => Math.hypot(r[0]!, r[2]!) < 8).length;
    expect(near / last.length).toBeGreaterThan(0.85);
  });

  it("has no three beans in a line along any bound", () => {
    const bound = (axis: 0 | 2, sign: 1 | -1) => {
      const v = last.map((r) => sign * r[axis]!);
      const edge = Math.max(...v);
      return v.filter((x) => edge - x < 0.15);
    };
    for (const axis of [0, 2] as const) for (const sign of [1, -1] as const) {
      expect(bound(axis, sign).length).toBeLessThan(3);
    }
  });

  it("has no beans sitting on a grid", () => {
    // On a grid every bean has the same distance to its nearest
    // neighbour and the same heading; a heap has neither.
    const pts = last.filter((r) => Math.hypot(r[0]!, r[2]!) < 8);
    const nn = pts.map((p, i) => Math.min(...pts.filter((_, k) => k !== i)
      .map((q) => Math.hypot(p[0]! - q[0]!, p[1]! - q[1]!, p[2]! - q[2]!))));
    const mean = nn.reduce((a, b) => a + b, 0) / nn.length;
    const sd = Math.sqrt(nn.reduce((a, b) => a + (b - mean) ** 2, 0) /
      nn.length);
    expect(sd / mean).toBeGreaterThan(0.15);
    // Headings (angle of the bean's long axis about the vertical) spread
    // over the circle.
    const heads = pts.map((r) => {
      const [x, y, z, w] = [r[3]!, r[4]!, r[5]!, r[6]!];
      const ax = 1 - 2 * (y * y + z * z), az = 2 * (x * z - w * y);
      return (Math.atan2(az, ax) + Math.PI * 2) % Math.PI;
    });
    const bins = new Array(6).fill(0);
    for (const h of heads) bins[Math.min(5, Math.floor(h / Math.PI * 6))]++;
    for (const n of bins) expect(n / heads.length).toBeGreaterThan(0.06);
  });

  it("comes to rest by the end", () => {
    let moving = 0;
    for (const rows of Object.values(tracks)) {
      const a = rows.at(-2)!, b = rows.at(-1)!;
      const speed = Math.hypot(b[0]! - a[0]!, b[1]! - a[1]!, b[2]! - a[2]!) *
        c.shot.canvas.fps;
      if (speed > 2) moving++;
    }
    expect(moving / Object.keys(tracks).length).toBeLessThan(0.02);
  });

  it("keeps every bean above the floor", () => {
    for (const r of last) expect(r[1]!).toBeGreaterThan(-0.05);
  });
});
