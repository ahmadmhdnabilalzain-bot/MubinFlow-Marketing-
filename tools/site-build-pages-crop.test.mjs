// On a phone a screen's first letter is never cut: measured in a browser
// on a real screen, after the picture step, in both page directions.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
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

/** The first column of the heading's ink, in the source's own pixels. */
async function firstInk(file, box) {
  const { data, info } = await sharp(file).extract({ left: 0,
    top: box.top, width: box.left + box.width, height: 90 }).grayscale()
    .raw().toBuffer({ resolveWithObject: true });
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
  const body = panel(screens.fleet, 'pp-shot', 'Fleet', { crop: true });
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
      assert.ok(seen.src.endsWith(focus.src), `${dir}: ${seen.src}`);
      assert.ok(Math.abs(seen.cut) < 1, `${dir}: ${seen.cut} px cut`);
    }
    const source = path.join(out, 'fleet.png');
    const found = await sharp(path.join(out, focus.src)).metadata();
    const box = { left: 0, top: 0, width: found.width };
    const ink = await firstInk(path.join(out, focus.src),
      { ...box, top: 0 });
    assert.ok(ink >= 8 && ink < found.width / 4, `margin ${ink} of ${
      source}`);
  } finally {
    await browser.close();
    server.close();
  }
});
