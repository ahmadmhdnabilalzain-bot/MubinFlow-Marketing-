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

test('the page Play leaves a strip the visitor stopped', { skip },
  async () => {
    const words = Array.from({ length: 8 }, (_, i) => `<span>w${i}</span>`);
    const pg = await built(`<div data-mf-block="marquee" id="m">${
      words.join('')}</div>` + mount('text-swap', { mode: 'rotate',
      dwell: 1200 }, '<ul><li>one</li><li>two</li></ul>'));
    await pg.locator('#m > button').click();
    const page = pg.locator('[data-mf-pause]');
    await page.click(); await page.click();
    assert.deepEqual(await pg.evaluate(() => document.getAnimations()
      .map((a) => a.playState)), ['paused']);
  });
