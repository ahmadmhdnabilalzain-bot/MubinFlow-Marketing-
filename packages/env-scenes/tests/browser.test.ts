import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { has, launch, shot, type Live } from "./helpers";
import { budgetSize, PHONE_PIXELS } from "../src/budget";
import { FAMILY_IDS, FINISH_IDS, RIG_IDS } from "../src/types";

const PHONE = { w: 390, h: 844, dpr: 3 };
let live: Live;
beforeAll(async () => { if (has) live = await launch(); }, 60_000);
afterAll(async () => { await live?.browser.close(); });

describe.skipIf(!has).each(FAMILY_IDS)("%s in a real browser", (family) => {
  const phone = { family, ...PHONE, options: { form: "phone" as const } };
  it("draws a frame that is not blank, at the phone budget", async () => {
    const s = await shot(live, phone);
    const size = budgetSize(PHONE.w, PHONE.h, PHONE.dpr);
    expect([s.width, s.height]).toEqual([size.width, size.height]);
    expect(s.width * s.height).toBeLessThanOrEqual(PHONE_PIXELS);
    expect(s.colours).toBeGreaterThan(60);
    expect(s.std).toBeGreaterThan(8);
  }, 60_000);
  it("noon and night are different pictures", async () => {
    const d = await shot(live, { ...phone, w: 195, h: 422, dpr: 1,
      options: { form: "phone", time: "noon" } });
    const n = await shot(live, { ...phone, w: 195, h: 422, dpr: 1,
      options: { form: "phone", time: "night" } });
    expect(d.hash).not.toBe(n.hash);
    expect(d.mean).toBeGreaterThan(n.mean);
  }, 60_000);
  it("the camera path changes the picture; the still does not move",
    async () => {
      const at = (p: number, sec: number) => shot(live, { ...phone,
        w: 195, h: 422, dpr: 1, progress: p, seconds: sec });
      const [a, b, c] = [await at(0, 0), await at(1, 4), await at(0, 0)];
      expect(a.hash).not.toBe(b.hash);
      expect(a.hash).toBe(c.hash);
    }, 60_000);
});

describe.skipIf(!has)("rigs and finishes in a real browser", () => {
  const base = { family: "studio" as const, w: 195, h: 422, dpr: 1 };
  const go = (options: object) => shot(live, { ...base, options:
    { form: "phone" as const, ...options } });
  it("every rig draws its own picture", async () => {
    const hashes = new Set<number>();
    for (const rig of RIG_IDS) {
      const s = await go({ rig });
      expect(s.std).toBeGreaterThan(5);
      hashes.add(s.hash);
    }
    expect(hashes.size).toBe(RIG_IDS.length);
  }, 120_000);
  it("every finish draws its own picture", async () => {
    const hashes = new Set<number>();
    for (const finish of FINISH_IDS) hashes.add((await go({ finish,
      rig: "softbox" })).hash);
    expect(hashes.size).toBe(FINISH_IDS.length);
  }, 120_000);
});
