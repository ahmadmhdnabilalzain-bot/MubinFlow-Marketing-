// Screenshots of the pinned story at five scroll positions, for the
// maker. Output stays in .cache/.
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright-core";
import { findChromium } from "../../site-look/src/chromium";
import { serve } from "../../site-judge/src/server";
import { DEFAULT_OUT } from "./build";

const out = join(import.meta.dirname, "..", ".cache", "story");
mkdirSync(out, { recursive: true });
const srv = await serve(DEFAULT_OUT);
const b = await chromium.launch({ executablePath: findChromium()!,
  args: ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
for (const lang of ["", "ar/"]) {
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto(`${srv.url}${lang}index.html`);
  await p.waitForSelector("[data-stage][data-ready]", { timeout: 30000 });
  const travel = await p.evaluate(`document.querySelector("[data-story]")
    .offsetHeight - innerHeight`) as number;
  for (const q of [0, 0.25, 0.45, 0.58, 0.85, 1]) {
    await p.evaluate(`scrollTo(0, ${Math.round(travel * q)})`);
    await p.waitForTimeout(900);
    await p.screenshot({ path: join(out,
      `${lang ? "ar" : "en"}-${Math.round(q * 100)}.png`) });
  }
  await p.close();
}
await b.close(); await srv.close();
