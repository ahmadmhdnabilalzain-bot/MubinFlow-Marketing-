import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";

const req = createRequire(import.meta.url);
const { createLoader } = req("../src/runtime/frames.cjs");

/** A loader whose pictures arrive when the test says so. */
function rig(o: object = {}) {
  const pending = new Map<string, { ok: (v: unknown) => void;
    bad: (e: unknown) => void }>();
  const asked: string[] = [];
  const released: unknown[] = [];
  const timers: Array<() => void> = [];
  const clock = { t: 0 };
  const loader = createLoader({ count: 100, maxLive: 6, maxInflight: 2,
    url: (i: number) => `f${i}`,
    load: (u: string) => new Promise((ok, bad) => {
      asked.push(u); pending.set(u, { ok, bad });
    }),
    release: (img: unknown) => released.push(img),
    later: (f: () => void) => timers.push(f), now: () => clock.t, ...o });
  const settle = async () => { for (let k = 0; k < 4; k++) await 0; };
  const give = async (i: number) => {
    pending.get(`f${i}`)!.ok({ n: i }); pending.delete(`f${i}`);
    await settle();
  };
  const fail = async (i: number) => {
    pending.get(`f${i}`)!.bad(new Error("x")); pending.delete(`f${i}`);
    await settle();
  };
  return { loader, asked, give, fail, released, timers, pending, clock };
}

describe("the frame loader", () => {
  it("asks for the current frame first, then its neighbours", () => {
    const r = rig();
    r.loader.set(10);
    expect(r.asked).toEqual(["f10", "f11"]);
  });
  it("never has more than the bound in flight", async () => {
    const r = rig();
    r.loader.set(10);
    expect(r.pending.size).toBe(2);
    await r.give(10);
    expect(r.pending.size).toBe(2);
    expect(r.asked.slice(0, 3)).toEqual(["f10", "f11", "f9"]);
  });
  it("goes ahead of the travel first", () => {
    const up = rig({ maxInflight: 50, radius: 3 });
    up.loader.set(10);
    up.loader.set(30);
    expect(up.asked.slice(7, 9)).toEqual(["f30", "f31"]);
    const down = rig({ maxInflight: 50, radius: 3 });
    down.loader.set(50);
    down.loader.set(40);
    expect(down.asked.slice(7, 9)).toEqual(["f40", "f39"]);
  });
  it("keeps at most maxLive pictures and releases the farthest", async () => {
    const r = rig({ maxInflight: 20, maxLive: 5, radius: 6 });
    r.loader.set(10);
    for (const i of [10, 11, 9, 12, 8, 13, 7]) await r.give(i);
    expect(r.loader.stats().live).toBeLessThanOrEqual(5);
    expect(r.released.length).toBeGreaterThan(0);
    expect(r.loader.best(10)!.index).toBe(10);
  });
  it("drops an answer that arrives after a jump", async () => {
    const r = rig({ maxInflight: 2, maxLive: 6 });
    r.loader.set(10);
    r.loader.set(90);
    await r.give(10);
    expect(r.loader.best(10)).toBeNull();
    expect(r.released).toEqual([{ n: 10 }]);
    expect(r.asked).toContain("f90");
  });
  it("shows the nearest picture it has while the right one loads", async () => {
    const r = rig();
    r.loader.set(10);
    expect(r.loader.best(10)).toBeNull();
    await r.give(11);
    expect(r.loader.best(10)!.index).toBe(11);
  });
  it("retries a failed frame a limited number of times", async () => {
    const r = rig({ retries: 1, maxInflight: 1, radius: 0 });
    r.loader.set(5);
    await r.fail(5);
    expect(r.timers.length).toBeGreaterThan(0);
    r.clock.t += 250;
    r.timers.forEach((t) => t());
    expect(r.asked.filter((u) => u === "f5")).toHaveLength(2);
    await r.fail(5);
    r.clock.t += 5000;
    r.timers.forEach((t) => t());
    expect(r.asked.filter((u) => u === "f5")).toHaveLength(2);
    expect(r.loader.stats().gone).toBe(1);
  });
  it("stays inside the film at both ends", () => {
    const r = rig({ maxInflight: 50, radius: 3 });
    r.loader.set(-5);
    expect(r.asked.every((u) => Number(u.slice(1)) >= 0)).toBe(true);
    r.loader.set(500);
    expect(r.asked).toContain("f99");
    expect(r.asked).not.toContain("f100");
  });
  it("lets go of everything when disposed", async () => {
    const r = rig();
    r.loader.set(3);
    await r.give(3);
    r.loader.dispose();
    expect(r.released).toEqual([{ n: 3 }]);
    expect(r.loader.stats().live).toBe(0);
  });
});
