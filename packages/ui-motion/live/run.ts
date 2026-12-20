// The live run: every piece in Chromium at two widths, in English and
// Arabic, a 3 s video per piece, a still under reduced motion, and the
// pixel change over time. Writes lab/cap-map/web-a/cap-ui-motion/ and
// the lines for docs/verification/cap-ui-motion.txt.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { UI_MOTION_IDS, uiMotionPage } from "../src/index";
import { launch } from "./browser";

const root = path.resolve(import.meta.dirname, "../../..");
const out = path.join(root, "lab/cap-map/web-a/cap-ui-motion");
fs.mkdirSync(out, { recursive: true });
const WIDTHS = [390, 1024];
const sha = (b: Buffer) => crypto.createHash("sha256").update(b).digest("hex")
  .slice(0, 10);
const lines: string[] = [];
const browser = await launch();

for (const lang of ["en", "ar"] as const) for (const w of WIDTHS)
  for (const id of UI_MOTION_IDS) {
    const tag = `${id}-${lang}-${w}`;
    const dir = path.join(out, "tmp-" + tag);
    const ctx = await browser.newContext({ viewport: { width: w,
      height: 240 }, recordVideo: { dir, size: { width: w, height: 240 } } });
    const page = await ctx.newPage();
    await page.setContent(uiMotionPage([id], { lang }));
    const a = sha(await page.screenshot());
    await page.waitForTimeout(3000);
    const b = sha(await page.screenshot());
    const box = await page.evaluate(`(() => { const r = document
      .querySelector("[data-piece] .mfu").getBoundingClientRect();
      return [Math.round(r.width), Math.round(r.height),
      document.documentElement.scrollWidth <= innerWidth]; })()`) as
      [number, number, boolean];
    const video = await page.video()!.path();
    await ctx.close();
    fs.renameSync(video, path.join(out, `${tag}.webm`));
    fs.rmSync(dir, { recursive: true, force: true });
    const rc = await browser.newContext({ viewport: { width: w, height: 240 },
      reducedMotion: "reduce" });
    const rp = await rc.newPage();
    await rp.setContent(uiMotionPage([id], { lang }));
    const r1 = sha(await rp.screenshot());
    await rp.waitForTimeout(600);
    const r2 = sha(await rp.screenshot());
    await rp.screenshot({ path: path.join(out, `${tag}-still.png`) });
    await rc.close();
    lines.push(`${tag}: moves=${a !== b} still_stable=${r1 === r2} `
      + `size=${box[0]}x${box[1]} no_h_scroll=${box[2]} video=${tag}.webm`);
  }
await browser.close();
fs.writeFileSync(path.join(out, "live-run.txt"), lines.join("\n") + "\n");
console.log(lines.join("\n"));
