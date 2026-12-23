// Whatever moves by itself on a built page can be stopped, not only
// what is drawn on a canvas (W-WAVE1, motion): a rotating line, a
// focus that walks the words, an endless border and a looping clip.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { assemble } from './lib/web-assemble.mjs';
import { serve } from './live/parity-scroll/kit.mjs';
import test, { keep, launch } from './lib/web-browser-testkit.mjs';

const { findChromium } = await import(
  '../packages/site-look/src/chromium.ts');
const exe = findChromium();
const skip = exe ? false : 'no Chromium here';
const need = createRequire(path.resolve('packages/site-runtime/package.json'));
const { chromium } = need('playwright-core');
const html = (body) => '<!doctype html><html lang="en"><head>'
  + '<meta charset="utf-8"><title>T</title></head><body style="margin:0">'
  + `${body}</body></html>`;

async function serveHtml(doc, dir) {
  const srv = keep(await serve(dir, doc));
  const browser = await launch(chromium, { executablePath: exe });
  const pg = await browser.newPage();
  await pg.goto(`http://127.0.0.1:${srv.address().port}/`);
  return pg;
}

async function built(body) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'wpm-'));
  const r = await assemble(html(body), { dir, files: [] });
  assert.equal(r.ok, true, JSON.stringify(r.faults));
  const pg = await serveHtml(r.html, dir);
  await pg.waitForFunction('window.__mf && window.__mf.done');
  return pg;
}

const mount = (id, props, inner) => `<div id="blk" data-mf-block="${id}" `
  + `data-mf-props='${JSON.stringify(props)}'>${inner}</div>`;

/** Presses Pause, then says whether `read` changed over `ms`. */
async function heldStill(pg, read, ms) {
  const btn = pg.locator('[data-mf-pause]');
  assert.equal(await btn.count(), 1, 'a pause control');
  await btn.focus(); await pg.keyboard.press('Enter');
  const before = await pg.evaluate(read);
  await pg.waitForTimeout(ms);
  assert.equal(await pg.evaluate(read), before, 'still while paused');
  await pg.keyboard.press('Enter');
  // polled from here: the page's own policy refuses a string to evaluate
  for (let k = 0; k < 40; k++) {
    if (await pg.evaluate(read) !== before) return;
    await pg.waitForTimeout(150);
  }
  assert.fail('it did not move again after Play');
}

test('a rotating line can be paused from the keyboard', { skip },
  async () => {
    const pg = await built(mount('text-swap', { mode: 'rotate', dwell: 1200 },
      '<ul><li>First line</li><li>Second line</li></ul>'));
    await heldStill(pg, () => document.querySelector('#blk').textContent,
      3000);
  });

test('a focus that walks the words can be paused', { skip }, async () => {
  const pg = await built(mount('text-marks', { mode: 'focus',
    interval: 900 }, '<p>one two three four</p>'));
  await heldStill(pg, () => [...document.querySelectorAll('[data-focus]')]
    .map((w) => w.textContent).join(), 2200);
});

test('a looping clip can be paused, and one that starts later waits',
  { skip }, async () => {
    const { build } = need('esbuild');
    const js = (await build({ stdin: { contents: 'import { anythingMoves,'
      + ' installPause, pauseControl } from "./pause"; installPause();'
      + ' pauseControl(anythingMoves([document.querySelector("#blk")]), {});',
    resolveDir: path.resolve('tools/lib/web-runtime'), loader: 'ts' },
    alias: { '@src': path.resolve('packages') },
    bundle: true, write: false, format: 'iife' })).outputFiles[0].text;
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'wpv-'));
    const pg = await serveHtml(html('<div id="blk"><video loop muted></video>'
      + `</div><script>${js}</script>`), dir);
    await pg.locator('[data-mf-pause]').click();
    const paused = await pg.evaluate(async () => {
      const v = document.querySelector('video');
      const c = document.createElement('canvas');
      c.getContext('2d').fillRect(0, 0, 8, 8);
      v.srcObject = c.captureStream(10);
      await v.play().catch(() => {});
      await new Promise((ok) => setTimeout(ok, 200));
      return v.paused;
    });
    assert.equal(paused, true);
  });

const WORDS = Array.from({ length: 8 }, (_, i) => `<span>w${i}</span>`)
  .join('');
const SWAP = mount('text-swap', { mode: 'rotate', dwell: 1200 },
  '<ul><li>one</li><li>two</li></ul>');

test('a page with several moving parts has one control', { skip },
  async () => {
    const pg = await built(`<div data-mf-block="marquee" id="m">${WORDS}`
      + `</div>${SWAP}`);
    assert.equal(await pg.locator('button').count(), 1);
    await pg.locator('[data-mf-pause]').click();
    assert.deepEqual(await pg.evaluate(() => document.getAnimations()
      .map((a) => a.playState)), ['paused']);
  });

test('the control sits in its block, round, wordless, over no words',
  { skip }, async () => {
    const pg = await built('<p style="height:1200px">above</p>' + SWAP);
    await pg.setViewportSize({ width: 390, height: 700 });
    await pg.evaluate(() => scrollTo(0, 1e6));
    await pg.waitForTimeout(100);
    const got = await pg.evaluate(() => {
      const b = document.querySelector('[data-mf-pause]');
      const host = document.querySelector('#blk');
      const at = b.getBoundingClientRect(), box = host.getBoundingClientRect();
      const r = document.createRange();
      r.selectNodeContents(host.querySelector('span'));
      return { w: at.width, h: at.height,
        inside: at.top >= box.top && at.bottom <= box.bottom,
        text: b.textContent.trim(), title: b.title,
        over: [...r.getClientRects()].some((t) => t.bottom > at.top
          && t.height > 0 && t.right > at.left && t.left < at.right) };
    });
    assert.deepEqual(got, { inside: true, w: 44, h: 44, text: '',
      title: 'Pause', over: false });
  });

test('a film with its own controls still plays while the page is paused',
  { skip }, async () => {
    const { build } = need('esbuild');
    const js = (await build({ stdin: { contents: 'import { installPause,'
      + ' pauseControl } from "./pause"; installPause();'
      + ' pauseControl(true, {});', resolveDir:
      path.resolve('tools/lib/web-runtime'), loader: 'ts' }, bundle: true,
    alias: { '@src': path.resolve('packages') }, write: false,
    format: 'iife' })).outputFiles[0].text;
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'wpc-'));
    const pg = await serveHtml(html(`<video controls muted></video><script>${
      js}</script>`), dir);
    await pg.locator('[data-mf-pause]').click();
    assert.equal(await pg.evaluate(async () => {
      const v = document.querySelector('video');
      const c = document.createElement('canvas');
      c.getContext('2d').fillRect(0, 0, 8, 8);
      v.srcObject = c.captureStream(10);
      await v.play().catch(() => {});
      await new Promise((ok) => setTimeout(ok, 200));
      return v.paused;
    }), false);
  });

for (const mode of ['flap', 'rotate']) {
  test(`paused in mid turn, the ${mode} line is left whole`, { skip },
    async () => {
      const pg = await built(mount('text-swap', { mode, dwell: 1200,
        cols: 5 }, '<ul><li>ALPHA</li><li>OMEGA</li></ul>'));
      const read = () => pg.evaluate(() => {
        const cells = [...document.querySelectorAll('.mf-cell')];
        if (cells.length) return cells.map((c) => c.dataset.char).join('');
        const face = document.querySelector('.mf-rot-face');
        return face && !/rotate[XY]?\(-?90deg\)/.test(face.style.transform)
          ? face.textContent : 'blank';
      });
      // pause while the turn is under way, then look and play
      for (let k = 0; k < 400; k++) {
        const t = await read();
        if (t !== 'ALPHA') break;
        await pg.waitForTimeout(10);
      }
      await pg.locator('[data-mf-pause]').click();
      await pg.waitForTimeout(1500);
      assert.equal(await read(), 'OMEGA');
      await pg.locator('[data-mf-pause]').click();
      // the next turn may be under way at once: it ends on a whole word
      await pg.waitForTimeout(900);
      let last = await read();
      for (let k = 0; k < 40 && !/^(ALPHA|OMEGA)$/.test(last); k++) {
        await pg.waitForTimeout(50);
        last = await read();
      }
      assert.match(last, /^(ALPHA|OMEGA)$/);
    });
}
