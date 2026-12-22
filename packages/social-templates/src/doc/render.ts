// A designed frame through Chromium to a picture at the network's exact
// size, with every fault a reader would meet, in words.
import type { Browser, Page } from "playwright-core";
import { launch } from "../render";
import { CONTRAST, FIT, MEASURE } from "./audit";
import { PLACE_LABEL } from "./label-place";
import { docPage, type FrameInput } from "./page";
import { paletteOf } from "./palette";
import { FIT_SCRIM, LAY_SHADE, SHADES, type Unread } from "./shade";

export interface Drawn { file: string; faults: string[] }

const HIDE = ".stack,.label,.mark{visibility:hidden}";

/** The words nobody could read against what is behind them. */
async function unreadOf(page: Page, rects: unknown[]): Promise<Unread[]> {
  const hide = await page.addStyleTag({ content: HIDE });
  const bare = await page.screenshot({ type: "png" });
  await hide.evaluate((e) => (e as unknown as { remove(): void }).remove());
  return await page.evaluate(`(${CONTRAST})(${JSON.stringify({ rects,
    shot: `data:image/png;base64,${bare.toString("base64")}` })})`) as
    Unread[];
}

/** Shades the photograph under words that do not read, a step at a time,
 * and returns what still does not. */
async function readable(page: Page, rects: unknown[], inp: FrameInput) {
  const p = paletteOf(inp.brand);
  const first = await unreadOf(page, rects);
  let unread = first;
  for (const strength of SHADES) {
    if (!unread.length) break;
    // what was shaded a step ago stays shaded, stronger
    const laid = await page.evaluate(`(${LAY_SHADE})(${JSON.stringify({
      unread: [...first, ...unread], strength, dark: p.dark,
      light: p.light })})`);
    if (!laid) break;
    unread = await unreadOf(page, rects);
  }
  return [...new Set(unread.map((x) => x.why))];
}

export async function renderFrame(inp: FrameInput, out: string,
  browser?: Browser): Promise<Drawn> {
  const b = browser ?? await launch();
  try {
    const page = await b.newPage({ viewport: { width: 1080,
      height: inp.height } });
    try {
      await page.setContent(docPage(inp), { waitUntil: "load" });
      const fit = await page.evaluate(FIT((inp.index ?? 1) === 1)) as
        string[];
      await page.evaluate(FIT_SCRIM);
      await page.evaluate(PLACE_LABEL);
      const m = await page.evaluate(MEASURE) as { faults: string[];
        rects: unknown[] };
      const read = await readable(page, m.rects, inp);
      await page.screenshot({ path: out, type: "png" });
      return { file: out, faults: [...fit, ...m.faults, ...read] };
    } finally { await page.close(); }
  } finally {
    if (!browser) await b.close();
  }
}
