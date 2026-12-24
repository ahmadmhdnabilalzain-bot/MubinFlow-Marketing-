// The cursor-piece block reaches a page through the assembler: one of
// the 41 cursors is drawn over the mount. Each refusal and each browser
// fact below fails when the block is not wired in (registry, catalogue
// or check). A browser opens the built page for touch, reduced motion
// and a desktop pointer.
import test, { keep, launch } from './lib/web-browser-testkit.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { assemble } from './lib/web-assemble.mjs';

const chrome = fs.existsSync(process.env.CHROMIUM_PATH
  ?? '/opt/pw-browsers/chromium');
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'wcp-'));
const page = (props) => '<!doctype html><html lang="en" dir="ltr"><head>'
  + '<meta charset="utf-8"><meta name="viewport" content="width=device-'
  + 'width,initial-scale=1"><title>T</title></head><body style="margin:0">'
  + '<h1>Marsa Roasters</h1><div data-mf-block="cursor-piece" '
  + `data-mf-props='${JSON.stringify(props)}' style="height:240px">`
  + '<p>Thursday roast</p><a href="/menu">Menu</a></div></body></html>';
const said = async (props) => {
  const r = await assemble(page(props), { dir: tmp(), files: [] });
  return { ok: r.ok, text: String(r.faults ?? '') };
};

test('an unknown cursor id is refused', async () => {
  const r = await said({ cursor: 'teapot' });
  assert.equal(r.ok, false);
  assert.match(r.text, /cursor-piece\.props\.cursor/);
});

test('an unknown tune key is refused, naming the cursor\'s keys',
  async () => {
    const r = await said({ cursor: 'crosshair', tune: { sparkle: 3 } });
    assert.equal(r.ok, false);
    assert.match(r.text, /unknown setting: sparkle; crosshair takes colour0/);
    assert.match(r.text, /size/);
  });

test('a beige colour is refused; a grey one is placed', async () => {
  const bad = await said({ cursor: 'crosshair', tune: { colour0: '#f6efe0' } });
  assert.equal(bad.ok, false);
  assert.match(bad.text, /colour0 #f6efe0 is beige/);
  const ok = await said({ cursor: 'crosshair', tune: { colour0: '#e4e7eb' } });
  assert.equal(ok.ok, true, ok.text);
});

const DRAWN = ['y2k-bunny', 'y2k-cherry', 'kitty', 'peepers', 'butterfly',
  'eyes', 'bit-pencil', 'spring-chain', 'y2k-arrow', 'bit-heart',
  'y2k-heart-arrow', 'y2k-star',
  // drawn liquid and cloth are refused with the other drawn pictures
  'fluid', 'fluid-smoke', 'ink-fluid', 'cloth',
  // fields, trails and bursts drawn in code are pictures too
  'stardust', 'particle-web', 'ascii-field', 'swirl', 'pixel-trail',
  'click-burst', 'dot-grid-warp', 'dot-trail',
  // particle and object cursors, and arrows that carry a drawn scene
  'ghost', 'silky', 'rope', 'squish', 'magnet-lines', 'aero-arrow',
  'custom-pointer'];

const LENS = ['liquid-glass', 'liquid-glass-trail', 'shockwave'];

test('every cursor that draws no object is placed', async () => {
  const lib = await import('../packages/cursor-library/src/cursors/index.ts');
  assert.equal(lib.MARKETING_CURSORS.length, 41);
  for (const c of lib.MARKETING_CURSORS) {
    const r = await said({ cursor: c.id });
    // a lens only bends a real picture: with none under it, refused
    if (LENS.includes(c.id)) {
      assert.equal(r.ok, false, c.id);
      assert.match(r.text, /without a real picture under it/);
      continue;
    }
    assert.equal(r.ok, !DRAWN.includes(c.id), `${c.id}: ${r.text}`);
    if (DRAWN.includes(c.id)) assert.match(r.text, /never drawn in code/);
  }
});

async function serve(props) {
  const dir = tmp();
  const r = await assemble(page(props), { dir, files: [] });
  assert.equal(r.ok, true, String(r.faults));
  fs.writeFileSync(path.join(dir, 'index.html'), r.html);
  return { r, dir, srv: await new Promise((ok) => {
    const s = http.createServer((q, res) => {
      const p = (q.url ?? '/').split('?')[0];
      if (p === '/favicon.ico') return res.writeHead(204).end();
      const f = path.join(dir, p === '/' ? 'index.html' : p);
      if (!fs.existsSync(f)) return res.writeHead(404).end();
      res.writeHead(200, { 'content-type': f.endsWith('.js')
        ? 'text/javascript' : 'text/html' }).end(fs.readFileSync(f));
    });
    s.listen(0, '127.0.0.1', () => ok(s));
  }) };
}

test('the page keeps its native cursor without script, and mounts '
  + 'nothing on touch or under reduced motion', { skip: !chrome },
async () => {
  const req = createRequire(path.resolve('packages/site-runtime/'
    + 'package.json'));
  const { chromium } = req('playwright-core');
  const { findChromium } = await import(
    '../packages/site-look/src/chromium.ts');
  const { r, srv } = await serve({ cursor: 'crosshair' });
    keep(srv);
  assert.doesNotMatch(r.html.replace(/<script[\s\S]*?<\/script>/g, ''),
    /cursor\s*:\s*none/i, 'no script-free page hides the pointer');
  const browser = await launch(chromium, {
    executablePath: await findChromium() });
  const url = `http://127.0.0.1:${srv.address().port}/`;
  const facts = {};
  for (const [name, o] of [
    ['desktop', { viewport: { width: 1440, height: 800 } }],
    ['touch', { viewport: { width: 390, height: 800 }, hasTouch: true,
      isMobile: true }],
    ['reduced', { viewport: { width: 1440, height: 800 },
      reducedMotion: 'reduce' }]]) {
    const ctx = await browser.newContext(o);
    const pg = await ctx.newPage();
    const errs = [];
    pg.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    pg.on('pageerror', (e) => errs.push(String(e)));
    await pg.goto(url);
    await pg.waitForFunction('window.__mf && window.__mf.done');
    if (name === 'desktop') await pg.mouse.move(300, 100);
    facts[name] = await pg.evaluate(() => ({
      canvases: document.querySelectorAll('[data-mf-block] canvas').length,
      state: document.querySelector('[data-mf-block]')
        .getAttribute('data-mf-state'),
      native: getComputedStyle(document.querySelector('[data-mf-block]'))
        .cursor }));
    facts[name].errs = errs;
    await ctx.close();
  }
  await browser.close(); srv.close();
  assert.equal(facts.desktop.canvases, 1);
  assert.equal(facts.touch.canvases, 0);
  assert.equal(facts.reduced.canvases, 0);
  for (const k of ['desktop', 'touch', 'reduced']) {
    assert.equal(facts[k].state, 'mounted');
    assert.deepEqual(facts[k].errs, [], k);
  }
  assert.notEqual(facts.touch.native, 'none');
  assert.notEqual(facts.reduced.native, 'none');
});
