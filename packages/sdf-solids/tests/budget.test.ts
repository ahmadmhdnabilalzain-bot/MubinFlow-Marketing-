// The phone budget in a real browser: how many march steps a pixel
// costs, for each shape, and that the `steps` setting really caps it.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PHONE_STEPS, SHAPE_IDS, solidDefaults } from "../src/index";
import { N, has, launch, maskOf, shot, steps, type Live } from "./helpers";

let l: Live;
beforeAll(async () => { if (has) l = await launch(); }, 60_000);
afterAll(async () => { await l?.browser.close(); });

/** Mean steps over the covered pixels, from the debug view. */
async function meanSteps(shape: string, extra: object = {}) {
  const m = maskOf(await shot(l, shape, extra));
  const px = await steps(l, { w: N, h: N, settings: { shape,
    spin: 0, tilt: 0, ...extra } });
  const cap = Number((extra as { steps?: number }).steps
    ?? solidDefaults()["steps"]);
  let sum = 0, n = 0, worst = 0;
  m.on.forEach((o, i) => { if (!o) return;
    const s = px[i * 4]! / 255 * cap; sum += s; n++;
    worst = Math.max(worst, s); });
  return { mean: sum / n, worst, cap };
}

describe.skipIf(!has)("march steps", () => {
  it("the default cap is the phone cap", () => {
    expect(solidDefaults()["steps"]).toBe(PHONE_STEPS);
  });
  it("every shape converges well inside the cap", async () => {
    for (const s of SHAPE_IDS) {
      const r = await meanSteps(s);
      expect(r.mean, s).toBeLessThan(PHONE_STEPS * 0.6);
    }
  }, 60_000);
  it("with all three bends at their limit it still stays in budget",
    async () => {
    const r = await meanSteps("torus", { twist: 3, bend: 1.5,
      taper: 0.8 });
    expect(r.mean).toBeLessThan(PHONE_STEPS * 0.9);
  });
  it("the steps setting is a hard cap", async () => {
    const r = await meanSteps("gem", { steps: 16 });
    expect(r.worst).toBeLessThanOrEqual(16.5);
    const full = await meanSteps("gem");
    expect(r.mean).toBeLessThanOrEqual(full.mean + 0.01);
  });
});
