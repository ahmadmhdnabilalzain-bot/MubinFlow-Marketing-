// A KTX2 model on an assembled page, in real Chromium (follow-ups 6,
// item 1): the page's own CSP carries 'wasm-unsafe-eval' (it places
// the ktx2-model block), no CSP violation is raised, a Meshopt model
// draws, and a model with KTX2 textures (which needs 'unsafe-eval' for
// the Basis transcoder, never allowed) falls back to its plain copy.
// Skipped (said so) when there is no toktx encoder or no Chromium.
import test, { keep, launch } from './lib/web-browser-testkit.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { register } from 'tsx/esm/api';
import { assemble } from './lib/web-assemble.mjs';

register();
const rt = createRequire(path.resolve('packages/site-runtime/package.json'));
const pipe = await import('../packages/asset-pipe/src/index.ts');
let chromium = null;
try {
  chromium = await (await import('../packages/site-look/src/chromium.ts'))
    .findChromium();
} catch { chromium = null; }
const skip = !pipe.hasToktx() ? 'no toktx encoder here'
  : !chromium ? 'no Chromium here' : false;

const serve = (dir) => new Promise((ok) => {
  const s = http.createServer((q, r) => {
    const p = decodeURIComponent((q.url ?? '/').split('?')[0]);
    const f = path.join(dir, p === '/' ? 'index.html' : p);
    if (p === '/favicon.ico') return r.writeHead(204).end();
    if (!f.startsWith(dir) || !fs.existsSync(f)
      || !fs.statSync(f).isFile()) return r.writeHead(404).end();
    const type = { '.html': 'text/html', '.js': 'text/javascript',
      '.wasm': 'application/wasm', '.glb': 'model/gltf-binary' }[
      path.extname(f)] ?? 'application/octet-stream';
    r.writeHead(200, { 'content-type': type }).end(fs.readFileSync(f));
  });
  s.listen(0, '127.0.0.1', () => ok(s));
});

const MOUNT = (url) => '<!doctype html><html lang="en" dir="ltr"><head>'
  + '<meta charset="utf-8"><title>T</title></head><body style="margin:0">'
  + '<div data-mf-block="ktx2-model" style="height:480px" '
  + `data-mf-props='{"url":"${url}","fallbackUrl":"models/block-webp.glb"}'>`
  + '<p>A stone block.</p></div></body></html>';

async function drawn(url) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mf-ktx2-page-'));
  const block = pipe.SAMPLES.find((s) => s.name === 'architectural-block');
  const o = { outDir: path.join(dir, 'models') };
  await pipe.buildSample({ ...block, name: 'block-ktx2' },
    { ...o, textures: 'ktx2' });
  await pipe.buildSample({ ...block, name: 'block-webp' },
    { ...o, textures: 'webp' });
  const files = ['models/block-ktx2.glb', 'models/block-webp.glb'];
  const r = await assemble(MOUNT(url), { dir, files });
  assert.equal(r.ok, true, JSON.stringify(r.faults));
  assert.match(r.html, /script-src 'sha256-[^']+' 'wasm-unsafe-eval'/);
  fs.writeFileSync(path.join(dir, 'index.html'), r.html);
  const srv = keep(await serve(dir));
  const browser = await launch(rt('playwright-core').chromium, {
    executablePath: chromium, args: ['--use-gl=angle',
      '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
      '--ignore-gpu-blocklist'] });
  try {
    const page = await browser.newPage({ viewport: { width: 900,
      height: 600 } });
    const errs = [];
    page.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
    page.on('pageerror', (e) => errs.push(String(e.stack || e)));
    await page.goto(`http://127.0.0.1:${srv.address().port}/`);
    const mount = page.locator('[data-mf-block="ktx2-model"]');
    await page.waitForFunction(() => document.querySelector(
      '[data-mf-block] canvas[data-via]') || document.querySelector(
      '[data-mf-why]'), null, { timeout: 90000 });
    assert.equal(await mount.getAttribute('data-mf-state'), 'mounted',
      `${await mount.getAttribute('data-mf-why')} ${errs.join('|')}`);
    const via = await page.locator('canvas[data-via]').getAttribute(
      'data-via');
    await page.waitForTimeout(1500);
    const shot = await page.locator('canvas[data-via]').screenshot();
    const sharp = createRequire(path.resolve(
      'packages/asset-pipe/package.json'))('sharp');
    const st = await sharp(shot).stats();
    return { via, errs, spread: Math.max(...st.channels.map(
      (c) => c.stdev)) };
  } finally { await browser.close(); srv.close(); }
}

test('a Meshopt model draws on a page with the wasm CSP', { skip,
  timeout: 240000 }, async () => {
  const r = await drawn('models/block-webp.glb');
  assert.deepEqual(r.errs, [], 'no console or CSP error');
  assert.equal(r.via, 'compressed');
  assert.ok(r.spread > 3, `the canvas holds a picture (${r.spread})`);
});

test('a model with KTX2 textures falls back to its plain copy', { skip,
  timeout: 240000 }, async () => {
  const r = await drawn('models/block-ktx2.glb');
  assert.equal(r.via, 'fallback');
  assert.ok(r.spread > 3, `the canvas holds a picture (${r.spread})`);
});
