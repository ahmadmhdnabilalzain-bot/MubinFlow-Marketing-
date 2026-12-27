// A heavy page runtime (a live 3D scene) is not loaded with the page: a
// small entry fetches it after the page has shown, under the same policy
// that names every script by its hash. A light runtime stays one file.
import test, { launch } from './lib/web-browser-testkit.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { splitRuntime } from './lib/web-split.mjs';
import { assembledFaults, cspOf, LIMITS } from './lib/web-assemble.mjs';
import { optimiseSite } from './lib/site-optimise.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const HEAVY = `window.ran=(window.ran??0)+1;/*${'x'.repeat(300 * 1024)}*/`;

/** A built page with one block and the runtime `code` beside it. */
function built(code) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'split-'));
  const made = splitRuntime(dir, 'mf-en-index.js', code, true);
  const html = `<!doctype html><html><head>\n<meta `
    + `http-equiv="Content-Security-Policy"\n content="${
      cspOf(made.hashes)}">\n<script src="mf-en-index.js" defer\n `
    + `integrity="${made.hashes[0]}"></script></head><body>`
    + '<div data-mf-block="x">words</div></body></html>';
  fs.writeFileSync(path.join(dir, 'index.html'), html);
  return { dir, html, made };
}

const faults = (s) => assembledFaults(s.html, s.dir, LIMITS,
  'mf-en-index.js');

test('a light runtime stays one file under one hash', () => {
  const s = built('window.ran=1');
  assert.equal(s.made.hashes.length, 1);
  // the page and its one runtime; the builder's own list is a dot file
  assert.deepEqual(fs.readdirSync(s.dir).filter((f) => !f.startsWith('.'))
    .sort(), ['index.html', 'mf-en-index.js']);
  assert.deepEqual(faults(s), []);
});

test('a build that does not ask keeps one file', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'split-'));
  assert.equal(splitRuntime(dir, 'a.js', HEAVY).hashes.length, 1);
});

test('a heavy runtime is within the page’s script budget', () => {
  const s = built(HEAVY);
  assert.equal(s.made.hashes.length, 2);
  assert.deepEqual(faults(s), []);
  assert.deepEqual(optimiseSite(s.dir).problems, []);
});

test('a changed late file is refused', () => {
  const s = built(HEAVY);
  fs.appendFileSync(path.join(s.dir, 'mf-en-index.late.js'), ';1');
  assert.match(faults(s).join(), /late/);
});

test('the late file runs in a browser under the page policy', async () => {
  const s = built(HEAVY);
  const server = http.createServer((q, r) => {
    const name = q.url === '/' ? 'index.html' : q.url.slice(1);
    const file = path.join(s.dir, name);
    if (!fs.existsSync(file)) return r.writeHead(404).end();
    r.writeHead(200, { 'content-type': name.endsWith('.js')
      ? 'text/javascript' : 'text/html' });
    return r.end(fs.readFileSync(file));
  });
  await new Promise((done) => server.listen(0, done));
  const browser = await launch(chromium);
  try {
    const page = await browser.newPage();
    await page.goto(`http://localhost:${server.address().port}/`);
    await page.waitForFunction(() => window.ran === 1, null,
      { timeout: 5000 });
  } finally {
    await browser.close();
    server.close();
  }
});
