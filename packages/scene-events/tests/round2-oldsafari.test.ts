// An older Safari's media query has no addEventListener: the events still
// mount and the rest still works.
import { describe, expect, it } from "vitest";
import { mountEvents } from "../src/dom";

describe("a browser whose media queries cannot be listened to", () => {
  it("mounts and disposes without throwing", () => {
    const win = { innerWidth: 800, innerHeight: 600,
      matchMedia: () => ({ matches: false }),
      addEventListener: () => {}, removeEventListener: () => {},
      requestAnimationFrame: () => 1, cancelAnimationFrame: () => {},
      performance: { now: () => 0 } };
    const m = mountEvents({} as HTMLElement, { setParam: () => {} }, [],
      { win: win as never });
    expect(() => m.dispose()).not.toThrow();
  });
});
