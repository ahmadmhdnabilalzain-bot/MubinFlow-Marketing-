// Reduced motion changed after the page loaded (follow-ups 6, item 7):
// the runtime follows the media query's change event, so every block
// is mounted again with the new setting. Real Chromium; skipped (said
// so) when there is none.
import test, { keep, launch } from './lib/web-browser-testkit.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { assemble } from './lib/web-assemble.mjs';

let chromium = null;
try {
  chromium = await (await import('../packages/site-look/src/chromium.ts'))
    .findChromium();
} catch { chromium = null; }

const PAGE = '<!doctype html><html lang="en" dir="ltr"><head>'
  + '<meta charset="utf-8"><title>T</title></head><body>'
  + '<div data-mf-block="shader-vortex" style="min-height:240px">'
  + '<p>Ink words stay readable.</p></div></body></html>';

const serve = (dir) => new Promise((ok) => {
  const s = http.createServer((q, r) => {
    const p = (q.url ?? '/').split('?')[0];
    if (p === '/favicon.ico') return r.writeHead(204).end();
    const f = path.join(dir, p === '/' ? 'index.html' : p);
    if (!fs.existsSync(f)) return r.writeHead(404).end();
    r.writeHead(200, { 'content-type': f.endsWith('.js')
      ? 'text/javascript' : 'text/html' }).end(fs.readFileSync(f));
  });
  s.listen(0, '127.0.0.1', () => ok(s));
});

test('a reduced-motion change after mount mounts the blocks again',
  { skip: chromium ? false : 'no Chromium here', timeout: 120000 },
  async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mf-rm-'));
    const r = await assemble(PAGE, { dir, files: [] });
    assert.equal(r.ok, true, JSON.stringify(r.faults));
    fs.writeFileSync(path.join(dir, 'index.html'), r.html);
    const srv = keep(await serve(dir));
    const rt = createRequire(path.resolve('packages/site-runtime/'
      + 'package.json'));
    const browser = await launch(rt('playwright-core').chromium, {
      executablePath: chromium, args: ['--use-gl=angle',
        '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
    try {
      const page = await browser.newPage();
      const errs = [];
      page.on('pageerror', (e) => errs.push(String(e)));
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await page.goto(`http://127.0.0.1:${srv.address().port}/`);
      await page.waitForFunction(() => window.__mf?.done, null,
        { timeout: 60000 });
      assert.equal(await page.evaluate(() => window.__mf.reduced), false);
      assert.equal(await page.evaluate(() => window.__mf.remounts ?? 0), 0);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.waitForFunction(() => window.__mf.reduced === true
        && window.__mf.done, null, { timeout: 30000 });
      assert.equal(await page.evaluate(() => window.__mf.remounts), 1);
      assert.equal(await page.locator('[data-mf-block]').getAttribute(
        'data-mf-state'), 'mounted');
      assert.ok(await page.locator('[data-mf-block] canvas').count() <= 1,
        'one canvas at most: the first mount was put away');
      assert.deepEqual(errs, []);
    } finally { await browser.close(); srv.close(); }
  });
