// Screenshots of the hero with the pointer in different places, for
// the maker to look at. Output stays out of git (.cache/).
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright-core";
import { findChromium } from "../../site-look/src/chromium";
import { serve } from "../../site-judge/src/server";
import { DEFAULT_OUT as OUT } from "./build";

const out = join(import.meta.dirname, "..", ".cache", "shots");
mkdirSync(out, { recursive: true });
const srv = await serve(OUT);
const b = await chromium.launch({ executablePath: findChromium()!,
  args: ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
p.on("console", (m) => console.log("console:", m.text()));
p.on("pageerror", (e) => console.log("pageerror:", e.message));
await p.goto(srv.url);
await p.waitForSelector("[data-stage][data-ready]", { timeout: 20000 });
for (const [n, x, y] of [["left", 900, 300], ["right", 1350, 600]] as const) {
  await p.mouse.move(x, y, { steps: 8 });
  await p.waitForTimeout(900);
  await p.screenshot({ path: join(out, `hero-${n}.png`),
    clip: { x: 760, y: 120, width: 560, height: 700 } });
}
console.log(await p.evaluate(() => JSON.stringify({
  form: document.querySelector("[data-stage]")!.getAttribute("data-form"),
  light: document.querySelector("[data-stage]")!
    .getAttribute("data-light") })));
await b.close(); await srv.close();
