// Headless Chromium for the tests and the live run.
import fs from "node:fs";
import { chromium, type Browser } from "playwright-core";

const CHROME = "/opt/pw-browsers/chromium";

export const chromiumFound = (): boolean =>
  fs.existsSync(process.env["CHROMIUM_PATH"] ?? CHROME);

export const launch = (): Promise<Browser> => chromium.launch({
  executablePath: process.env["CHROMIUM_PATH"] ?? CHROME,
  args: ["--no-sandbox"] });

export interface PageFacts {
  scrollW: number; clientW: number; height: number; errors: string[];
  external: string[]; smallTargets: number; overflowing: number;
}

/** Load a page's HTML at a width and report what a visitor would hit. */
export async function inspect(browser: Browser, html: string,
  width: number, shot?: { path: string; full: boolean }):
  Promise<PageFacts> {
  const ctx = await browser.newContext({ viewport: { width,
    height: width > 600 ? 800 : 780 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const errors: string[] = []; const external: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if (m.type() === "error") {
    errors.push(m.text()); } });
  page.on("request", (r) => { if (!/^(data|about):/.test(r.url())) {
    external.push(r.url()); } });
  await page.setContent(html, { waitUntil: "load" });
  await page.evaluate(() => document.querySelectorAll(".mt-rise")
    .forEach((e) => e.classList.add("in")));
  await page.waitForTimeout(1100);
  const f = await page.evaluate(() => {
    const d = document.documentElement;
    const small = [...document.querySelectorAll("a,button,input,"
      + "textarea,summary")].filter((e) => {
      const r = e.getBoundingClientRect();
      return r.width > 0 && (r.height < 24 || r.width < 24)
        && !e.closest(".mt-foot");
    }).length;
    const over = [...document.querySelectorAll(".mt *")].filter((e) => {
      const r = e.getBoundingClientRect();
      return r.width > 0 && r.right > innerWidth + 1
        && !e.closest(".mt-side,.mt-bars,.mt-wall,.mt-art");
    }).length;
    return { scrollW: d.scrollWidth, clientW: d.clientWidth,
      height: d.scrollHeight, smallTargets: small, overflowing: over };
  });
  if (shot) await page.screenshot({ path: shot.path,
    fullPage: shot.full, type: shot.path.endsWith(".png") ? "png"
      : "jpeg", ...(shot.path.endsWith(".png") ? {} : { quality: 82 }) });
  await ctx.close();
  return { ...f, errors, external };
}
