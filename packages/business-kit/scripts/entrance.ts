// Records the entrance sequence of a card page (CSS only) as a short
// video: `tsx scripts/entrance.ts <page.html> <out dir>`.
import { mkdirSync, renameSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { createRequire } from "node:module";

const { chromium } = createRequire(import.meta.url)("playwright");
const [src, out] = process.argv.slice(2);
if (!src || !out) throw new Error("usage: entrance <page.html> <dir>");
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390,
  height: 844 }, recordVideo: { dir: out, size: { width: 390,
  height: 844 } } });
const page = await ctx.newPage();
await page.goto(`file://${resolve(src)}`);
await page.waitForTimeout(3200);
await page.mouse.wheel(0, 700);
await page.waitForTimeout(1200);
const video = page.video();
await ctx.close();
renameSync(await video.path(), join(out, `${basename(src, ".html")}.webm`));
await browser.close();
