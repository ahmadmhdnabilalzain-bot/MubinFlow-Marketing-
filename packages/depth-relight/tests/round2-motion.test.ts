// Reduced motion asked for while the page is open stops the pointer
// from moving the picture; taken back, the pointer moves it again.
import { afterEach, describe, expect, it, vi } from "vitest";
import { trackPointer } from "../src/mount";

afterEach(() => vi.unstubAllGlobals());

describe("pointer tracking and the motion setting", () => {
  it("follows a change made while it runs", () => {
    let turn: () => void = () => {};
    const media = { matches: false, removeEventListener: () => {},
      addEventListener: (_t: string, f: () => void) => { turn = f; } };
    let frames: (() => void)[] = [];
    vi.stubGlobal("matchMedia", () => media);
    vi.stubGlobal("requestAnimationFrame",
      (f: () => void) => frames.push(f));
    vi.stubGlobal("cancelAnimationFrame", () => { frames = []; });
    let move: (e: object) => void = () => {};
    const target = { removeEventListener: () => {},
      addEventListener: (_t: string, f: (e: object) => void) => { move = f; },
      getBoundingClientRect: () => ({ left: 0, top: 0, width: 10,
        height: 10 }) };
    const seen: { x: number }[] = [];
    const run = () => { const f = frames; frames = []; f.forEach((g) => g()); };
    const stop = trackPointer(target as never,
      { setPointer: (p: { x: number }) => seen.push(p) } as never,
      { ease: 1 });
    move({ clientX: 10, clientY: 5 }); run();
    expect(seen.at(-1)!.x).toBe(1);
    media.matches = true; turn();
    expect(seen.at(-1)!.x).toBe(0);
    const n = seen.length;
    move({ clientX: 10, clientY: 5 }); run();
    expect(seen).toHaveLength(n);
    media.matches = false; turn();
    move({ clientX: 10, clientY: 5 }); run();
    expect(seen.at(-1)!.x).toBe(1);
    stop();
  });
});
