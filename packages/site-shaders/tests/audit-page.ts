// A small stand-in page: one box, one WebGL canvas, a frame queue, and
// the events an effect listens for.
import { vi } from "vitest";

type Fn = (...a: unknown[]) => void;

export function fakePage(o: { compiles?: boolean } = {}) {
  const frames = new Map<number, Fn>();
  const canvases: unknown[] = [];
  let next = 0, lost = 0, seen: Fn = () => {}, motion: Fn = () => {};
  let visible: Fn = () => {};
  const media = { matches: false,
    addEventListener: (_t: string, f: Fn) => { motion = f; },
    removeEventListener: () => {} };
  const gl = new Proxy({} as Record<string, unknown>, {
    get: (_t, k: string) => {
      if (k === "getExtension")
        return () => ({ loseContext: () => { lost++; } });
      if (k === "getShaderParameter")
        return () => o.compiles !== false;
      if (k === "getProgramParameter") return () => true;
      if (k === "canvas") return canvas;
      return () => ({});
    } });
  const canvas = { width: 0, height: 0, style: {},
    getContext: () => gl, setAttribute: () => {},
    remove: () => { canvases.length = 0; } };
  const box = { clientWidth: 100, clientHeight: 100,
    style: {} as Record<string, string>,
    setAttribute: () => {}, removeAttribute: () => {},
    addEventListener: () => {}, removeEventListener: () => {},
    appendChild: (c: unknown) => canvases.push(c),
    querySelector: () => canvases[0] ?? null };
  const doc = { hidden: false, createElement: () => canvas,
    getElementById: () => box, removeEventListener: () => {},
    addEventListener: (_t: string, f: Fn) => { visible = f; } };
  const install = (): void => {
    const Io = class {
      constructor(f: Fn) { seen = f; }
      observe() {} disconnect() {}
    };
    for (const [k, v] of Object.entries({ document: doc,
      window: { matchMedia: () => media, IntersectionObserver: Io },
      IntersectionObserver: Io, matchMedia: () => media,
      navigator: { hardwareConcurrency: 8 }, devicePixelRatio: 1,
      scrollY: 0, innerHeight: 100,
      requestAnimationFrame: (f: Fn) => {
        frames.set(++next, f); return next;
      },
      cancelAnimationFrame: (id: number) => { frames.delete(id); } }))
      vi.stubGlobal(k, v);
  };
  return { box, install,
    queued: () => frames.size,
    lost: () => lost,
    canvases: () => canvases.length,
    step: (ms: number) => {
      const all = [...frames.values()];
      frames.clear();
      all.forEach((f) => f(ms));
    },
    reduceMotion: () => { media.matches = true; motion(); },
    scrollBackIntoView: () => seen([{ isIntersecting: true }]),
    showTab: () => visible() };
}
