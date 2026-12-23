// Right to left, browsers without roundRect, the loop that stops, and a
// visitor who asks for less motion while the page is open.
import { afterEach, describe, expect, it, vi } from "vitest";
import { tag } from "../src/draw";
import { marketingCursorById, marketingCursorDefaults,
  marketingCursorSchema } from "../src/index";
import { marketingMountCursorDef } from "../src/runtime";
import type { MarketingCursorDef, MarketingFrame } from "../src/types";

afterEach(() => vi.unstubAllGlobals());

const frame = (o: Partial<MarketingFrame> = {}): MarketingFrame => ({
  t: 0, dt: 1 / 60, w: 400, h: 200, x: 10, y: 10, vx: 0, vy: 0, speed: 0,
  inside: true, down: false, held: 0, clicks: [], hover: null, ...o });
const painter = (calls: [string, ...unknown[]][], omit: string[] = []) =>
  new Proxy({ measureText: () => ({ width: 10 }),
    getTransform: () => ({ a: 1 }) } as Record<string, unknown>, {
    get: (t, k: string) => omit.includes(k) ? undefined : t[k]
      ?? ((...a: unknown[]) => { calls.push([k, ...a]); }),
    set: () => true });

function page(reduce = { on: false, tell: () => {} }) {
  const attrs = new Map<string, string>();
  const removed: string[] = [];
  const cv = { style: {}, width: 0, height: 0,
    setAttribute: (k: string, v: string) => { attrs.set(k, v); },
    remove: () => removed.push("canvas"), getContext: () => painter([]) };
  const stage = { style: { cursor: "", position: "" }, append: () => {},
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 9,
      height: 9 }),
    addEventListener: () => {}, removeEventListener: () => {} };
  vi.stubGlobal("document", { hidden: false, createElement: () => cv,
    addEventListener: () => {}, removeEventListener: () => {} });
  vi.stubGlobal("getComputedStyle", () => ({ position: "static" }));
  vi.stubGlobal("requestAnimationFrame", () => 1);
  vi.stubGlobal("cancelAnimationFrame", () => {});
  const q = { get matches() { return reduce.on; },
    addEventListener: (_: string, f: () => void) => { reduce.tell = f; },
    removeEventListener: () => {} };
  vi.stubGlobal("matchMedia", (s: string) =>
    s.includes("reduced-motion") ? q : { matches: false });
  return { attrs, removed, stage, reduce };
}
const PLAIN: MarketingCursorDef = { id: "t", name: "T", kind: "pointer",
  about: "t", colours: ["#000000", "#111111", "#222222"], extras: [],
  create: () => ({ draw: () => {} }) };
const HINTS = { hardwareConcurrency: 8 };

describe("the canvas over an Arabic page", () => {
  it("lays its labels out left to right from their start", () => {
    const p = page();
    marketingMountCursorDef(p.stage as never, PLAIN, { hints: HINTS });
    expect(p.attrs.get("dir")).toBe("ltr");
  });
  it("gives the stage its position back when stopped", () => {
    const p = page();
    marketingMountCursorDef(p.stage as never, PLAIN,
      { hints: HINTS }).stop();
    expect(p.stage.style.position).toBe("");
  });
});

describe("less motion asked for while the page is open", () => {
  it("takes the cursor away", () => {
    const p = page();
    const m = marketingMountCursorDef(p.stage as never, PLAIN);
    expect(m.mode).toBe("live");
    p.reduce.on = true; p.reduce.tell();
    expect([m.mode, m.reason]).toEqual(["off", "reduced-motion"]);
    expect(p.removed).toEqual(["canvas"]);
  });
});

describe("a browser without roundRect", () => {
  it("still draws the label", () => {
    const calls: [string, ...unknown[]][] = [];
    tag(painter(calls, ["roundRect"]) as never, "x 1", 0, 0, "#000", "#fff");
    expect(calls.map((c) => c[0])).toContain("rect");
    expect(calls.map((c) => c[0])).toContain("fillText");
  });
});

const make = (id: string, extra: object = {}) =>
  marketingCursorById(id).create({ s: { ...marketingCursorDefaults(
    marketingCursorSchema(id)), ...extra }, w: 400, h: 200, seed: 1 });

describe("the text tape in Arabic", () => {
  it("prints whole words so the letters stay joined", () => {
    const inst = make("text-flag", { words: "مرحبا بكم" });
    for (let i = 0; i < 6; i++)
      inst.step!(frame({ x: 10 + i * 40, t: i / 60 }));
    const calls: [string, ...unknown[]][] = [];
    inst.draw(painter(calls) as never, frame({ t: 0.1 }));
    const drawn = calls.filter((c) => c[0] === "fillText").map((c) => c[1]);
    expect(drawn.length).toBeGreaterThan(1);
    for (const w of drawn) expect(["مرحبا", "بكم"]).toContain(w);
  });
});

describe("a cursor with nothing left to show", () => {
  it("lets the glass trail rest once the pointer has left", () => {
    const el = () => ({ style: {}, setAttribute: () => {}, remove: () => {},
      width: 0, height: 0, toDataURL: () => "", getContext: () => ({
        createImageData: (w: number) => ({ data: new Uint8ClampedArray(
          w * w * 4) }), putImageData: () => {} }) });
    vi.stubGlobal("document", { createElement: el, createElementNS: el });
    vi.stubGlobal("CSS", { supports: () => false });
    const inst = marketingCursorById("liquid-glass-trail").create({
      s: marketingCursorDefaults(marketingCursorSchema("liquid-glass-trail")),
      w: 400, h: 200, seed: 1, stage: { append: () => {} } as never });
    inst.step!(frame());
    inst.step!(frame({ inside: false }));
    expect(inst.alive!()).toBe(false);
  });
  it("lets the weight wave rest once the headline is light again", () => {
    const span = () => ({ style: {}, textContent: "",
      getBoundingClientRect: () => ({ left: 0, top: 0, width: 10,
        height: 10 }) });
    const host = { textContent: "Hi", innerHTML: "Hi", append: () => {},
      getAttribute: () => null, setAttribute: () => {},
      removeAttribute: () => {} };
    vi.stubGlobal("document", { createElement: span });
    const stage = { querySelector: () => host, getBoundingClientRect:
      () => ({ left: 0, top: 0 }) };
    const inst = marketingCursorById("variable-type").create({
      s: marketingCursorDefaults(marketingCursorSchema("variable-type")),
      w: 400, h: 200, seed: 1, stage: stage as never });
    inst.step!(frame());
    expect(inst.alive!()).toBe(true);
    for (let i = 0; i < 200; i++) inst.step!(frame({ inside: false }));
    expect(inst.alive!()).toBe(false);
  });
});

describe("every cursor on a browser without roundRect", () => {
  it("draws without it", () => {
    vi.stubGlobal("Path2D", class { rect() {} });
    const inst = marketingCursorById("peepers").create({ s: {
      ...marketingCursorDefaults(marketingCursorSchema("peepers")) },
    w: 400, h: 200, seed: 1 });
    inst.step!(frame());
    expect(() => inst.draw(painter([], ["roundRect"]) as never, frame()))
      .not.toThrow();
  });
});
