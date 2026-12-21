// Resource and loop rules of the retro mount, with a fake page and a
// fake WebGL2 (review: capc-gl).
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Env } from "../../capabilities";
import { mountBgRetro } from "./index";

const ENV: Env = { reducedMotion: false, coarsePointer: false,
  saveData: false, webgl: true, lowMemory: false, width: 1440, dpr: 1 };

type L = (e: unknown) => void;
class Target {
  listeners = new Map<string, L[]>();
  addEventListener(t: string, f: L) {
    this.listeners.set(t, [...(this.listeners.get(t) ?? []), f]);
  }
  removeEventListener(t: string, f: L) {
    this.listeners.set(t, (this.listeners.get(t) ?? []).filter((x) => x !== f));
  }
  fire(t: string, e: unknown = {}) {
    for (const f of this.listeners.get(t) ?? []) f(e);
  }
}
class El extends Target {
  style: Record<string, string> = {}; removed = false; width = 0;
  height = 0; clientWidth = 600; clientHeight = 400; gl: unknown = null;
  constructor(public doc: Doc) { super(); }
  setAttribute() {}
  appendChild(c: El) { return c; }
  remove() { this.removed = true; }
  getContext() { return (this.gl ??= this.doc.makeGl()); }
}
class Doc extends Target {
  hidden = false; contexts: { lost: number }[] = [];
  createElement() { return new El(this); }
  makeGl() {
    const state = { lost: 0 }; this.contexts.push(state);
    const ext = { loseContext: () => { state.lost++; } };
    return new Proxy({}, { get: (_t, k: string) => {
      if (k === "getExtension") return () => ext;
      if (k === "getShaderParameter" || k === "getProgramParameter") {
        return () => true;
      }
      return /^[A-Z0-9_]+$/.test(k) ? 1 : () => ({});
    } });
  }
}

let raf: ((t: number) => void)[] = [];
let io: ((e: { isIntersecting: boolean }[]) => void)[] = [];
beforeEach(() => {
  raf = []; io = [];
  vi.stubGlobal("requestAnimationFrame", (f: (t: number) => void) =>
    raf.push(f));
  vi.stubGlobal("cancelAnimationFrame", () => { raf = []; });
  vi.stubGlobal("IntersectionObserver", class {
    constructor(cb: never) { io.push(cb); } observe() {} disconnect() {}
  });
});
afterEach(() => vi.unstubAllGlobals());

const mount = (doc: Doc, env = ENV) => {
  const host = new El(doc) as unknown as HTMLElement & El;
  (host as unknown as { ownerDocument: Doc }).ownerDocument = doc;
  return { host, m: mountBgRetro(host, env, { kind: "crt" })! };
};
const run = (n = 1) => { for (let i = 0; i < n; i++) raf.shift()?.(i * 16); };

describe("retro mount", () => {
  it("gives the context back when disposed", () => {
    const doc = new Doc(); const { m } = mount(doc);
    run(2); m.dispose();
    expect(doc.contexts.map((c) => c.lost)).toEqual([1]);
  });
  it("on a lost context stops, and the page keeps its gradient", () => {
    const doc = new Doc(); const { host, m } = mount(doc);
    run(2);
    const frames = m.frames, prevent = vi.fn();
    (m.canvas as unknown as El).fire("webglcontextlost",
      { preventDefault: prevent });
    expect(prevent).toHaveBeenCalled();
    expect((m.canvas as unknown as El).removed).toBe(true);
    expect(m.mode).toBe("still");
    expect(raf.length).toBe(0);
    run(2);
    expect(m.frames).toBe(frames);
    expect(host.style["background"]).toContain("linear-gradient");
    expect(() => m.dispose()).not.toThrow();
  });
  it("draws nothing off screen and starts again on screen", () => {
    const doc = new Doc(); const { m } = mount(doc);
    run(1);
    io[0]!([{ isIntersecting: false }]); run(1);
    expect(raf.length).toBe(0);
    const n = m.frames;
    io[0]!([{ isIntersecting: true }]);
    expect(raf.length).toBe(1);
    run(1);
    expect(m.frames).toBe(n + 1);
    m.dispose();
  });
});
