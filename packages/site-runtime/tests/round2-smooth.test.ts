import { describe, expect, it, vi } from "vitest";
import { startSmoothScroll } from "../src/smooth-scroll";

const made = vi.hoisted(() => ({ n: 0 }));
vi.mock("lenis", () => ({ default: class {
  constructor() { made.n++; }
  destroy() {}
} }));

describe("smooth scroll", () => {
  it("does not start if less motion is asked while it loads", async () => {
    let flip = () => {};
    const mq = { matches: false,
      addEventListener: (_: string, f: () => void) => { flip = f; },
      removeEventListener: () => {} };
    const win = { matchMedia: () => mq,
      document: { documentElement: { dataset: {} } } } as unknown as Window;
    const env = { reducedMotion: false, coarsePointer: false } as
      Parameters<typeof startSmoothScroll>[0];
    const started = startSmoothScroll(env, win);
    mq.matches = true;
    flip();
    const s = await started;
    expect([s.active, made.n]).toEqual([false, 0]);
  });
});
