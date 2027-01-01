// The exit prompt can show on a built page (LEDGER 4sn: the rival row
// website.overrrides.parity-utils-exit): an order places it through the
// real assembler, and in Chromium it is hidden until the pointer heads
// for the tab bar. No built page offers a consent choice, so none is
// waited for.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { assemble } from './lib/web-assemble.mjs';
import { launch } from './lib/web-browser-keep.mjs';
import { FILES, mountOf, pageOf } from './live/web-capc-wire/mounts.mjs';

const req = createRequire(path.resolve('packages/site-runtime/package.json'));
const WORDS = 'Before you go: ask for the price list.';

const serve = (dir) => new Promise((ok) => {
  const s = http.createServer((q, r) => {
    const f = path.join(dir, path.basename(q.url.split('?')[0])
      || 'index.html');
    if (!fs.existsSync(f)) return r.writeHead(404).end();
    r.writeHead(200, { 'content-type': f.endsWith('.js')
      ? 'text/javascript' : 'text/html' }).end(fs.readFileSync(f));
  });
  s.listen(0, '127.0.0.1', () => ok(s));
});

test('site-utils exit: hidden on load, shown on the first exit', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'wex-'));
  const m = mountOf('site-utils', { mode: 'exit' })
    .replace(/<p>Reading progress<\/p>/, `<p>${WORDS}</p>`);
  const built = await assemble(pageOf([], m), { dir, files: FILES });
  assert.equal(built.ok, true, JSON.stringify(built.faults));
  fs.writeFileSync(path.join(dir, 'index.html'), built.html);
  const server = await serve(dir);
  const browser = await launch(req('playwright-core').chromium, {});
  try {
    const page = await browser.newPage();
    await page.goto(`http://127.0.0.1:${server.address().port}/`);
    await page.waitForFunction(() => window.__mf?.done);
    const prompt = page.getByText(WORDS);
    assert.equal(await prompt.isVisible(), false);
    await page.evaluate(() => document.dispatchEvent(new MouseEvent(
      'mouseout', { clientY: 0, relatedTarget: null })));
    assert.equal(await prompt.isVisible(), true);
    assert.equal(await page.locator('[role=dialog]').count(), 1);
    await page.keyboard.press('Escape');
    assert.equal(await prompt.isVisible(), false);
  } finally {
    await browser.close();
    server.close();
  }
});
