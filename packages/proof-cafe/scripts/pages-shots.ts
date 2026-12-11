// Full-page screenshots of every page, for the maker to look at.
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright-core";
import { findChromium } from "../../site-look/src/chromium";
import { serve } from "../../site-judge/src/server";
import { DEFAULT_OUT } from "./build";

const out = join(import.meta.dirname, "..", ".cache", "pages");
mkdirSync(out, { recursive: true });
const srv = await serve(DEFAULT_OUT);
const b = await chromium.launch({ executablePath: findChromium()!,
  args: ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
for (const [w, h] of [[1440, 900], [390, 844]] as const) {
  for (const lang of ["", "ar/"]) {
    for (const f of ["index", "menu", "visit"]) {
      const p = await b.newPage({ viewport: { width: w, height: h } });
      await p.goto(`${srv.url}${lang}${f}.html`);
      await p.waitForTimeout(1800);
      await p.evaluate("document.querySelectorAll('[data-reveal]')" +
        ".forEach((e) => { e.style.opacity = 1; })");
      await p.screenshot({ fullPage: true, path: join(out,
        `${w}-${lang.replace("/", "") || "en"}-${f}.png`) });
      await p.close();
    }
  }
}
await b.close(); await srv.close();
