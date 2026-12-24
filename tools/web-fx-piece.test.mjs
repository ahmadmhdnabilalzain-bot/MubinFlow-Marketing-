// The fx-piece block reaches a page through the assembler: a live 3D
// piece behind the mount. Each refusal and each browser fact below fails
// when the block is not wired in (registry, catalogue or check).
import test, { keep, launch } from './lib/web-browser-testkit.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { build, COLOURS, imgs, serve } from './live/parity-fx/kit.mjs';

const chrome = fs.existsSync(process.env.CHROMIUM_PATH
  ?? '/opt/pw-browsers/chromium');
const said = async (props, inner) => {
  const b = await build(props, inner);
  return { ok: b.r.ok, text: String(b.r.faults ?? ''), b };
};
const NAMES = ['tunnel', 'helix', 'tilt'];
const SOLID = ['blob', 'glass', 'sculpt', 'star', 'orb'];

test('every solid piece is refused with the rule', async () => {
  for (const name of SOLID) {
    const r = await said({ name, colours: COLOURS });
    assert.equal(r.ok, false, name);
    assert.match(r.text, /objects are never drawn in code/);
  }
});

test('beige, purple and a missing palette are refused', async () => {
  const own = imgs() + '<p>Words</p>';
  const beige = await said({ name: 'tilt', colours: ['#f6efe0', '#10151c'] },
    own);
  assert.match(beige.text, /beige or cream/);
  const purple = await said({ name: 'tilt', colours: ['#10151c', '#8a2be2'] },
    own);
  assert.match(purple.text, /saturated purple/);
  const none = await said({ name: 'tilt' }, own);
  assert.match(none.text, /colours needs 2 to 6 hex/);
});

test('a card piece without the order\'s own pictures is refused',
  async () => {
    for (const name of ['tunnel', 'helix', 'tilt']) {
      const r = await said({ name, colours: COLOURS }, '<p>Words</p>');
      assert.equal(r.ok, false, name);
      assert.match(r.text, /needs the order's own pictures/);
    }
    const stray = await said({ name: 'tilt', colours: COLOURS },
      '<img src="assets/other.png" alt="x"><p>Words</p>');
    assert.match(stray.text, /is not a file of this order/);
    const mute = await said({ name: 'tilt', colours: COLOURS },
      '<img src="assets/a.png"><p>Words</p>');
    assert.match(mute.text, /no alt text/);
  });

test('every allowed name is placed', async () => {
  for (const name of NAMES) {
    const r = await said({ name, colours: COLOURS }, imgs() + '<p>Words</p>');
    assert.equal(r.ok, true, `${name}: ${r.text}`);
    assert.ok(r.b.r.declared <= 20000, 'the declared budget is the block\'s');
  }
});

test('the page keeps its words and pictures without script, and '
  + 'reduced motion draws the flat ground', { skip: !chrome }, async () => {
  const b = await build({ name: 'tunnel', colours: COLOURS },
    imgs() + '<p>Thursday roast</p>');
  assert.equal(b.r.ok, true, String(b.r.faults));
  const bare = b.r.html.replace(/<script[\s\S]*?<\/script>/g, '');
  assert.match(bare, /Thursday roast/);
  assert.match(bare, /<img src="assets\/a.png" alt="Roast 1"/);
  assert.doesNotMatch(bare, /gradient/i);
  const srv = keep(await serve(b.dir, b.r.html));
  const req = createRequire(path.resolve('packages/site-runtime/'
    + 'package.json'));
  const { chromium } = req('playwright-core');
  const { findChromium } = await import(
    '../packages/site-look/src/chromium.ts');
  const browser = await launch(chromium, {
    executablePath: await findChromium(),
    args: ['--use-gl=angle', '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const url = `http://127.0.0.1:${srv.address().port}/`;
  const got = {};
  for (const [name, o] of [['live', {}], ['reduced', {
    reducedMotion: 'reduce' }]]) {
    const ctx = await browser.newContext({ viewport: { width: 390,
      height: 700 }, ...o });
    const pg = await ctx.newPage(); const errs = [];
    pg.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    pg.on('pageerror', (e) => errs.push(String(e)));
    await pg.goto(url);
    await pg.waitForFunction('window.__mf && window.__mf.done');
    await pg.waitForTimeout(300);
    got[name] = await pg.evaluate(() => {
      const h = document.querySelector('[data-mf-block]');
      return { canvases: h.querySelectorAll('canvas').length,
        bg: getComputedStyle(h).backgroundColor,
        words: h.textContent.includes('Thursday roast') };
    });
    got[name].errs = errs;
    await ctx.close();
  }
  await browser.close(); srv.close();
  assert.equal(got.live.canvases, 1);
  assert.equal(got.reduced.canvases, 0);
  assert.equal(got.reduced.bg, 'rgb(16, 21, 28)');
  for (const k of ['live', 'reduced']) {
    assert.equal(got[k].words, true);
    assert.deepEqual(got[k].errs, [], k);
  }
});

test('the light beams are drawn by code and are refused', async () => {
  const r = await said({ name: 'beams', colours: COLOURS });
  assert.equal(r.ok, false);
  assert.match(r.text, /fx-piece: name "beams" refused/);
});

test('slow frames give the piece up: the budget returns the flat '
  + 'ground', { skip: !chrome }, async () => {
  const b = await build({ name: 'tilt', colours: COLOURS },
    imgs() + '<p>Words</p>');
  const srv = keep(await serve(b.dir, b.r.html));
  const req = createRequire(path.resolve('packages/site-runtime/'
    + 'package.json'));
  const { chromium } = req('playwright-core');
  const { findChromium } = await import(
    '../packages/site-look/src/chromium.ts');
  const browser = await launch(chromium, {
    executablePath: await findChromium(),
    args: ['--use-gl=angle', '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const pg = await browser.newPage({ viewport: { width: 390, height: 700 } });
  // every frame reports 50 ms after the last: all of them are slow
  await pg.addInitScript(() => {
    const raf = window.requestAnimationFrame.bind(window); let t = 0;
    window.requestAnimationFrame = (cb) => raf(() => cb(t += 50));
  });
  await pg.goto(`http://127.0.0.1:${srv.address().port}/`);
  await pg.waitForFunction('window.__mf && window.__mf.done');
  await pg.waitForFunction(() => !document.querySelector(
    '[data-mf-block] canvas'), null, { timeout: 15000 });
  const bg = await pg.evaluate(() => getComputedStyle(document
    .querySelector('[data-mf-block]')).backgroundColor);
  await browser.close(); srv.close();
  assert.equal(bg, 'rgb(16, 21, 28)');
});
