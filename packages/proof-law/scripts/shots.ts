// Screenshots of every page, both languages, both sizes, for the maker.
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright-core";
import { serve } from "../../site-judge/src/server";
import { OUT } from "./build";

const out = process.argv[2] ?? "../../.cache/proof-law/shots";
mkdirSync(out, { recursive: true });
const srv = await serve(OUT);
const b = await chromium.launch({ executablePath:
  "/opt/pw-browsers/chromium", args: ["--no-sandbox"] });
const pages = ["", "expertise.html", "insights/supply-agreements.html"];
for (const [vn, w, h] of [["d", 1440, 900], ["p", 390, 844]] as const) {
  for (const lang of ["en", "ar"]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h },
      deviceScaleFactor: 1 });
    const pg = await ctx.newPage();
    for (const [i, p] of pages.entries()) {
      await pg.goto(`${srv.url}${lang === "ar" ? "ar/" : ""}${p}`);
      await pg.waitForTimeout(700);
      await pg.screenshot({ path: join(out, `${i}-${lang}-${vn}.png`),
        fullPage: true });
    }
    await ctx.close();
  }
}
await b.close();
await srv.close();
