// The pictures the floor judge sees of one family (w-ui-floor): the
// family's gallery page at 1440 wide in English light, English dark,
// Arabic light and Arabic dark, and at 390 in English light, each cut
// into screens no taller than 1800px so nothing is shrunk past
// reading. Output: lab/w-ui-floor/ours/<round>/<family>/*.png
//   npx tsx scripts/shoot-family.ts <round> [family ...]
import { mkdirSync, rmSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { MARKETING_UI_FAMILIES } from "../src";
import { startGallery } from "../tests/harness";

const here = dirname(fileURLToPath(import.meta.url));
const SLICE = 1800;
const VIEWS = [
  { tag: "en-light-1440", lang: "en", mode: "light", width: 1440 },
  { tag: "en-dark-1440", lang: "en", mode: "dark", width: 1440 },
  { tag: "ar-light-1440", lang: "ar", mode: "light", width: 1440 },
  { tag: "ar-dark-1440", lang: "ar", mode: "dark", width: 1440 },
  { tag: "en-light-390", lang: "en", mode: "light", width: 390 },
] as const;

/** Cut points: 0, then component boundaries so no screen is taller than
 * `max` (a component taller than that is cut where it must be), then
 * the page end; at most `limit` screens. */
export function cutsAt(tops: number[], end: number, max: number,
  limit: number): number[] {
  const cuts = [0];
  while (cuts.at(-1)! < end) {
    const from = cuts.at(-1)!;
    const fit = tops.filter((t) => t > from + 200 && t <= from + max);
    const next = from + max >= end ? end : (fit.at(-1) ?? from + max);
    cuts.push(next);
    if (cuts.length - 1 >= limit && next < end) cuts[cuts.length - 1] = end;
    if (cuts.length - 1 >= limit) break;
  }
  return cuts;
}

async function main() {
  const [round, ...only] = process.argv.slice(2);
  if (!round) throw new Error("usage: shoot-family.ts <round> [family]");
  const out = resolve(here, "../../../lab/w-ui-floor/ours", round);
  const g = await startGallery();
  for (const fam of Object.keys(MARKETING_UI_FAMILIES)) {
    if (only.length && !only.includes(fam)) continue;
    const dir = join(out, fam);
    rmSync(dir, { recursive: true, force: true });
    mkdirSync(dir, { recursive: true });
    for (const v of VIEWS) {
      const page = await g.browser.newPage({ viewport: { width: v.width,
        height: 900 }, reducedMotion: "reduce", deviceScaleFactor: 1 });
      await page.goto(`file://${g.file}?lang=${v.lang}&mode=${v.mode}`
        + `&family=${fam}`);
      await page.waitForSelector("[data-sample]");
      await page.waitForTimeout(300);
      const h = await page.evaluate(() => document.documentElement
        .scrollHeight);
      const tops = await page.evaluate(() => [...document.querySelectorAll(
        ".gal-head,.gal-spec")].map((e) => Math.floor(e.getBoundingClientRect()
        .top + scrollY)));
      const cuts = cutsAt(tops, h, SLICE, v.width === 390 ? 8 : 12);
      for (let i = 0; i < cuts.length - 1; i++) {
        await page.screenshot({ path: join(dir, `${v.tag}-${i + 1}.png`),
          clip: { x: 0, y: cuts[i]!, width: v.width,
            height: cuts[i + 1]! - cuts[i]! }, fullPage: true });
      }
      const slices = cuts.length - 1;
      await page.close();
      console.log(`${fam} ${v.tag}: ${h}px, ${slices} screens`);
    }
  }
  await g.browser.close();
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((e) => { console.error(e); process.exit(1); });
}
