// The site check and the requests a page starts (W-RED-TOOLS-2): a
// request the page itself cancels is no fault while the file is there;
// a missing file and a file that never arrives still fail.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { launchQa, siteQaFaults } from './lib/site-qa.mjs';
import { requestWatch } from './lib/site-qa-requests.mjs';

const page = (script, extra = '') => `<!doctype html><html lang="en"><head>
<meta charset="utf-8"><title>Shop</title><meta name="viewport"
content="width=device-width, initial-scale=1">
<link rel="icon" href="data:,">${extra}</head><body><main><h1>Shop</h1>
</main><script>${script}</script></body></html>`;

async function faults(html, files = {}, width = 390) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-req-'));
  fs.writeFileSync(path.join(dir, 'index.html'), html);
  for (const [n, b] of Object.entries(files)) {
    fs.writeFileSync(path.join(dir, n), b);
  }
  try {
    return await siteQaFaults(path.join(dir, 'index.html'),
      { widths: [width] });
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}
const CANCEL = "const c = new AbortController(); fetch('m.glb', "
  + "{ signal: c.signal }).catch(() => {}); c.abort();";
const requests = (got) => got.filter((f) => /request/.test(f));

test('a model the page cancels, and that is there, is no fault',
  async () => {
    const got = await faults(page(CANCEL), { 'm.glb': 'x'.repeat(2e6) });
    assert.deepEqual(requests(got), []);
  });

test('a cancelled model that is not there still fails', async () => {
  const got = await faults(page(CANCEL));
  assert.match(requests(got).join(), /m\.glb/);
});

test('a model that never arrives within the limit fails', async () => {
  const server = http.createServer((q, res) => {
    if (q.url === '/m.glb') return;
    res.writeHead(200, { 'content-type': 'text/html' });
    res.end(page("fetch('m.glb');"));
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await launchQa();
  try {
    const ctx = await browser.newContext();
    const tab = await ctx.newPage();
    const out = [];
    const settle = requestWatch(tab, base, out);
    await tab.goto(`${base}/`);
    await settle(ctx, 1000);
    assert.match(out.join(), /m\.glb never arrived within 1 s/);
  } finally {
    await browser.close();
    server.closeAllConnections();
    server.close();
  }
});

// the skip link shows only when focused, nearer the edge than the grid
const SKIP = `<style>a.skip{position:absolute;left:-9999px}
a.skip:focus{left:20px;top:8px;min-width:88px;min-height:44px}
button{margin:0 0 0 200px;min-width:88px;min-height:44px}</style>`;

test('focus left behind by the keyboard walk is not measured', async () => {
  // as a slow machine leaves it: a control mounts late, so the walk's
  // last Tab rests on the skip link
  const html = page("addEventListener('keyup', () => document"
    + ".querySelector('.skip').focus());", SKIP).replace('<main>',
    '<a class="skip" href="#m">Skip to content</a>'
    + '<main id="m" class="wrap" style="margin:0 100px">'
    + '<button>A</button>');
  const got = await faults(html, {}, 1440);
  assert.deepEqual(got.filter((f) => /Skip to content.*edge/.test(f)), []);
});
