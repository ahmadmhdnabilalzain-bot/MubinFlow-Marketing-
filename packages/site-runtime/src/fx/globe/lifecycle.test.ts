// The globe's frame loop, proved with a fake page (review: capc-gl):
// off screen or in a hidden tab it asks for no frames at all, and it
// leaves nothing running after dispose.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Env } from "../../capabilities";
import { mountGlobe } from "./index";

const ENV: Env = { reducedMotion: false, coarsePointer: false,
  saveData: false, webgl: true, lowMemory: false, width: 1440, dpr: 1 };

type Cb = (e: unknown) => void;
let raf: ((t: number) => void)[] = [];
let io: Cb[] = [], ro: Cb[] = [], disconnected = 0;
const docListeners = new Map<string, (() => void)[]>();
const doc = { hidden: false,
  addEventListener: (t: string, f: () => void) =>
    docListeners.set(t, [...(docListeners.get(t) ?? []), f]),
  removeEventListener: (t: string, f: () => void) =>
    docListeners.set(t, (docListeners.get(t) ?? []).filter((x) => x !== f)),
  createElement: () => ({ style: { cssText: "" }, width: 0, height: 0,
    getContext: () => new Proxy({}, { get: (t: Record<string, unknown>,
      k: string) => k in t ? t[k] : () => ({ width: 10 }),
    set: (t: Record<string, unknown>, k: string, v: unknown) => {
      t[k] = v; return true; } }) }) };
const makeEl = () => ({ dataset: {} as Record<string, string>,
  clientWidth: 800, clientHeight: 500, innerHTML: "", ownerDocument: doc,
  setAttribute: () => undefined, replaceChildren: () => undefined });

beforeEach(() => {
  raf = []; io = []; ro = []; disconnected = 0; doc.hidden = false;
  docListeners.clear();
  vi.stubGlobal("requestAnimationFrame", (f: (t: number) => void) =>
    raf.push(f));
  vi.stubGlobal("cancelAnimationFrame", () => { raf = []; });
  vi.stubGlobal("ResizeObserver", class {
    constructor(cb: Cb) { ro.push(cb); } observe() {}
    disconnect() { disconnected++; } });
  vi.stubGlobal("IntersectionObserver", class {
    constructor(cb: Cb) { io.push(cb); } observe() {}
    disconnect() { disconnected++; } });
});
afterEach(() => vi.unstubAllGlobals());
const frame = (t: number) => raf.shift()?.(t);

describe("globe frame loop", () => {
  it("draws while on screen", () => {
    const h = mountGlobe(makeEl() as never, ENV);
    frame(0); frame(16);
    expect(h.frames()).toBe(2);
    h.dispose();
  });
  it("asks for no frames while off screen, and resumes", () => {
    const h = mountGlobe(makeEl() as never, ENV);
    frame(0);
    io[0]!([{ isIntersecting: false }]);
    frame(16);
    expect(raf.length).toBe(0);
    const n = h.frames();
    io[0]!([{ isIntersecting: true }]);
    expect(raf.length).toBe(1);
    frame(32);
    expect(h.frames()).toBe(n + 1);
    h.dispose();
  });
  it("asks for no frames in a hidden tab, and resumes when it shows", () => {
    const h = mountGlobe(makeEl() as never, ENV);
    frame(0);
    doc.hidden = true; frame(16);
    expect(raf.length).toBe(0);
    doc.hidden = false;
    for (const f of docListeners.get("visibilitychange") ?? []) f();
    expect(raf.length).toBe(1);
    h.dispose();
  });
  it("lets go of everything on dispose, and never draws again", () => {
    const h = mountGlobe(makeEl() as never, ENV);
    frame(0);
    h.dispose();
    expect(disconnected).toBe(2);
    expect(raf.length).toBe(0);
    expect((docListeners.get("visibilitychange") ?? []).length).toBe(0);
  });
  it("still works where the page has no observers", () => {
    vi.stubGlobal("ResizeObserver", undefined);
    vi.stubGlobal("IntersectionObserver", undefined);
    const h = mountGlobe(makeEl() as never, ENV);
    frame(0);
    expect(h.frames()).toBe(1);
    expect(() => h.dispose()).not.toThrow();
  });
});
