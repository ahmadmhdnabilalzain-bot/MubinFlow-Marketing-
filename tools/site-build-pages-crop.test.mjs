// On a phone a screen's first letter is never cut: measured in a browser
// on a real screen, after the picture step, in both page directions.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { pictureFaults } from './lib/site-qa-more.mjs';
import { readPictures } from './lib/site-qa-read.mjs';
import { optimisePictures } from './lib/site-images.mjs';
import { focusScreens } from './lib/site-build/pages/focus.mjs';
import { panel } from './lib/site-build/pages/panel.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const sharp = createRequire(new URL('../packages/asset-pipe/package.json',
  import.meta.url))('sharp');
const SHOT = 'docs/briefs/site-v3-client/screens/insurance-brokers/'
  + 'company-fleet.webp';
const css = fs.readFileSync(new URL('./lib/site-build/pages/product.css',
  import.meta.url), 'utf8');

/** The first column with ink in the crop's heading, in its pixels. */
async function firstInk(file, width) {
  const { data, info } = await sharp(file).extract({ left: 0, top: 0,
    width, height: 90 }).grayscale().raw()
    .toBuffer({ resolveWithObject: true });
  for (let x = 1; x < info.width; x++) {
    for (let y = 0; y < info.height; y++) {
      const at = y * info.width + x;
      if (Math.abs(data[at] - data[at - 1]) > 60) return x;
    }
  }
  return info.width;
}

async function built() {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'crop-'));
  await sharp(SHOT).resize({ width: 2000 }).png()
    .toFile(path.join(out, 'fleet.png'));
  const screens = await focusScreens(out,
    { fleet: { src: 'fleet.png', w: 2000, h: 1250 } }, ['fleet']);
  const body = panel(screens.fleet, 'pp-shot', 'Fleet', { crop: true,
    eager: true });
  for (const dir of ['ltr', 'rtl']) {
    fs.writeFileSync(path.join(out, `${dir}.html`), await optimisePictures(
      out, `<!doctype html><html dir="${dir}"><meta name="viewport" `
      + `content="width=device-width"><style>*{box-sizing:border-box}${css
      }</style><body>${body}</body></html>`));
  }
  return { out, focus: screens.fleet.focus };
}

const served = (dir) => new Promise((ok) => {
  const s = http.createServer((q, r) => {
    const file = path.join(dir, q.url);
    if (!fs.existsSync(file)) return r.writeHead(404).end();
    const type = { '.html': 'text/html', '.avif': 'image/avif',
      '.webp': 'image/webp', '.png': 'image/png' }[path.extname(file)];
    r.writeHead(200, { 'content-type': type });
    return r.end(fs.readFileSync(file));
  }).listen(0, () => ok(s));
});

test('a phone shows the crop from before its first letter', async () => {
  const { out, focus } = await built();
  const server = await served(out);
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 390,
      height: 844 } });
    for (const dir of ['ltr', 'rtl']) {
      await page.goto(`http://127.0.0.1:${server.address().port}/${dir
      }.html`);
      const seen = await page.$eval('img', async (img) => {
        await img.decode();
        const { clientWidth: w, clientHeight: h } = img;
        const k = Math.max(w / img.naturalWidth, h / img.naturalHeight);
        const x = parseFloat(getComputedStyle(img).objectPosition) / 100;
        return { src: img.currentSrc, cut: (img.naturalWidth * k - w) * x };
      });
      assert.match(seen.src, /fleet-focus\.webp$/, dir);
      assert.ok(Math.abs(seen.cut) < 1, `${dir}: ${seen.cut} px cut`);
    }
    // the site's own picture gate, at its two widths
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(`http://127.0.0.1:${server.address().port}/ltr.html`,
        { waitUntil: 'load' });
      assert.deepEqual(pictureFaults(await page.evaluate(readPictures)), [],
        `${width} px`);
    }
    const found = await sharp(path.join(out, focus.src)).metadata();
    const ink = await firstInk(path.join(out, focus.src), found.width);
    assert.ok(ink >= 8 && ink < found.width / 4, `margin ${ink}`);
  } finally {
    await browser.close();
    server.close();
  }
});

test('a wide screen fades at its far side on a phone, so no word is cut',
  async () => {
    const css = (await import('node:fs')).readFileSync(new URL(
      './lib/site-build/base.css', import.meta.url), 'utf8');
    assert.match(css, /max-width:40rem[^@]*source\[media\][^@]*mask-image/);
  });
