// Quick look: screenshots of the built site at desktop and phone
// sizes, English and Arabic, into .cache/shots. For the maker's eyes.
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright-core";
import { serve } from "../../site-judge/src/server";
import { DIST } from "./build";

const out = join(import.meta.dirname, "..", ".cache", "shots");
mkdirSync(out, { recursive: true });
const srv = await serve(DIST);
const b = await chromium.launch({
  executablePath: join(import.meta.dirname, "chromium-gpu.sh"),
  args: ["--no-sandbox"],
});
for (const [name, w, h, mobile] of [["desktop", 1440, 900, false],
  ["phone", 390, 844, true]] as const) {
  for (const lang of ["en", "ar"]) {
    const c = await b.newContext({ viewport: { width: w, height: h },
      isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1 });
    const p = await c.newPage();
    await p.goto(new URL(`?lang=${lang}`, srv.url).toString());
    await p.waitForTimeout(3500);
    await p.screenshot({ path: join(out, `${name}-${lang}-hero.png`) });
    await p.screenshot({ path: join(out, `${name}-${lang}-full.png`),
      fullPage: true });
    console.log(name, lang, await p.evaluate(() =>
      document.querySelector("[data-field]")!.getAttribute("data-gpu-rung")));
    await c.close();
  }
}
await b.close();
await srv.close();
