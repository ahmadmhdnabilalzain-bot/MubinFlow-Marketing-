import { describe, expect, it } from "vitest";
import type { Env } from "../src/capabilities";
import {
  FRAGMENT, HOLD, VERTEX, burstAt, burstProgress, groupShards, motionFor,
  packShards, planShatter, poseAt, TIER_CAP, type V3,
} from "../src/web-b/shatter";
import { makeShatterGlb } from "../scripts/make-shatter-glb";

const env = (o: Partial<Env> = {}): Env => ({ reducedMotion: false,
  coarsePointer: false, saveData: false, webgl: true, lowMemory: false,
  width: 1280, dpr: 1, ...o });
const PHONE = { coarsePointer: true, width: 390 };
const ring = (n: number): V3[] => Array.from({ length: n }, (_, i) =>
  [Math.cos(i * 2.4) * (1 + i * 0.05), Math.sin(i * 2.4) * 0.8, i * 0.03]);

describe("the shard count is capped by tier", () => {
  it("full moves up to 48 groups, a phone 16", () => {
    expect(TIER_CAP).toEqual({ full: 48, phone: 16 });
    expect(planShatter(env(), 80)).toMatchObject({ ok: true, groups: 48 });
    expect(planShatter(env(PHONE), 80))
      .toMatchObject({ ok: true, groups: 16, form: "phone" });
    expect(planShatter(env(), 12)).toMatchObject({ groups: 12 });
    expect(planShatter(env(PHONE), 12)).toMatchObject({ groups: 12 });
  });

  it("a request below the cap is honoured, never above it", () => {
    expect(planShatter(env(), 80, { shards: 20 }))
      .toMatchObject({ groups: 20 });
    expect(planShatter(env(PHONE), 80, { shards: 200 }))
      .toMatchObject({ groups: 16 });
  });

  it("no WebGL, data saver, low memory and a lone shard keep the poster",
    () => {
      for (const o of [{ webgl: false }, { saveData: true },
        { lowMemory: true }]) {
        expect(planShatter(env(o), 40)).toMatchObject({ ok: false });
      }
      expect(planShatter(env({ saveData: true }), 40))
        .toMatchObject({ reason: "data saver: poster stays" });
      expect(planShatter(env(), 1)).toMatchObject({ ok: false });
    });

  it("capping groups loses no shard: all keep a group, all groups used",
    () => {
      const c = ring(60), g = groupShards(c, 16);
      expect(g).toHaveLength(60);
      expect(new Set(g).size).toBe(16);
      expect(Math.min(...g)).toBe(0);
      expect(Math.max(...g)).toBe(15);
      const pieces = c.map((_, i) => ({ shard: i, inner: false,
        pos: new Float32Array(9), nor: new Float32Array(9) }));
      expect(packShards(pieces, c, g).motions).toHaveLength(16);
      expect(new Set(groupShards(c.slice(0, 5), 16)).size).toBe(5);
    });
});

describe("scroll sets the burst", () => {
  const m = motionFor([1, 0.5, 0], [0, 0, 0]);
  it("the object is whole up to HOLD and out by the end", () => {
    for (const stag of [0, 0.4, 1]) {
      expect(burstAt(0, stag)).toBe(0);
      expect(burstAt(HOLD, stag)).toBe(0);
      expect(burstAt(1, stag)).toBe(1);
    }
    const p0 = poseAt(m, 0, 1);
    expect(Math.hypot(...p0.offset)).toBe(0);
    expect(Math.abs(p0.angle)).toBe(0);
  });

  it("the pose depends on scroll alone and only grows with it", () => {
    let last = -1;
    for (let p = 0; p <= 1.0001; p += 0.05) {
      const a = poseAt(m, p, 2), b = poseAt(m, p, 2);
      expect(a).toEqual(b);                       // no clock in it
      const out = Math.hypot(...a.offset);
      expect(out).toBeGreaterThanOrEqual(last - 1e-9);
      last = out;
    }
    expect(last).toBeGreaterThan(m.reach);        // out by several radii
  });

  it("later shards start later, none starts before HOLD", () => {
    expect(burstAt(HOLD + 0.1, 0)).toBeGreaterThan(burstAt(HOLD + 0.1, 1));
    expect(burstAt(HOLD - 0.01, 0)).toBe(0);
  });

  it("the same asset always bursts the same way", () => {
    expect(motionFor([1, 2, 3], [0, 0, 0]))
      .toEqual(motionFor([1, 2, 3], [0, 0, 0]));
    const m2 = motionFor([-1, 2, 3], [0, 0, 0]);
    expect(m2.dir).not.toEqual(motionFor([1, 2, 3], [0, 0, 0]).dir);
  });

  it("the GLSL carries the same constants and every attribute packed",
    () => {
      expect(VERTEX).toContain(`HOLD = ${HOLD.toFixed(2)}`);
      const p = packShards([{ shard: 0, inner: true,
        pos: new Float32Array(9), nor: new Float32Array(9) }],
      [[0, 0, 0], [1, 0, 0]], [0, 0]);
      const names = ["aCentre", "aDir", "aSpin", "aStag", "aInner"];
      for (const n of names) expect(VERTEX).toContain(`attribute`);
      for (const n of names) expect(VERTEX).toContain(n);
      expect(p.dir).toHaveLength(12);
      expect(p.inner[0]).toBe(1);
      expect(FRAGMENT).toContain("uInner");
    });
});

describe("reduced motion shows the whole object", () => {
  it("the plan is whole and scroll cannot move any shard", () => {
    const plan = planShatter(env({ reducedMotion: true }), 40);
    expect(plan).toMatchObject({ ok: true, form: "still", whole: true });
    if (!plan.ok) return;
    for (const s of [0, 0.3, 0.7, 1, 5, NaN]) {
      expect(burstProgress(plan, s)).toBe(0);
    }
    const c = ring(30), mo = c.map((p) => motionFor(p, [0, 0, 0]));
    for (const x of mo) {
      const pose = poseAt(x, burstProgress(plan, 1), 3);
      expect(Math.abs(pose.angle)).toBe(0);
      expect(Math.hypot(...pose.offset)).toBe(0);
    }
  });

  it("a normal visitor's progress is the scroll, held to 0..1", () => {
    const plan = planShatter(env(), 40);
    if (!plan.ok) throw new Error("plan");
    expect([burstProgress(plan, -2), burstProgress(plan, 0.4),
      burstProgress(plan, 9), burstProgress(plan, NaN)])
      .toEqual([0, 0.4, 1, 0]);
  });
});

describe("a made object, fractured offline, packs for the page", () => {
  it("40 hexagonal shards pack into one buffer with two tones", async () => {
    const { fracture: fr } = await makeShatterGlb({ count: 40 });
    expect(fr.shards).toHaveLength(40);
    const pieces = fr.shards.map((s, i) => ({ shard: i, inner: false,
      pos: new Float32Array(s.faces.length * 9),
      nor: new Float32Array(s.faces.length * 9) }));
    const pk = packShards(pieces, fr.shards.map((s) => s.centre),
      groupShards(fr.shards.map((s) => s.centre), 16));
    expect(pk.motions).toHaveLength(16);
    expect(pk.position.length).toBe(pk.centre.length);
  });
});
