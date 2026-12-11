// Idle frame rate of the hero, and the draw cost, in this browser.
import { chromium } from "playwright-core";
import { findChromium } from "../../site-look/src/chromium";
import { serve } from "../../site-judge/src/server";
import { DEFAULT_OUT as OUT } from "./build";

const srv = await serve(OUT);
const b = await chromium.launch({ executablePath: findChromium()!,
  args: ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto(srv.url);
await p.waitForSelector("[data-stage][data-ready]", { timeout: 20000 });
await p.waitForTimeout(1500);
const r = await p.evaluate(`new Promise((done) => {
  const dts = []; let last = 0;
  const hero = window.__cafe.hero;
  const tick = (t) => { if (last) dts.push(t - last); last = t;
    if (dts.length < 120) requestAnimationFrame(tick);
    else done({ fps: 1000 / (dts.reduce((a, c) => a + c, 0) / dts.length),
      drawMs: hero.frameMs(),
      ratio: document.querySelector("[data-stage]").dataset.ratio ||
        "none" }); };
  requestAnimationFrame(tick);
})`);
console.log(JSON.stringify(r));
await b.close(); await srv.close();
