import { describe, expect, it } from "vitest";
import { formFromWord } from "../src/text";

const WIDTH = 800, HEIGHT = 320;
const o = { width: WIDTH, height: HEIGHT, count: 2400 };

const inBox = (h: Float32Array) => {
  for (let i = 0; i < h.length; i += 2) {
    if (h[i]! < 0 || h[i]! > WIDTH || h[i + 1]! < 0
      || h[i + 1]! > HEIGHT) return false;
  }
  return true;
};
const bandShare = (h: Float32Array, y0: number, y1: number) => {
  let n = 0;
  for (let i = 1; i < h.length; i += 2) if (h[i]! >= y0 && h[i]! <= y1) n++;
  return n / (h.length / 2);
};

describe("formFromWord", () => {
  it("shapes an Arabic word as one joined run, nothing clipped", async () => {
    const s = await formFromWord("مبين", o);
    expect(s.count).toBe(2400);
    expect(s.shaped!.script).toBe("arabic");
    expect(s.shaped!.contextual).toBeGreaterThan(0);
    expect(inBox(s.home)).toBe(true);
  });

  it("reaches the descenders, not only the baseline", async () => {
    const s = await formFromWord("دبي", o);
    const span = s.box.y1 - s.box.y0;
    expect(s.gap.bottom).toBeLessThanOrEqual(span * 0.03);
    expect(s.gap.top).toBeLessThanOrEqual(span * 0.03);
    expect(bandShare(s.home, s.box.y1 - span * 0.08, s.box.y1))
      .toBeGreaterThan(0.01);
  });

  it("shapes an English word with its descenders", async () => {
    const s = await formFromWord("Gypsy", o);
    expect(s.shaped!.script).toBe("latin");
    expect(inBox(s.home)).toBe(true);
    const span = s.box.y1 - s.box.y0;
    expect(s.gap.bottom).toBeLessThanOrEqual(span * 0.03);
    expect(bandShare(s.home, s.box.y1 - span * 0.1, s.box.y1))
      .toBeGreaterThan(0.01);
  });

  it("gives the Arabic word and the English word different forms", async () => {
    const a = await formFromWord("دبي", o);
    const e = await formFromWord("Dubai", o);
    expect(a.home).not.toEqual(e.home);
    expect(e.shaped!.contextual).toBe(0);
  });

  it("refuses an empty word and a lone Arabic letter", async () => {
    await expect(formFromWord("  ", o)).rejects.toThrow(/word/);
    await expect(formFromWord("م", o)).rejects.toThrow(/joined run/);
  });
});
