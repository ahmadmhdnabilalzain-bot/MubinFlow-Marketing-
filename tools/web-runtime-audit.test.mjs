// Faults found reading the page runtime whole: a block's own words
// follow the page's language unless the maker says otherwise; a block
// put away really stops; nested markup is read once.
import { imgs, order } from './live/parity-fx/kit.mjs';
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

const page = (lang, body) => `<!doctype html><html lang="${lang}"><head>`
  + `<meta charset="utf-8"><title>T</title></head><body>${body}</body>`
  + '</html>';
const sw = (id, props = '') => `<div data-mf-block="ui-micro-switch" `
  + `id="${id}"${props}><label><input type="checkbox"> تنبيه</label></div>`;
const made = async (lang, body, o = { files: [] }) => {
  const dir = o.dir ?? fs.mkdtempSync(path.join(os.tmpdir(), 'wra-'));
  const r = await assemble(page(lang, body), { dir, files: o.files });
  assert.equal(r.ok, true, JSON.stringify(r.faults));
  return { r, dir };
};
const langOfMount = (html, id) => new RegExp(`id="${id}"[^>]*`
  + `data-mf-props='([^']*)'`).exec(html)[1];

test('a block with no lang takes the language it sits in', async () => {
  const { r } = await made('ar', sw('a') + sw('b',
    ' data-mf-props=\'{"lang":"en"}\'')
    + `<section lang="en">${sw('c')}</section>`);
  assert.match(langOfMount(r.html, 'a'), /"lang":"ar"/);
  assert.match(langOfMount(r.html, 'b'), /"lang":"en"/);
  assert.match(langOfMount(r.html, 'c'), /"lang":"en"/);
  const en = await made('en', `<section lang="ar-AE">${sw('d')}</section>`
    + '<img lang="ar" alt="">' + sw('e'));
  assert.match(langOfMount(en.r.html, 'd'), /"lang":"ar"/);
  assert.match(langOfMount(en.r.html, 'e'), /"lang":"en"/);
});

async function open(body, o) {
  const { r, dir } = await made('en', body, o);
  const srv = keep(await serve(dir, r.html));
  const browser = await launch(chromium, { executablePath: exe,
    args: ['--use-gl=angle', '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader'] });
  const pg = await browser.newPage({ viewport: { width: 500, height: 600 },
    deviceScaleFactor: 2 });
  await pg.addInitScript(() => {
    const raf = window.requestAnimationFrame.bind(window);
    window.__frames = 0;
    window.requestAnimationFrame = (cb) => raf((t) => {
      window.__frames += 1; cb(t); });
  });
  await pg.goto(`http://127.0.0.1:${srv.address().port}/`);
  await pg.waitForFunction('window.__mf && window.__mf.done');
  return pg;
}

test('a moving block put away for reduced motion stops drawing',
  { skip }, async () => {
    for (const id of ['particle-form', 'cursor-piece']) {
      const pg = await open(`<div data-mf-block="${id}" style="min-height:`
        + '240px"><p>Marsa</p></div>');
      await pg.waitForTimeout(500);
      await pg.emulateMedia({ reducedMotion: 'reduce' });
        await pg.waitForFunction(() => window.__mf.reduced
        && window.__mf.done);
      await pg.waitForTimeout(600);
      const before = await pg.evaluate(() => window.__frames);
      await pg.waitForTimeout(600);
      const drawn = await pg.evaluate(() => window.__frames) - before;
      assert.ok(drawn <= 2, `${id}: ${drawn} frames after it was put away`);
    }
  });

test('text-swap shows the next phrase next, when each is wrapped twice',
  { skip }, async () => {
    const pg = await open('<div data-mf-block="text-swap" data-mf-props='
      + '\'{"mode":"rotate","dwell":1200}\'><ul><li><span>Alpha</span></li>'
      + '<li><span>Beta</span></li></ul></div>');
    const host = pg.locator('[data-mf-block]');
    await pg.waitForTimeout(2100);
    assert.match(await host.innerText(), /Beta/);
  });

test('fx-piece draws at the screen\'s own sharpness, two at most',
  { skip }, async () => {
    const pg = await open('<div data-mf-block="fx-piece" data-mf-props='
      + '\'{"name":"tilt","colours":["#10151c","#f4f6f8"]}\' '
      + `style="min-height:240px">${imgs()}<p>Marsa</p></div>`, order());
    // read at its first frame: a software GPU may later give a card
    // piece up for slow frames and leave the flat ground
    const c = await (await pg.waitForFunction(() => {
      const e = document.querySelector('[data-mf-block] canvas');
      return e && e.width !== 300 ? [e.width, e.clientWidth] : null;
    }, null, { polling: 20, timeout: 20000 })).jsonValue();
    assert.equal(c[0], c[1] * 2, String(c));
  });

test('a ">" inside a mount\'s props does not cut its tag short', async () => {
  const { parseMounts } = await import('./lib/web-mounts.mjs');
  const [m] = parseMounts('<div data-mf-block="faq" data-mf-props=\'{"t":'
    + '"a > b"}\' id="x"><p>in</p></div>');
  assert.equal(m.propsText, '{"t":"a > b"}');
  assert.equal(m.inner, '<p>in</p>');
});
