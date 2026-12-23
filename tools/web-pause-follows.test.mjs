// The page's one pause button stays where the visitor is: on two moving
// blocks a screen apart it is seen, on top and working at every scroll
// position where either block is on screen (W-WAVE1, motion).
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
const { chromium } = createRequire(path.resolve(
  'packages/site-runtime/package.json'))('playwright-core');

const swap = (id) => `<div id="${id}" data-mf-block="text-swap" `
  + 'data-mf-props=\'{"mode":"rotate","dwell":1200}\'><ul><li>one</li>'
  + '<li>two</li></ul></div>';
const gap = (n) => `<div style="height:${n}px">words</div>`;

async function built(lang, width) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'wpf-'));
  const r = await assemble(`<!doctype html><html lang="${lang}" dir="${
    lang === 'ar' ? 'rtl' : 'ltr'}"><head><meta charset="utf-8"><title>T`
    + `</title></head><body style="margin:0">${gap(300)}${swap('a')}${
      gap(1000)}${swap('b')}${gap(1400)}</body></html>`, { dir, files: [] });
  assert.equal(r.ok, true, JSON.stringify(r.faults));
  const srv = keep(await serve(dir, r.html));
  const browser = await launch(chromium, { executablePath: exe });
  const pg = await browser.newPage({ viewport: { width, height: 700 } });
  await pg.goto(`http://127.0.0.1:${srv.address().port}/`);
  await pg.waitForSelector('[data-mf-pause]');
  return pg;
}

/** Scrolls there, then says which blocks show and where the button is. */
const at = (pg, y) => pg.evaluate(async (top) => {
  scrollTo(0, top);
  await new Promise((ok) => setTimeout(ok, 30));
  const on = (e) => { const r = e.getBoundingClientRect();
    return r.bottom > 0 && r.top < innerHeight; };
  const b = document.querySelector('[data-mf-pause]');
  const r = b.getBoundingClientRect();
  const mid = [r.x + r.width / 2, r.y + r.height / 2];
  const inBlock = ['a', 'b'].filter((id) => { const h = document
    .getElementById(id).getBoundingClientRect();
    return mid[1] > h.top && mid[1] < h.bottom; })[0] ?? '';
  return { blocks: ['a', 'b'].filter((id) => on(document.getElementById(id))),
    whole: r.top >= 0 && r.bottom <= innerHeight && r.left >= 0
      && r.right <= innerWidth,
    onTop: b.contains(document.elementFromPoint(...mid)), inBlock, mid,
    count: document.querySelectorAll('button').length };
}, y);
const paused = (pg) => pg.evaluate(() =>
  document.documentElement.hasAttribute('data-mf-paused'));

for (const width of [390, 1440]) for (const lang of ['en', 'ar']) {
  test(`${lang} ${width}: seen, on top and working wherever a block moves`,
    { skip, timeout: 60000 }, async () => {
      const pg = await built(lang, width);
      const end = await pg.evaluate(() => document.documentElement
        .scrollHeight - innerHeight);
      let worked = 0;
      for (let y = 0; y <= end; y += 40) {
        const s = await at(pg, y);
        assert.equal(s.count, 1);
        if (!s.blocks.length) continue;
        assert.deepEqual([s.whole, s.onTop], [true, true], `at ${y}`);
        if (y % 200 === 0) {
          const was = await paused(pg);
          await pg.mouse.click(...s.mid);
          assert.equal(await paused(pg), !was, `click at ${y}`);
          await pg.mouse.click(...s.mid);
          await pg.mouse.move(0, 0);
          worked += 1;
        }
      }
      assert.ok(worked > 3);
      await pg.close();
    });
}

test('it keeps its state as it moves, and holds still under the keyboard',
  { skip }, async () => {
    const pg = await built('en', 390);
    const b = pg.locator('[data-mf-pause]');
    assert.equal((await at(pg, 0)).inBlock, 'a');
    await b.focus(); await pg.keyboard.press('Enter');
    const held = await at(pg, 1300);
    assert.deepEqual([held.blocks, held.whole, held.inBlock],
      [["b"], true, ""]);
    assert.equal(await pg.evaluate(() => document.activeElement
      .hasAttribute('data-mf-pause')), true);
    await pg.evaluate(() => document.activeElement.blur());
    assert.equal((await at(pg, 1301)).inBlock, 'b');
    assert.equal(await b.getAttribute('aria-label'), 'Play');
    assert.equal(await paused(pg), true);
  });
