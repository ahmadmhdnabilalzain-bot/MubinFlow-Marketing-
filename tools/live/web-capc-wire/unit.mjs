// A tiny browser harness for the fx modules (W-CAPC-WIRE): the modules
// are bundled by the page runtime's own bundler, put on window.fx in a
// headless Chromium page, and a test drives them with page.evaluate.
import path from 'node:path';
import { createRequire } from 'node:module';
import { launch } from '../../lib/web-browser-keep.mjs';
import { bundle } from '../../lib/web-bundle.mjs';

const ENTRY = `
import * as gallery from "@rt/fx/gallery-fx";
import * as swap from "@rt/fx/text-swap";
import * as cycle from "@rt/fx/text-cycle";
import * as marks from "@rt/fx/text-marks";
import * as gl from "@rt/fx/text-gl";
(window as any).fx = { gallery, swap, cycle, marks, gl };`;

/** Opens `html` with window.fx on it; `go(page)`; closes the browser. */
export async function withFx(html, go) {
  const { findChromium } = await import(
    '../../../packages/site-look/src/chromium.ts');
  const req = createRequire(path.resolve('packages/site-runtime/package.json'));
  const browser = await launch(req('playwright-core').chromium, {
    executablePath: await findChromium(),
    args: ['--use-gl=angle', '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  try {
    const page = await browser.newPage({ viewport: { width: 800,
      height: 600 } });
    await page.setContent(html);
    await page.addScriptTag({ content: (await bundle(ENTRY)).toString() });
    return await go(page);
  } finally { await browser.close(); }
}

export const findable = async () => {
  try {
    return await (await import('../../../packages/site-look/src/chromium.ts'))
      .findChromium();
  } catch { return null; }
};
