// Resource and loop rules for the liquid mount, proved with a fake
// DOM and a fake WebGL2 so no browser is needed (review: capc-gl).
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Env } from "../../capabilities";
import { mountBgLiquid } from "./index";

const ENV: Env = { reducedMotion: false, coarsePointer: false,
  saveData: false, webgl: true, lowMemory: false, width: 1440, dpr: 1 };

type L = (e: unknown) => void;
class El {
  listeners = new Map<string, L[]>(); style: Record<string, string> = {};
  children: El[] = []; width = 0; height = 0; clientWidth = 600;
  clientHeight = 400; removed = false; gl: unknown = null;
  constructor(public tag: string, public doc: Doc) {}
  setAttribute() {}
  addEventListener(t: string, f: L) {
    this.listeners.set(t, [...(this.listeners.get(t) ?? []), f]);
  }
  removeEventListener(t: string, f: L) {
    this.listeners.set(t, (this.listeners.get(t) ?? []).filter((x) => x !== f));
  }
  fire(t: string, e: unknown = {}) {
    for (const f of this.listeners.get(t) ?? []) f(e);
  }
  appendChild(c: El) { this.children.push(c); return c; }
  remove() { this.removed = true; }
  getBoundingClientRect() {
    return { left: 0, top: 0, width: 600, height: 400 };
  }
  getContext(kind: string) {
    if (kind === "2d") return { putImageData: () => undefined };
    if (kind !== "webgl2") return null;
    return (this.gl ??= this.doc.makeGl());
  }
  get ownerDocument() { return this.doc; }
}
class Doc {
  listeners = new Map<string, L[]>();
  addEventListener(t: string, f: L) {
    this.listeners.set(t, [...(this.listeners.get(t) ?? []), f]);
  }
  removeEventListener(t: string, f: L) {
    this.listeners.set(t, (this.listeners.get(t) ?? []).filter((x) => x !== f));
  }
  fire(t: string) { for (const f of this.listeners.get(t) ?? []) f({}); }
  hidden = false; canvases: El[] = []; contexts: { lost: number }[] = [];
  createElement(tag: string) {
    const e = new El(tag, this); if (tag === "canvas") this.canvases.push(e);
    return e;
  }
  makeGl() {
    const state = { lost: 0 }; this.contexts.push(state);
    const ext = { loseContext: () => { state.lost++; } };
    return new Proxy({}, { get: (_t, k: string) => {
      if (k === "getExtension") return (n: string) =>
        n === "WEBGL_lose_context" ? ext : null;
      if (k === "getShaderParameter" || k === "getProgramParameter") {
        return () => true;
      }
      if (k === "isContextLost") return () => state.lost > 0;
      return /^[A-Z0-9_]+$/.test(k) ? 1 : () => ({});
    } });
  }
}

let raf: ((t: number) => void)[] = [];
let io: { cb: (e: { isIntersecting: boolean }[]) => void }[] = [];
beforeEach(() => {
  raf = []; io = [];
  vi.stubGlobal("requestAnimationFrame", (f: (t: number) => void) =>
    raf.push(f));
  vi.stubGlobal("cancelAnimationFrame", () => { raf = []; });
  vi.stubGlobal("ImageData", class { constructor(public data: unknown,
    public width: number, public height: number) {} });
  vi.stubGlobal("IntersectionObserver", class {
    constructor(cb: never) { io.push({ cb }); }
    observe() {} disconnect() {}
  });
});
afterEach(() => vi.unstubAllGlobals());

const host = (doc: Doc) => doc.createElement("div");
const run = (n = 1) => { for (let i = 0; i < n; i++) raf.shift()?.(i * 16); };

describe("WebGL context use", () => {
  it("opens one context for a live mount, not a probe plus a second", () => {
    const doc = new Doc();
    mountBgLiquid(host(doc) as never, ENV, { kind: "ferro" });
    expect(doc.contexts.length).toBe(1);
  });
  it("gives the context back when the mount stops", () => {
    const doc = new Doc();
    const h = mountBgLiquid(host(doc) as never, ENV, { kind: "ferro" });
    h.stop();
    expect(doc.contexts[0]!.lost).toBe(1);
  });
  it("gives back the probe context when it settles for the poster", () => {
    const doc = new Doc();
    mountBgLiquid(host(doc) as never, { ...ENV, reducedMotion: true },
      { kind: "ferro" });
    expect(doc.contexts.every((c) => c.lost === 1)).toBe(true);
  });
  it("mount and stop twenty times leaves no live context", () => {
    const doc = new Doc();
    for (let i = 0; i < 20; i++) {
      mountBgLiquid(host(doc) as never, ENV, { kind: "ferro" }).stop();
    }
    expect(doc.contexts.filter((c) => c.lost === 0).length).toBe(0);
  });
});

describe("context loss", () => {
  it("is prevented and falls back to the poster, with no more frames", () => {
    const doc = new Doc();
    const h = mountBgLiquid(host(doc) as never, ENV, { kind: "ferro" });
    const live = h.canvas as unknown as El;
    run(2);
    const frames = h.frames();
    const prevent = vi.fn();
    live.fire("webglcontextlost", { preventDefault: prevent });
    expect(prevent).toHaveBeenCalled();
    expect(h.plan).toMatchObject({ mode: "fallback", reason: "context lost" });
    expect(h.canvas as unknown).not.toBe(live);
    expect(raf.length).toBe(0);
    run(3);
    expect(h.frames()).toBe(frames);
    h.stop();   // safe after a loss
  });
});

describe("the frame loop", () => {
  it("starts again when a hidden tab becomes visible", () => {
    const doc = new Doc();
    const h = mountBgLiquid(host(doc) as never, ENV, { kind: "ferro" });
    doc.hidden = true; run(1);         // last frame lands as the tab hides
    expect(raf.length).toBe(0);
    doc.hidden = false;
    doc.fire("visibilitychange");
    expect(raf.length).toBe(1);
    h.stop();
  });
  it("pauses off screen and resumes on screen", () => {
    const doc = new Doc();
    const h = mountBgLiquid(host(doc) as never, ENV, { kind: "ferro" });
    io[0]!.cb([{ isIntersecting: false }]); run(1);
    expect(raf.length).toBe(0);
    io[0]!.cb([{ isIntersecting: true }]);
    expect(raf.length).toBe(1);
    h.stop();
  });
});
