import { createRequire } from "node:module";
import { afterEach, describe, expect, it, vi } from "vitest";

const req = createRequire(import.meta.url);
const scrub = req("../src/runtime/scrub.cjs");
const { createLoader } = req("../src/runtime/frames.cjs");

const cfg = { maxLive: 6, sets: [{ base: "f/", count: 100, total: 100,
  sectionVh: 400, names: Array.from({ length: 100 }, (_, i) => `${i}`),
  stops: [{ id: "a", start: 0, len: 100, from: 0, to: 99 }] }] };

/** A page that records every canvas resize and every frame asked for. */
function rig(touch: boolean) {
  const widths: number[] = [];
  const asked: number[] = [];
  const on: Record<string, Array<() => void>> = {};
  const view = { w: 390, h: 800 };
  const top = { v: 0 };
  const canvas = { clientWidth: 390, clientHeight: 800, height: 0,
    set width(v: number) { widths.push(v); },
    get width() { return 0; },
    getContext: () => ({ drawImage() {} }) };
  const sec = { style: {}, classList: { add() {} },
    querySelector: () => canvas, querySelectorAll: () => [],
    getBoundingClientRect: () => ({ top: top.v, height: 3000 }) };
  const win = { devicePixelRatio: 2,
    get innerWidth() { return view.w; },
    get innerHeight() { return view.h; },
    matchMedia: (q: string) => ({ matches: touch && q === "(hover: none)" }),
    addEventListener: (n: string, f: () => void) => (on[n] ??= []).push(f),
    requestAnimationFrame: (f: () => void) => f() };
  scrub.createLoader = (o: object) => {
    const l = createLoader(o);
    return { ...l, set: (i: number) => { asked.push(i); l.set(i); } };
  };
  scrub.start(win, { querySelector: () => sec }, cfg);
  const fire = (n: string) => on[n]!.forEach((f) => f());
  return { widths, asked, view, top, fire };
}

afterEach(() => vi.unstubAllGlobals());
vi.stubGlobal("Image", class { set src(_: string) {} });

describe("the page script on a resize", () => {
  it("ignores a height-only resize on a touch screen", () => {
    vi.stubGlobal("Image", class { set src(_: string) {} });
    const r = rig(true);
    expect(r.widths).toHaveLength(1);
    r.view.h = 900;
    r.fire("resize");
    expect(r.widths).toHaveLength(1);
  });
  it("keeps the scroll progress when the address bar moves", () => {
    vi.stubGlobal("Image", class { set src(_: string) {} });
    const r = rig(true);
    r.top.v = -1100;
    r.fire("scroll");
    const before = r.asked[r.asked.length - 1];
    r.view.h = 900;
    r.fire("resize");
    r.fire("scroll");
    expect(r.asked[r.asked.length - 1]).toBe(before);
    expect(before).toBe(50);
  });
  it("redraws when the width changes, as on a turned phone", () => {
    vi.stubGlobal("Image", class { set src(_: string) {} });
    const r = rig(true);
    r.view.w = 844;
    r.view.h = 390;
    r.fire("resize");
    expect(r.widths).toHaveLength(2);
  });
  it("redraws on any resize with a mouse", () => {
    vi.stubGlobal("Image", class { set src(_: string) {} });
    const r = rig(false);
    r.view.h = 900;
    r.fire("resize");
    expect(r.widths).toHaveLength(2);
  });
});
