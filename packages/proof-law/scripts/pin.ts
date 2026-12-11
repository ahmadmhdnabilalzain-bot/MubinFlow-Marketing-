// Frames through the pinned redline section, for the maker to look at.
import { mkdirSync } from "node:fs";
import { chromium } from "playwright-core";
import { serve } from "../../site-judge/src/server";
import { OUT } from "./build";

const out = process.argv[2] ?? "../../.cache/proof-law/pin";
mkdirSync(out, { recursive: true });
const srv = await serve(OUT);
const b = await chromium.launch({ executablePath:
  "/opt/pw-browsers/chromium", args: ["--no-sandbox"] });
for (const [vn, w, h] of [["d", 1440, 900], ["p", 390, 844]] as const) {
  for (const lang of ["en", "ar"]) {
    const pg = await (await b.newContext({ viewport: { width: w,
      height: h } })).newPage();
    await pg.goto(`${srv.url}${lang === "ar" ? "ar/" : ""}`);
    const box = await pg.evaluate(() => {
      const r = document.querySelector(".redline")!.getBoundingClientRect();
      return { top: r.top + scrollY, h: r.height };
    });
    for (const f of [0, 0.15, 0.35, 0.55, 0.8, 1]) {
      await pg.evaluate((y) => scrollTo(0, y),
        box.top + (box.h - h) * f);
      await pg.waitForTimeout(250);
      await pg.screenshot({ path: `${out}/${lang}-${vn}-${f * 100}.png` });
    }
  }
}
await b.close(); await srv.close();
