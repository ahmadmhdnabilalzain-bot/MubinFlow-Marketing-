import { describe, expect, it } from "vitest";
import { collector, spread } from "../src/frames";

const png = (n = 10) => Buffer.alloc(n);

describe("spread", () => {
  it("keeps all when there are few and the ends when there are many",
    () => {
      expect(spread(3, 4)).toEqual([0, 1, 2]);
      expect(spread(10, 4)).toEqual([0, 3, 6, 9]);
      expect(spread(0, 4)).toEqual([]);
      expect(spread(5, 1)).toEqual([0]);
    });
});

describe("collector", () => {
  it("keeps frames of the narrowest and widest width only", () => {
    const c = collector([320, 768, 1920], 2);
    for (const w of [320, 768, 1920]) {
      for (let y = 0; y < 5; y++) c.onShot(png(), w, y * 100);
    }
    const { frames } = c.take();
    expect(frames.map((f) => [f.width, f.fromTop])).toEqual(
      [[320, 0], [320, 400], [1920, 0], [1920, 400]]);
  });

  it("works for one width and leaves out a heavy frame, said", () => {
    const c = collector([1440], 4);
    c.onShot(png(), 1440, 0);
    c.onShot(png(2_000_000), 1440, 900);
    const { frames, notes } = c.take();
    expect(frames).toHaveLength(1);
    expect(notes[0]).toMatch(/1440px frame at 900: too heavy/);
  });
});
