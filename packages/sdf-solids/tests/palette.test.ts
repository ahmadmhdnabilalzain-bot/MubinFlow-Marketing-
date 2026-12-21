import { describe, expect, it } from "vitest";
import { solidDefaults } from "../src/settings";

// A page keeps one temperature of grey (4sh-53). The block's default
// colours are filled into a page the client's palette made, so a grey
// among them must lean neither warm nor cool.
function leaning(hex: string): number {
  const [r, g, b] = [1, 3, 5].map(
    (i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const hi = Math.max(r!, g!, b!), lo = Math.min(r!, g!, b!);
  const l = (hi + lo) / 2;
  if (hi === lo || l <= 0.08 || l >= 0.96) return 0;
  const s = (hi - lo) / (1 - Math.abs(2 * l - 1));
  return s < 0.3 ? s : 0;
}

describe("the solid's default colours", () => {
  it("hold no tinted grey that could clash with the page's own", () => {
    const d = solidDefaults() as unknown as Record<string, unknown>;
    for (let i = 0; i < 5; i += 1) {
      const c = String(d[`colour${i}`]);
      expect(leaning(c), c).toBeLessThanOrEqual(0.05);
    }
  });
});
