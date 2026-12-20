import { describe, expect, it } from "vitest";
import { budgetSize, detailFor, PHONE_PIXELS } from "../src/budget";

describe("phone budget", () => {
  it("never passes the pixel budget, whatever the screen", () => {
    for (const [w, h, d] of [[390, 844, 3], [412, 915, 2.6],
      [360, 640, 4], [1366, 768, 1], [800, 800, 3]] as const) {
      const s = budgetSize(w, h, d);
      expect(s.width * s.height).toBeLessThanOrEqual(PHONE_PIXELS);
      expect(s.dpr).toBeLessThanOrEqual(1.5);
    }
  });
  it("keeps the screen's own ratio when it is below the cap", () => {
    expect(budgetSize(200, 300, 1).dpr).toBe(1);
  });
  it("the phone builds lighter than the desktop", () => {
    expect(detailFor("phone").grid).toBeLessThan(detailFor("desktop").grid);
    expect(detailFor("phone").shapes).toBeLessThan(
      detailFor("desktop").shapes);
  });
});
