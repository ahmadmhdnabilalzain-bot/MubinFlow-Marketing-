import { describe, expect, it } from "vitest";
import { PerspectiveCamera, Vector3 } from "three";
import {
  FOG_DEFAULT, RAYS_DEFAULT, RIBBON_CAPS, createFrameMeter, fogAmount,
  fogOptions, lightScreen, planAtmos, raysOptions, ribbonCentre,
  ribbonGeometry, ribbonIndexCount, ribbonOptions, ribbonVertexCount,
  shaftAt,
} from "../src/web-b/atmos";
import type { Env } from "../src/capabilities";

const DESK: Env = { reducedMotion: false, coarsePointer: false,
  saveData: false, webgl: true, lowMemory: false, width: 1440, dpr: 2 };
const PHONE: Env = { ...DESK, coarsePointer: true, width: 390, dpr: 3 };
const ALL = { fog: true, rays: true, ribbons: true };

describe("height fog", () => {
  const f = fogOptions({ density: 0.1, falloff: 0.5, base: 0 });
  it("is clear at no distance and thickens with distance", () => {
    expect(fogAmount(1, 0, 0, f)).toBe(0);
    let last = 0;
    for (const d of [1, 4, 10, 30, 100]) {
      const a = fogAmount(1, 0, d, f);
      expect(a).toBeGreaterThan(last);
      expect(a).toBeLessThanOrEqual(1);
      last = a;
    }
  });
  it("equals plain exponential fog for a level ray at the base", () => {
    expect(fogAmount(0, 0, 10, f)).toBeCloseTo(1 - Math.exp(-1), 6);
  });
  it("is thicker low down than high up, and looking down than up", () => {
    expect(fogAmount(0.5, 0, 20, f)).toBeGreaterThan(fogAmount(6, 0, 20, f));
    expect(fogAmount(2, -0.5, 20, f)).toBeGreaterThan(
      fogAmount(2, 0.5, 20, f));
  });
  it("matches a numerical sum of the density along the ray", () => {
    const camY = 1.5, dirY = -0.2, dist = 25, n = 20000;
    let tau = 0;
    for (let i = 0; i < n; i++) {
      const s = (i + 0.5) * dist / n, y = camY + dirY * s;
      tau += f.density * Math.exp(-f.falloff * (y - f.base)) * dist / n;
    }
    expect(fogAmount(camY, dirY, dist, f)).toBeCloseTo(1 - Math.exp(-tau), 4);
  });
  it("keeps every option in range, whatever is passed", () => {
    const o = fogOptions({ density: -3, falloff: NaN, skyDistance: 1e9,
      colour: [9, -1, 0.5] });
    expect(o.density).toBe(0);
    expect(o.falloff).toBeGreaterThan(0);
    expect(o.skyDistance).toBe(500);
    expect(o.colour).toEqual([4, 0, 0.5]);
    expect(fogOptions().density).toBe(FOG_DEFAULT.density);
  });
});

describe("the light-shaft pass", () => {
  const sunUp = (u: number, v: number) => (v > 0.55 ? 1 : 0);
  const o = raysOptions({ samples: 32 });
  const light = { u: 0.5, v: 0.9 };
  it("lights open sky and is cut by something standing in front", () => {
    const blocked = (u: number, v: number) =>
      sunUp(u, v) * (Math.abs(u - 0.5) < 0.06 && v < 0.8 ? 0 : 1);
    const open = shaftAt(sunUp, 0.5, 0.3, light, o);
    const cut = shaftAt(blocked, 0.5, 0.3, light, o);
    expect(open).toBeGreaterThan(0.01);
    expect(cut).toBeLessThan(open * 0.5);
    // a pixel off to the side of the blocker keeps its light
    expect(shaftAt(blocked, 0.95, 0.3, light, o)).toBeCloseTo(
      shaftAt(sunUp, 0.95, 0.3, light, o), 6);
  });
  it("is dark when the sky is hidden or the exposure is zero", () => {
    expect(shaftAt(() => 0, 0.5, 0.4, light, o)).toBe(0);
    expect(shaftAt(sunUp, 0.5, 0.4, light,
      raysOptions({ samples: 32, exposure: 0 }))).toBe(0);
  });
  it("loses light along a longer path (the decay)", () => {
    const strong = raysOptions({ samples: 32, decay: 1 });
    const fading = raysOptions({ samples: 32, decay: 0.8 });
    expect(shaftAt(sunUp, 0.5, 0.2, light, fading))
      .toBeLessThan(shaftAt(sunUp, 0.5, 0.2, light, strong));
  });
  it("finds the light on screen, and knows when it is behind", () => {
    const cam = new PerspectiveCamera(50, 1.6, 0.1, 100);
    cam.position.set(0, 0, 5); cam.lookAt(0, 0, 0); cam.updateMatrixWorld();
    const ahead = lightScreen(cam, new Vector3(0, 0, -20));
    expect(ahead.visible).toBe(true);
    expect(ahead.u).toBeCloseTo(0.5, 5);
    expect(ahead.v).toBeCloseTo(0.5, 5);
    expect(lightScreen(cam, new Vector3(0, 0, 20)).visible).toBe(false);
    expect(lightScreen(cam, new Vector3(3, 0, -20)).u)
      .toBeGreaterThan(0.5);
  });
  it("caps the steps and the target size", () => {
    const big = raysOptions({ samples: 5000, scale: 9 });
    expect(big.samples).toBe(64);
    expect(big.scale).toBe(1);
    expect(raysOptions({ samples: 1, scale: 0 }).samples).toBe(8);
    expect(RAYS_DEFAULT.scale).toBeLessThanOrEqual(0.5);
  });
});

describe("smoke ribbons on a GPU strip", () => {
  it("builds the strip once: two vertices a point, two triangles a step",
    () => {
      const g = ribbonGeometry(4, 10);
      expect(g.getAttribute("position").count).toBe(ribbonVertexCount(4, 10));
      expect(ribbonVertexCount(4, 10)).toBe(4 * 11 * 2);
      expect(g.getIndex()!.count).toBe(ribbonIndexCount(4, 10));
      const idx = g.getIndex()!.array, n = ribbonVertexCount(4, 10);
      for (const i of idx) expect(i).toBeLessThan(n);
      // each ribbon uses only its own vertices
      const per = 11 * 2, rib = g.getAttribute("aRibbon");
      for (let k = 0; k < idx.length; k++)
        expect(rib.getX(idx[k]!)).toBe(Math.floor(k / (10 * 6)));
      expect(per).toBe(22);
    });
  it("has each point's two sides at the same place along the length", () => {
    const g = ribbonGeometry(1, 8), u = g.getAttribute("aU");
    const s = g.getAttribute("aSide");
    for (let p = 0; p < 9; p++) {
      expect(u.getX(p * 2)).toBe(u.getX(p * 2 + 1));
      expect(s.getX(p * 2)).toBe(-1);
      expect(s.getX(p * 2 + 1)).toBe(1);
    }
    expect(u.getX(0)).toBe(0);
    expect(u.getX(16)).toBe(1);
  });
  it("caps ribbons and points per tier", () => {
    const want = { count: 500, segments: 5000 };
    const full = ribbonOptions(want, "full");
    const phone = ribbonOptions(want, "phone");
    expect(full.count).toBe(RIBBON_CAPS.full.count);
    expect(full.segments).toBe(RIBBON_CAPS.full.segments);
    expect(phone.count).toBe(RIBBON_CAPS.phone.count);
    expect(phone.segments).toBe(RIBBON_CAPS.phone.segments);
    expect(phone.count).toBeLessThan(full.count);
    expect(ribbonOptions({ count: -4, segments: NaN }, "full").count)
      .toBe(1);
  });
  it("follows a smooth centre line that moves with time", () => {
    const o = ribbonOptions({ count: 3 });
    let prev = ribbonCentre(1, 0, 2, o), longest = 0;
    for (let i = 1; i <= 200; i++) {
      const p = ribbonCentre(1, i / 200, 2, o);
      longest = Math.max(longest, Math.hypot(p[0] - prev[0],
        p[1] - prev[1], p[2] - prev[2]));
      prev = p;
    }
    expect(longest).toBeLessThan(o.length / 100 * 1.6);
    const a = ribbonCentre(1, 0.5, 2, o), b = ribbonCentre(1, 0.5, 3, o);
    expect(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]))
      .toBeGreaterThan(0.01);
    expect(ribbonCentre(1, 0.5, 2, o)).toEqual(a);
  });
});

describe("what runs where", () => {
  it("a desktop gets fog, shafts and the full ribbons", () => {
    const p = planAtmos(DESK, ALL)!;
    expect(p.tier).toBe("full");
    expect(p.fog).not.toBeNull();
    expect(p.rays!.samples).toBeGreaterThanOrEqual(24);
    expect(p.ribbons!.count).toBeGreaterThan(3);
    expect(p.dropped).toEqual([]);
    expect(p.still).toBe(false);
  });
  it("a phone drops the shafts and keeps a smaller field", () => {
    const d = planAtmos(DESK, ALL)!, p = planAtmos(PHONE, ALL)!;
    expect(p.tier).toBe("phone");
    expect(p.rays).toBeNull();
    expect(p.dropped).toEqual(["rays"]);
    expect(p.fog).not.toBeNull();
    expect(p.ribbons!.count).toBeLessThan(d.ribbons!.count);
    expect(p.ribbons!.segments).toBeLessThan(d.ribbons!.segments);
    expect(p.pixelRatio).toBeLessThanOrEqual(d.pixelRatio);
  });
  it("a narrow window or a low-memory device is a phone", () => {
    expect(planAtmos({ ...DESK, width: 600 }, ALL)!.rays).toBeNull();
    expect(planAtmos({ ...DESK, lowMemory: true }, ALL)!.rays).toBeNull();
  });
  it("gives nothing without WebGL, on a data saver or when none asked",
    () => {
      expect(planAtmos({ ...DESK, webgl: false }, ALL)).toBeNull();
      expect(planAtmos({ ...DESK, saveData: true }, ALL)).toBeNull();
      expect(planAtmos(DESK, {})).toBeNull();
      expect(planAtmos(DESK, { fog: false, rays: false })).toBeNull();
    });
  it("reduced motion asks for a frozen clock", () => {
    expect(planAtmos({ ...DESK, reducedMotion: true }, ALL)!.still)
      .toBe(true);
  });
  it("takes each part's options from the page", () => {
    const p = planAtmos(DESK, { fog: { density: 0.2 },
      ribbons: { count: 2 } })!;
    expect(p.fog!.density).toBe(0.2);
    expect(p.ribbons!.count).toBe(2);
    expect(p.rays).toBeNull();
  });
});

describe("the frame meter, kept per tier", () => {
  it("reports mean, median, 95th and worst for its own tier", () => {
    const m = createFrameMeter("phone");
    for (let i = 1; i <= 100; i++) m.record(i);
    const r = m.report();
    expect(r.tier).toBe("phone");
    expect(r.frames).toBe(100);
    expect(r.meanMs).toBeCloseTo(50.5, 3);
    expect(r.medianMs).toBe(51);
    expect(r.p95Ms).toBe(96);
    expect(r.maxMs).toBe(100);
  });
  it("ignores bad numbers, keeps the newest, and resets", () => {
    const m = createFrameMeter("full", 5);
    [NaN, -1, Infinity, 1, 2, 3, 4, 5, 6, 7].forEach((v) => m.record(v));
    expect(m.report().frames).toBe(5);
    expect(m.report().maxMs).toBe(7);
    m.reset();
    expect(m.report().frames).toBe(0);
    expect(m.report().meanMs).toBe(0);
  });
  it("two tiers keep their own numbers", () => {
    const a = createFrameMeter("full"), b = createFrameMeter("phone");
    a.record(10); b.record(3);
    expect(a.report().tier).toBe("full");
    expect(a.report().meanMs).toBe(10);
    expect(b.report().meanMs).toBe(3);
  });
});
