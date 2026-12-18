// A real render in headless Chromium (software WebGL): one model of
// each family draws something, and the controls change the picture.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser, Page } from "playwright-core";
import { MARKETING_FAMILIES, MARKETING_MODELS } from "../src/index";
import { bundle, chromiumFound, openPage } from "../live/bundle";

const has = chromiumFound();
let browser: Browser, page: Page;
beforeAll(async () => {
  if (has) ({ browser, page } = await openPage(await bundle()));
}, 60_000);
afterAll(async () => { await browser?.close(); });

const shoot = (id: string, s: object, w = 160, h = 200) => page.evaluate(
  ([i, q, a, b]) => (globalThis as unknown as { LIVE: { shoot: (
    ...x: unknown[]) => string } }).LIVE.shoot(i, q, a, b),
  [id, s, w, h] as const);

describe.skipIf(!has)("in a browser", () => {
  for (const f of MARKETING_FAMILIES) {
    const m = MARKETING_MODELS.find((x) => x.family === f)!;
    it(`${f} (${m.id}) draws a picture that is not flat`, async () => {
      const url = await shoot(m.id, {});
      expect(url.length).toBeGreaterThan(3000);
    });
  }
  it("turn changes the picture; transparent background has alpha",
    async () => {
      const a = await shoot("device", { turn: 0 });
      const b = await shoot("device", { turn: 60 });
      expect(a).not.toBe(b);
      const t = await page.evaluate(() => {
        const u = (globalThis as unknown as { LIVE: { shoot: (
          ...x: unknown[]) => string } }).LIVE.shoot("device",
          { transparent: true }, 64, 80);
        return new Promise<number>((ok) => {
          const i = new Image(); i.onload = () => {
            const c = document.createElement("canvas"); c.width = 64;
            c.height = 80; const x = c.getContext("2d")!;
            x.drawImage(i, 0, 0);
            ok(x.getImageData(0, 0, 1, 1).data[3]!);
          }; i.src = u;
        });
      });
      expect(t).toBe(0);
    });
});
