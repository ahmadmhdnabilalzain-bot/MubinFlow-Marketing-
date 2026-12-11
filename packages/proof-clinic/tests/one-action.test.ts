// The one-action rule: exactly one primary action in the first
// screen of every page, in both languages, at 390 and 1440 px.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildSite, start } from "./serve";

const PAGES = ["", "services/", "doctors/", "book/"];
const SIZES = [{ width: 390, height: 844 }, { width: 1440, height: 900 }];
let site: Awaited<ReturnType<typeof start>>;

beforeAll(async () => { buildSite(); site = await start(); });
afterAll(() => site.close());

interface Seen { primary: number; other: number; tall: boolean;
  scrollX: number; dir: string }

const INSIDE = `(el) => { const r = el.getBoundingClientRect();
  return r.width > 0 && r.top >= 0 && r.bottom <= innerHeight
    && r.left >= 0 && r.right <= innerWidth; }`;

async function look(path: string, size: typeof SIZES[number]):
  Promise<Seen> {
  const page = await site.browser.newPage({ viewport: size });
  await page.goto(site.url + path, { waitUntil: "load" });
  const seen = await page.evaluate(`(() => {
    const inside = ${INSIDE};
    const prim = [...document.querySelectorAll("[data-action=primary]")]
      .filter(inside);
    const filled = [...document.querySelectorAll(
      ".btn--primary, .btn--light")].filter(inside);
    return { primary: prim.length, other: filled.length - prim.length,
      tall: prim.every((e) => e.getBoundingClientRect().height >= 44),
      scrollX: document.documentElement.scrollWidth - innerWidth,
      dir: document.documentElement.dir };
  })()`) as Seen;
  await page.close();
  return seen;
}

describe.each(["/", "/ar/"])("language root %s", (base) => {
  describe.each(SIZES)("viewport $width", (size) => {
    it.each(PAGES)("page %j has one primary action above the fold",
      async (p) => {
        const s = await look(base + p, size);
        expect(s.primary).toBe(1);
        expect(s.other).toBe(0);
        expect(s.tall).toBe(true);
        expect(s.scrollX).toBeLessThanOrEqual(0);
        expect(s.dir).toBe(base === "/ar/" ? "rtl" : "ltr");
      });
  });
});
