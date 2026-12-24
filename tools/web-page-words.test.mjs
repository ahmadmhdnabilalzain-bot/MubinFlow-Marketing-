// The words the page runtime shows itself (the marquee's and the pause
// control's buttons, a prompt's close mark) follow the page's own
// language: Arabic on an Arabic page, from the gated line store.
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

const WORDS = Array.from({ length: 8 }, (_, i) => `<span>كلمة ${i}</span>`)
  .join('');
const page = (lang, body) => `<!doctype html><html lang="${lang}" dir="`
  + `${lang.startsWith('ar') ? 'rtl' : 'ltr'}"><head><meta charset="utf-8">`
  + '<meta name="viewport" content="width=device-width,initial-scale=1">'
  + `<title>T</title></head><body style="margin:0">${body}</body></html>`;
const marquee = `<div data-mf-block="marquee" id="blk">${WORDS}</div>`;

async function open(lang, body) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'wpw-'));
  const r = await assemble(page(lang, body), { dir, files: [] });
  assert.equal(r.ok, true, JSON.stringify(r.faults));
  const srv = keep(await serve(dir, r.html));
  const browser = await launch(chromium, { executablePath: exe });
  const pg = await browser.newPage();
  await pg.goto(`http://127.0.0.1:${srv.address().port}/`);
  await pg.waitForFunction('window.__mf && window.__mf.done');
  return pg;
}

const pressed = async (lang) => {
  const pg = await open(lang, marquee);
  const btn = pg.locator('#blk > button');
  const first = await btn.getAttribute('aria-label');
  await btn.click();
  return [first, await btn.getAttribute('aria-label')];
};

test('the marquee button is Arabic on an Arabic page',
  { skip }, async () => {
    for (const lang of ['ar', 'ar-AE']) {
      assert.deepEqual(await pressed(lang), ['إيقاف مؤقت', 'تشغيل'], lang);
    }
  });

test('the marquee button stays English on an English page',
  { skip }, async () => {
    assert.deepEqual(await pressed('en'),
      ['Pause moving text', 'Play moving text']);
  });

test('the marquee follows the language of its own part of the page',
  { skip }, async () => {
    const pg = await open('en', `<section lang="ar" dir="rtl">${marquee}`
      + '</section>');
    assert.equal(await pg.locator('#blk > button').getAttribute('aria-label'),
      'إيقاف مؤقت');
  });

test('the page pause control is Arabic on an ar-AE page',
  { skip }, async () => {
    const pg = await open('ar-AE', '<div data-mf-block="particle-form" '
      + 'style="min-height:240px"><p>كلمات</p></div>');
    assert.equal(await pg.locator('[data-mf-pause]')
      .getAttribute('aria-label'),
      'إيقاف مؤقت');
  });

test('the close mark of an exit prompt is named in Arabic',
  { skip }, async () => {
    const pg = await open('ar', '<div data-mf-block="site-utils" '
      + 'data-mf-props=\'{"mode":"exit"}\'><p>قبل أن تذهب</p></div>');
    assert.equal(await pg.locator('[data-mf-block] button')
      .getAttribute('aria-label'), 'إغلاق');
  });
