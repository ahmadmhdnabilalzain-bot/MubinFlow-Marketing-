// The sheet is drawn by the processor, so a slow device gets a smaller
// picture and then a still one; a reduced-motion request made while it
// runs stops it.
import { afterEach, describe, expect, it, vi } from "vitest";
import { mountCloth } from "../src/mount";
import { banner } from "./helpers";

afterEach(() => vi.unstubAllGlobals());

function page(frameMs: number) {
  const frames = new Map<number, (t: number) => void>();
  let next = 0, clock = 0, turn: () => void = () => {};
  const drawn: number[] = [];
  const ctx = (c: { width: number }) => ({
    putImageData: () => { drawn.push(c.width); }, drawImage: () => {} });
  const el = () => {
    const c = { width: 0, height: 0, addEventListener: () => {},
      removeEventListener: () => {}, getContext: () => ctx(c) };
    return c;
  };
  const media = { matches: false, removeEventListener: () => {},
    addEventListener: (_t: string, f: () => void) => { turn = f; } };
  for (const [k, v] of Object.entries({ matchMedia: () => media,
    document: { createElement: el },
    ImageData: class { constructor(public data: unknown) {} },
    performance: { now: () => (clock += frameMs / 2) },
    requestAnimationFrame: (f: (t: number) => void) => {
      frames.set(++next, f); return next;
    },
    cancelAnimationFrame: (n: number) => { frames.delete(n); } }))
    vi.stubGlobal(k, v);
  const step = (n: number) => {
    for (let i = 0; i < n; i++) {
      const all = [...frames.values()];
      frames.clear();
      all.forEach((f) => f(i * 16));
    }
  };
  const reduce = () => { media.matches = true; turn(); };
  return { canvas: el(), drawn, step, reduce, queued: () => frames.size };
}
const mount = (p: ReturnType<typeof page>) => mountCloth(p.canvas as never,
  banner(), { cloth: { cols: 5, rows: 4, width: 40, height: 30,
    pins: "top" }, warm: 0.1 });

describe("a sheet on a slow device", () => {
  it("keeps the full picture while frames are quick", () => {
    const p = page(4);
    const layer = mount(p);
    p.step(40);
    expect(new Set(p.drawn)).toEqual(new Set([48]));
    expect(layer.mode).toBe("live");
  });
  it("draws smaller, then stands still, when frames are slow", () => {
    const p = page(200);
    const layer = mount(p);
    p.step(12);
    expect(p.drawn.at(-1)).toBeLessThan(48);
    expect(p.canvas.width).toBe(48);
    p.step(60);
    expect(layer.mode).toBe("still");
    expect(p.queued()).toBe(0);
  });
  it("stops when reduced motion is asked for", () => {
    const p = page(4);
    const layer = mount(p);
    p.reduce();
    expect(p.queued()).toBe(0);
    expect(layer.mode).toBe("still");
  });
});
