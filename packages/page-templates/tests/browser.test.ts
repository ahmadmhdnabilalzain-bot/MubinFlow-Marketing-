// Every template in a real browser, in both languages, at desktop and
// phone width: no page errors, no network, no sideways scroll.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser } from "playwright-core";
import { MARKETING_TEMPLATES, marketingTemplateRender } from "../src/index";
import { chromiumFound, inspect, launch } from "../live/browser";

const has = chromiumFound();
let b: Browser;
beforeAll(async () => { if (has) b = await launch(); }, 60_000);
afterAll(async () => { await b?.close(); });

describe.skipIf(!has)("templates in a browser", () => {
  for (const t of MARKETING_TEMPLATES) {
    for (const lang of ["en", "ar"] as const) {
      it(`${t.id} ${lang}`, async () => {
        const html = marketingTemplateRender(t.id,
          { preview: true, settings: { lang } }).html;
        for (const w of [1280, 390]) {
          const f = await inspect(b, html, w);
          expect(f.errors).toEqual([]);
          expect(f.external).toEqual([]);
          expect(f.scrollW).toBeLessThanOrEqual(f.clientW);
          expect(f.overflowing).toBe(0);
          expect(f.smallTargets).toBe(0);
        }
      });
    }
  }
});
