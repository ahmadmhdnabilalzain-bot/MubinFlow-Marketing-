// The relight's page budget: pixel ratio capped at 2, and no animation
// while the picture is off screen or the tab is hidden.
import { afterEach, describe, expect, it, vi } from "vitest";
import { backingSize } from "../src/budget";
import { trackPointer, type Relight } from "../src/mount";

afterEach(() => vi.unstubAllGlobals());
const image = { width: 512, height: 384 };

describe("backingSize", () => {
  it("never passes a pixel ratio of 2", () => {
    vi.stubGlobal("devicePixelRatio", 3);
    expect(backingSize(image, { width: 128, height: 96 }))
      .toEqual({ width: 256, height: 192 });
  });
  it("holds a pixel ratio below 1 at 1", () => {
    vi.stubGlobal("devicePixelRatio", 0.5);
    expect(backingSize(image, { width: 128, height: 96 }))
      .toEqual({ width: 128, height: 96 });
  });
  it("never grows past the picture, and keeps it when unmeasured", () => {
    vi.stubGlobal("devicePixelRatio", 2);
    expect(backingSize(image, { width: 900, height: 900 }))
      .toEqual(image);
    expect(backingSize(image, { width: 0, height: 0 })).toEqual(image);
  });
});

function page() {
  const frames = new Map<number, () => void>();
  const on: Record<string, (e?: unknown) => void> = {};
  let see: (e: { isIntersecting: boolean }[]) => void = () => undefined;
  const doc = { hidden: false,
    addEventListener: (n: string, f: () => void) => { on[n] = f; },
    removeEventListener: (n: string) => { delete on[n]; } };
  let next = 0;
  vi.stubGlobal("document", doc);
  vi.stubGlobal("IntersectionObserver", class {
    constructor(f: typeof see) { see = f; }
    observe() {}
    disconnect() {}
  });
  vi.stubGlobal("requestAnimationFrame", (f: () => void) => {
    frames.set(++next, f); return next;
  });
  vi.stubGlobal("cancelAnimationFrame", (i: number) => frames.delete(i));
  const target = {
    getBoundingClientRect: () =>
      ({ left: 0, top: 0, width: 100, height: 100 }),
    addEventListener: (n: string, f: () => void) => { on[n] = f; },
    removeEventListener: (n: string) => { delete on[n]; },
  } as unknown as HTMLElement;
  const move = () => on["pointermove"]?.({ clientX: 100, clientY: 100 });
  return { frames, on, doc, target, move,
    view: (v: boolean) => see([{ isIntersecting: v }]) };
}

const still = { setPointer: () => undefined } as unknown as Relight;

describe("trackPointer", () => {
  it("asks for no frame off screen, and resumes when seen", () => {
    const p = page();
    const stop = trackPointer(p.target, still);
    p.move();
    expect(p.frames.size).toBe(1);
    p.view(false);
    p.move();
    expect(p.frames.size).toBe(0);
    p.view(true);
    expect(p.frames.size).toBe(1);
    stop();
    expect(p.frames.size).toBe(0);
    expect(p.on).toEqual({});
  });
  it("pauses while the tab is hidden", () => {
    const p = page();
    trackPointer(p.target, still);
    p.move();
    p.doc.hidden = true;
    p.on["visibilitychange"]?.();
    expect(p.frames.size).toBe(0);
  });
});
