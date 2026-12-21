// Renders one set of frames to raw RGBA files, for a before and after
// comparison of the GLSL (follow-ups 3B, item 1): every site-shaders
// preset, every library shader and every look, in headless Chromium
// (software WebGL2). Run it on the base commit and again on the change,
// then compare the two folders with live/snap-compare.ts.
//   tsx live/snap-all.ts <outDir> [site,lib,looks]
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";
import { MARKETING_DEMOS, marketingAtlasFile }
  from "../../site-shaders/src/demo";
import { renderFrame } from "../../site-shaders/src/render";
import looksJson from "../src/looks/looks.json";
import { bundle, openPage } from "./bundle";
import { looksBundle } from "./looks-bundle";

const out = path.resolve(process.argv[2] ?? "snap");
const parts = (process.argv[3] ?? "site,lib,looks").split(",");
mkdirSync(out, { recursive: true });
const save = (name: string, px: ArrayLike<number>) =>
  writeFileSync(path.join(out, `${name}.raw`), Uint8Array.from(px));
const atlas = (f: string) => "data:image/jpeg;base64," + readFileSync(
  path.join(import.meta.dirname, "../../site-shaders/demo", f))
  .toString("base64");

async function site(): Promise<void> {
  for (const d of MARKETING_DEMOS) {
    const view = d.atlas || d.env || d.art
      ? { atlas: atlas(marketingAtlasFile(d)) } : {};
    for (const t of [0.7, 2.3]) {
      const f = await renderFrame(d.name, d.hexes, { w: 160, h: 120 }, t,
        view);
      if (f) save(`site-${d.name}-${t}`, f.rgba);
    }
  }
}

type Live = { LIVE: { pixels: (...a: unknown[]) => number[] };
  MF: { MARKETING_SHADERS: { id: string; stillAt: number }[] } };

async function lib(): Promise<void> {
  const { browser, page } = await openPage(await bundle());
  const ids = await page.evaluate(() => (globalThis as unknown as Live)
    .MF.MARKETING_SHADERS.map((s) => [s.id, s.stillAt] as const));
  for (const [id, at] of ids) for (const t of [at, at + 1.7]) {
    save(`lib-${id}-${t}`, await page.evaluate(([i, tt]) =>
      (globalThis as unknown as Live).LIVE.pixels(i, tt, {}, 128, 72),
    [id, t] as const));
  }
  await browser.close();
}

async function looks(): Promise<void> {
  const browser = await chromium.launch({
    executablePath: process.env["CHROMIUM_PATH"] ?? "/opt/pw-browsers/chromium",
    args: ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader",
      "--enable-unsafe-swiftshader"] });
  const page = await browser.newPage();
  await page.goto("about:blank");
  await page.addScriptTag({ content: await looksBundle() });
  for (const row of looksJson) for (const t of [1.1, 4.3]) {
    save(`look-${row.id}-${t}`, await page.evaluate(([r, tt]) =>
      (globalThis as unknown as { LOOKS: { pixels: (...a: unknown[]) =>
        number[] } }).LOOKS.pixels(r, {}, tt, 96, 72), [row, t] as const));
  }
  await browser.close();
}

if (parts.includes("site")) await site();
if (parts.includes("lib")) await lib();
if (parts.includes("looks")) await looks();
console.log("done", out);
