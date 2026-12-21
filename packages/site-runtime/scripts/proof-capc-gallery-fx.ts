// Live proof for capc-gallery-fx: the real module, twelve UAE pictures
// in each mode, Chromium at 1440 and 375 wide and with reduced motion.
// Writes frames and numbers.json to lab/cap-map/web-c/gallery-fx/.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { launch } from "../tests/serve";
import {
  SHOTS, bundle, pageHtml, serveGallery, svg,
} from "./gallery-fx-site";

const OUT = join(dirname(fileURLToPath(import.meta.url)),
  "../../../lab/cap-map/web-c/gallery-fx");
const CLS = `window.__cls=0;new PerformanceObserver((l)=>{for(const e of
l.getEntries())if(!e.hadRecentInput)window.__cls+=e.value}).observe(
{type:"layout-shift",buffered:true});`;
const log: string[] = [];
const say = (s: string) => { log.push(s); console.log(s); };

async function main() {
  mkdirSync(join(OUT, "img"), { recursive: true });
  writeFileSync(join(OUT, "gallery-fx.js"), await bundle());
  SHOTS.forEach((_, i) => writeFileSync(join(OUT, `img/${i}.svg`), svg(i)));
  for (const m of ["masonry", "expand", "panels"]) {
    writeFileSync(join(OUT, m === "masonry" ? "index.html" : `${m}.html`),
      pageHtml(m, "ltr", "./"));
  }
  const site = await serveGallery(250), browser = await launch();
  const numbers: Record<string, unknown> = {};
  const cases: Array<[string, number, boolean, string]> = [];
  for (const m of ["masonry", "expand", "panels"]) {
    cases.push([m, 1440, false, "ltr"], [m, 375, false, "ltr"],
      [m, 1440, true, "ltr"]);
  }
  cases.push(["masonry", 1440, false, "rtl"], ["panels", 1440, false, "rtl"]);
  for (const [mode, w, reduce, dir] of cases) {
    const tag = [mode, w, reduce ? "reduced" : "", dir === "rtl" ? "rtl" : ""]
      .filter(Boolean).join("-");
    const ctx = await browser.newContext({ viewport: { width: w,
      height: 900 }, reducedMotion: reduce ? "reduce" : "no-preference" });
    await ctx.addInitScript(CLS);
    const p = await ctx.newPage();
    const errs: string[] = [];
    p.on("pageerror", (e) => errs.push(e.message));
    await p.goto(`${site.url}/?mode=${mode}&dir=${dir}`);
    await p.waitForTimeout(900);
    const cls = await p.evaluate(() => (window as never as
      { __cls: number }).__cls);
    const imgs = await p.locator("img").count();
    const alts = await p.locator("img[alt]:not([alt=''])").count();
    await p.screenshot({ path: join(OUT, `${tag}.png`), fullPage: true });
    numbers[tag] = { cls, images: imgs, withAlt: alts, errors: errs };
    say(`${tag}: ${imgs} images, ${alts} with alt text, layout shift ` +
      `${cls.toFixed(4)}, page errors ${errs.length}`);
    if (mode === "expand" && !reduce && w === 1440) await flip(p, say);
    if (mode === "panels" && !reduce && w === 1440 && dir === "ltr") {
      await p.locator(".fx-panel:nth-child(3) > button").click();
      await p.waitForTimeout(600);
      await p.screenshot({ path: join(OUT, "panels-1440-third.png") });
      const open = await p.locator(".fx-body:visible").count();
      say(`panels: after opening the third, ${open} panel body is shown`);
    }
    await ctx.close();
  }
  writeFileSync(join(OUT, "numbers.json"), JSON.stringify(numbers, null, 2));
  writeFileSync(join(OUT, "run.log"), log.join("\n") + "\n");
  await browser.close(); site.close();
}

type Pg = import("playwright-core").Page;
async function flip(p: Pg, say: (s: string) => void) {
  await p.locator("li:nth-child(3) button").focus();
  await p.keyboard.press("Enter");
  await p.waitForTimeout(90);
  await p.screenshot({ path: join(OUT, "expand-1440-midflip.png") });
  await p.waitForTimeout(500);
  await p.screenshot({ path: join(OUT, "expand-1440-open.png") });
  const alt = await p.locator(".fx-stage img").getAttribute("alt");
  await p.keyboard.press("Escape");
  await p.locator(".fx-stage").waitFor({ state: "detached" });
  const back = await p.evaluate(() => document.activeElement?.closest("li")
    ?.querySelector("figcaption")?.textContent);
  say(`expand: dialog picture alt "${alt}"; focus after Escape on "${back}"`);
}
main().catch((e) => { console.error(e); process.exit(1); });
