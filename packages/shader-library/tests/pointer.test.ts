import { describe, expect, it } from "vitest";
import { createPointerFeed, HOLD_TOUCH_MS, marketingPointerPoint }
  from "../src/index";
import { marketingRenderer } from "../src/render";
import { marketingShaderById } from "../src/shaders";
import { marketingShaderDefaults, marketingShaderSchema }
  from "../src/schema";
import { marketingFragment } from "../src/glsl";

type Fn = (e: never) => void;
const host = () => {
  const on = new Map<string, Fn>();
  return { on, addEventListener: (t: string, f: Fn) => on.set(t, f),
    removeEventListener: (t: string) => on.delete(t),
    fire: (t: string, e: object) => on.get(t)?.(e as never) };
};
const RECT = () => ({ left: 0, top: 0, width: 200, height: 100 });
const ev = (x: number, y: number, pointerType = "mouse") =>
  ({ clientX: x, clientY: y, pointerType });
const settle = (f: ReturnType<typeof createPointerFeed>, from: number,
  ms: number) => { let s = f.sample(from);
  for (let t = from; t <= from + ms; t += 16) s = f.sample(t); return s; };

describe("pointer feed", () => {
  it("is still until an event comes", () => {
    const f = createPointerFeed(host() as never, RECT, "follow");
    expect(f.sample(0).k).toBe(0);
    expect(settle(f, 16, 500).k).toBe(0);
  });
  it("a move leans toward the pointer and tracks its place", () => {
    const h = host();
    const f = createPointerFeed(h as never, RECT, "follow");
    f.sample(0);
    h.fire("pointermove", ev(150, 25));
    const s = settle(f, 16, 1500);
    expect(s.k).toBeGreaterThan(0.95);
    expect(s.x).toBeCloseTo(0.75, 2);
    expect(s.y).toBeCloseTo(0.25, 2);
  });
  it("follow lets go on leave; hold keeps the last place", () => {
    const run = (mode: "follow" | "hold") => {
      const h = host();
      const f = createPointerFeed(h as never, RECT, mode);
      f.sample(0);
      h.fire("pointermove", ev(40, 50));
      settle(f, 16, 800);
      h.fire("pointerleave", ev(0, 0));
      return settle(f, 1000, 2000);
    };
    expect(run("follow").k).toBe(0);
    expect(run("hold").k).toBeGreaterThan(0.95);
    expect(run("hold").x).toBeCloseTo(0.2, 2);
  });
  it("a touch tap leans for 1.6 s, then lets go (even in hold)", () => {
    const h = host();
    const f = createPointerFeed(h as never, RECT, "hold");
    f.sample(0);
    h.fire("pointerdown", ev(100, 50, "touch"));
    expect(settle(f, 16, 800).k).toBeGreaterThan(0.9);
    const during = f.sample(16 + HOLD_TOUCH_MS - 200).k;
    expect(during).toBeGreaterThan(0.9);
    expect(settle(f, 16 + HOLD_TOUCH_MS, 2500).k).toBe(0);
  });
  it("dispose takes the listeners away", () => {
    const h = host();
    createPointerFeed(h as never, RECT, "follow").dispose();
    expect(h.on.size).toBe(0);
  });
});

describe("pointer in the shader's own space", () => {
  it("the centre is the origin and the right edge is the aspect", () => {
    expect(marketingPointerPoint(0.5, 0.5, 200, 100, 1)).toEqual([0, 0]);
    expect(marketingPointerPoint(1, 0, 200, 100, 1)).toEqual([2, 1]);
    expect(marketingPointerPoint(0, 1, 200, 100, 2)).toEqual([-1, -0.5]);
  });
  it("the fragment shader declares the pointer uniform", () => {
    expect(marketingFragment("")).toMatch(/uniform vec3 u_p;/);
  });
});

/** A WebGL2 stand-in that records the pointer uniform it is given. */
function fakeGl() {
  const calls: number[][] = [];
  const gl: any = new Proxy({ canvas: { width: 200, height: 100 },
    COMPILE_STATUS: 1, LINK_STATUS: 2, getParameter: () => null,
    getShaderParameter: () => true, getProgramParameter: () => true,
    getUniformLocation: (_p: unknown, n: string) => n,
    uniform3f: (n: string, ...v: number[]) => { if (n === "u_p")
      calls.push(v); } }, { get: (t: any, k) => k in t ? t[k]
    : () => ({}) });
  return { gl, calls };
}

describe("the renderer sends the pointer", () => {
  const def = marketingShaderById("curtain-aurora");
  const s = marketingShaderDefaults(marketingShaderSchema(def));
  it("sends zero strength with no pointer, and the place with one", () => {
    const { gl, calls } = fakeGl();
    const r = marketingRenderer(gl, def);
    r.draw(0, s);
    r.draw(0, s, { x: 0.25, y: 0.5, k: 1 });
    r.draw(0, s, { x: 0.75, y: 0.5, k: 1 });
    expect(calls[0]).toEqual([0, 0, 0]);
    expect(calls[1]![2]).toBe(1);
    expect(calls[1]![0]).toBeLessThan(calls[2]![0]!);
  });
});
