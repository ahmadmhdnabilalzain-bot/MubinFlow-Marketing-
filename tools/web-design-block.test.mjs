// A library design on a built page (LEDGER 4yk): the maker places it by
// id on the shader-extra block, only its own shader ships, the side the
// words sit on follows the page's direction, the page's pause control
// holds it, and an unknown id is refused in words.
import test, { keep, launch } from './lib/web-browser-testkit.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { assemble } from './lib/web-assemble.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'wdb-'));
const page = (lang, props) => '<!doctype html>\n<html lang="' + lang
  + '" dir="' + (lang === 'ar' ? 'rtl' : 'ltr') + '"><head>'
  + '<meta charset="utf-8"><title>T</title></head><body style="margin:0">'
  + '<div data-mf-block="shader-extra" data-mf-props=\''
  + JSON.stringify(props) + "' style=\"width:640px;height:360px\">"
  + '<p>Words</p></div></body></html>';
const build = async (lang, props) => {
  const dir = tmp();
  const r = await assemble(page(lang, props), { dir, files: [] });
  if (r.ok) fs.writeFileSync(path.join(dir, 'index.html'), r.html);
  return { ...r, dir };
};

test('an unknown design is refused in words', async () => {
  const r = await build('en', { design: 'no-such-thing' });
  assert.equal(r.ok, false);
  assert.match(r.faults.join(' '), /design "no-such-thing" is not one of/);
});

test('only the placed design ships in the runtime', async () => {
  const r = await build('en', { design: 'sun-gate' });
  assert.equal(r.ok, true, JSON.stringify(r.faults));
  assert.match(r.html, /data-mf-props='[^']*"baked"/);
  const code = fs.readFileSync(path.join(r.dir, r.runtime.file), 'utf8');
  // the design's own shader travels on the mount, no other in the script
  // text only the library's designs hold
  assert.doesNotMatch(code, /p\.x-=side\(\)\*a\*\.42/);
  assert.match(r.html, /p\.x-=side\(\)\*a\*\.42/);
});

test('a shader page carries no design it did not place', async () => {
  // the catalogue is for the agents: it must never reach a visitor
  const r = await build('en', {});
  assert.equal(r.ok, true, JSON.stringify(r.faults));
  assert.ok(r.runtime.gzip < 45000, `${r.runtime.gzip} gzip bytes`);
});

const serve = (dir) => new Promise((ok) => {
  const s = http.createServer((q, res) => {
    const p = (q.url ?? '/').split('?')[0];
    const f = path.join(dir, p === '/' ? 'index.html' : p);
    if (!fs.existsSync(f) || fs.statSync(f).isDirectory())
      return res.writeHead(p === '/favicon.ico' ? 204 : 404).end();
    res.writeHead(200, { 'content-type': f.endsWith('.js')
      ? 'text/javascript' : 'text/html; charset=utf-8' })
      .end(fs.readFileSync(f));
  });
  s.listen(0, '127.0.0.1', () => ok(s));
});

/** Mean brightness of the left and right fifths of the drawn canvas. */
const SIDES = () => {
  const cv = document.querySelector('[data-mf-block] canvas');
  const c = document.createElement('canvas');
  c.width = 100; c.height = 50;
  const g = c.getContext('2d');
  g.drawImage(cv, 0, 0, 100, 50);
  const mean = (x) => { const d = g.getImageData(x, 0, 20, 50).data;
    let n = 0; for (let i = 0; i < d.length; i += 4)
      n += d[i] + d[i + 1] + d[i + 2];
    return n / (d.length / 4); };
  return { left: mean(0), right: mean(80), shot: cv.toDataURL() };
};

async function open(lang, props) {
  const r = await build(lang, props);
  assert.equal(r.ok, true, JSON.stringify(r.faults));
  const server = keep(await serve(r.dir));
  const req = createRequire(path.resolve('packages/site-runtime/package.json'));
  const { findChromium } = await import(
    '../packages/site-look/src/chromium.ts');
  const browser = await launch(req('playwright-core').chromium, {
    executablePath: await findChromium(), args: ['--use-gl=angle',
      '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
      '--ignore-gpu-blocklist'] });
  const p = await browser.newPage({ viewport: { width: 800, height: 500 } });
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(`http://127.0.0.1:${server.address().port}/`);
  await p.waitForFunction(() => window.__mf?.done);
  await p.waitForTimeout(500);
  return { p, errors, close: async () => { await browser.close();
    server.close(); } };
}

for (const [lang, calm, busy] of [['en', 'left', 'right'],
  ['ar', 'right', 'left']]) {
  test(`built ${lang} page: the calm side follows the direction, and `
    + 'pause holds it', async () => {
    const o = await open(lang, { design: 'sun-gate' });
    try {
      assert.equal(await o.p.getAttribute('[data-mf-block]',
        'data-mf-state'), 'mounted');
      const a = await o.p.evaluate(SIDES);
      // the gate stands away from the words: that side is brighter
      assert.ok(a[busy] > a[calm] + 3, `${a.left} ${a.right}`);
      await o.p.click('[data-mf-pause]');
      await o.p.waitForTimeout(200);
      const held = await o.p.evaluate(SIDES);
      await o.p.waitForTimeout(600);
      assert.equal((await o.p.evaluate(SIDES)).shot, held.shot);
      assert.deepEqual(o.errors, []);
    } finally { await o.close(); }
  });
}

test('a side the maker names wins over the direction', async () => {
  const o = await open('ar', { design: 'sun-gate', textSide: 'left' });
  try {
    const a = await o.p.evaluate(SIDES);
    assert.ok(a.right > a.left + 3, `${a.left} ${a.right}`);
  } finally { await o.close(); }
});
