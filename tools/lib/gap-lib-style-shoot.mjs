// The browser side of the W-GAP-LIB-STYLE proof: serves the assembled
// pages, opens each at a phone and a desktop width in headless
// Chromium (software WebGL2), and measures what a person would see.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';

const req = createRequire(path.resolve('packages/env-scenes/package.json'));
const CHROME = process.env.CHROMIUM_PATH ?? '/opt/pw-browsers/chromium';
export const SIZES = [{ w: 390, h: 844 }, { w: 1440, h: 900 }];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript',
  '.webp': 'image/webp', '.json': 'application/json' };

export function serve(root) {
  const s = http.createServer((q, r) => {
    if (q.url === '/favicon.ico') { r.writeHead(204); return r.end(); }
    const f = path.join(root, decodeURIComponent(q.url.split('?')[0]));
    const file = fs.existsSync(f) && fs.statSync(f).isDirectory()
      ? path.join(f, 'index.html') : f;
    if (!file.startsWith(root) || !fs.existsSync(file)) {
      r.writeHead(404); return r.end();
    }
    r.writeHead(200, { 'content-type': TYPES[path.extname(file)]
      ?? 'application/octet-stream' });
    r.end(fs.readFileSync(file));
  });
  return new Promise((ok) => s.listen(0, '127.0.0.1', () => ok(s)));
}

export async function launch() {
  const { chromium } = req('playwright-core');
  return chromium.launch({ executablePath: CHROME, args: ['--no-sandbox',
    '--use-gl=angle', '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader'] });
}

const std = (png) => Number(execFileSync('convert', [png, '-format',
  '%[fx:standard_deviation]', 'info:']).toString());

/** Opens one page at one size; returns what was seen and writes a webp. */
export async function shoot(browser, url, size, file, opt = {}) {
  const page = await browser.newPage({ viewport: { width: size.w,
    height: size.h }, reducedMotion: opt.reduced ? 'reduce' : 'no-preference',
  javaScriptEnabled: !opt.noScript });
  const errors = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForTimeout(opt.noScript ? 300 : 2200);
  if (opt.scroll) await scrollThrough(page);
  const states = await page.$$eval('[data-mf-block]', (n) => n.map(
    (x) => x.getAttribute('data-mf-state') ?? 'none'));
  const extra = opt.probe ? await page.evaluate(opt.probe) : {};
  const png = file.replace(/\.webp$/, '.png');
  await page.screenshot({ path: png, fullPage: !!opt.full });
  await page.close();
  const blank = std(png);
  execFileSync('convert', [png, '-quality', '68', file]);
  fs.rmSync(png);
  return { size: `${size.w}x${size.h}`, states, errors, std: +blank
    .toFixed(4), bytes: fs.statSync(file).size, extra,
  sha256: crypto.createHash('sha256').update(fs.readFileSync(file))
    .digest('hex').slice(0, 16) };
}

async function scrollThrough(page) {
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += 300) {
    await page.evaluate((v) => window.scrollTo(0, v), y);
    await page.waitForTimeout(120);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(500);
}
