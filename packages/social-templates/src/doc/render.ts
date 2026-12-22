// A designed frame through Chromium to a picture at the network's exact
// size, with every fault a reader would meet, in words.
import type { Browser } from "playwright-core";
import { launch } from "../render";
import { CONTRAST, FIT, MEASURE } from "./audit";
import { PLACE_LABEL } from "./label-place";
import { docPage, type FrameInput } from "./page";

export interface Drawn { file: string; faults: string[] }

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
      await page.evaluate(PLACE_LABEL);
      const m = await page.evaluate(MEASURE) as { faults: string[];
        rects: unknown[] };
      await page.screenshot({ path: out, type: "png" });
      await page.addStyleTag({ content: ".stack,.label{visibility:hidden}"
        + " .mark{visibility:hidden}" });
      const bare = await page.screenshot({ type: "png" });
      const read = await page.evaluate(`(${CONTRAST})(${JSON.stringify({
        shot: `data:image/png;base64,${bare.toString("base64")}`,
        rects: m.rects })})`) as string[];
      return { file: out, faults: [...fit, ...m.faults, ...read] };
    } finally { await page.close(); }
  } finally {
    if (!browser) await b.close();
  }
}
