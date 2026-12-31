// Stills of our scenes in the machine's chromium (software GL).
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { serve } from '../asset-3d/render.mjs';

const require = createRequire(import.meta.url);

/** Opens the player for each id and takes `times` stills of 1280x720. */
export async function shootScenes(root, ids, times, outDir) {
  const { chromium } = require('playwright');
  const srv = await serve(root, root);
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader',
    '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const done = {};
  try {
    for (const id of ids) {
      const page = await browser.newPage({ viewport: { width: 1280,
        height: 720 } });
      const errors = [];
      page.on('pageerror', (e) => errors.push(String(e)));
      page.on('console', (m) => m.type() === 'error'
        && errors.push(m.text()));
      await page.goto(`http://127.0.0.1:${srv.address().port}/tools/lib/`
        + `scenes/player.html?scene=${id}`);
      await page.waitForFunction('window.mfReady === true', null,
        { timeout: 120000 });
      const files = [];
      for (const [i, t] of times.entries()) {
        await page.evaluate((s) => window.mfScene.frame(s), t);
        const f = path.join(outDir, `${id}-${i + 1}.jpg`);
        fs.mkdirSync(outDir, { recursive: true });
        await page.screenshot({ path: f, type: 'jpeg', quality: 90 });
        files.push(f);
      }
      await page.close();
      if (errors.length) throw new Error(`${id}: ${errors.join(' | ')}`);
      done[id] = files;
    }
  } finally {
    await browser.close();
    srv.close();
  }
  return done;
}

/** One page of the repository (served from its root) at 1440x900. */
export async function shootHtml(root, rel, out) {
  const { chromium } = require('playwright');
  const srv = await serve(root, root);
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader',
    '--enable-unsafe-swiftshader'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1440,
      height: 900 } });
    await page.goto(`http://127.0.0.1:${srv.address().port}/${rel}`);
    await page.waitForLoadState('networkidle');
    fs.mkdirSync(path.dirname(out), { recursive: true });
    await page.screenshot({ path: out, type: 'jpeg', quality: 90 });
  } finally {
    await browser.close();
    srv.close();
  }
  return out;
}
