// An order may ask for English app screens on every page, the Arabic one
// too (order.screensLanguage: "en"). Without the field nothing changes.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { screenIn } from './lib/site-build/pages/panel.mjs';
import { tour } from './lib/site-build/stage-tour.mjs';
import { screenOf } from './lib/site-build/share.mjs';
import { prepareStories } from './lib/site-build/story/file.mjs';
import { buildSite } from './lib/site-build/maker.mjs';
import { renderPage } from './lib/site-build/render.mjs';
import { themeOf } from './lib/site-build/theme.mjs';
import { uiWords } from './lib/site-build/ui-words.mjs';

const sharp = createRequire(new URL('../packages/asset-pipe/package.json',
  import.meta.url))('sharp');
const shot = (id) => ({ src: `${id}.webp`, w: 1600, h: 900 });
const screens = { a: shot('a'), 'a-ar': shot('a-ar') };
const g = { product: { ar: 'P', en: 'P' }, screens: ['a'] };
const page = (extra) => tour(g, 0, { lang: 'ar', screens, links: ['#'],
  first: { groups: [g] }, ...extra });

test('with "en" an Arabic page takes the English capture', () => {
  assert.equal(screenIn({ screens, screensLanguage: 'en' }, 'a', 'ar').src,
    'a.webp');
  assert.doesNotMatch(page({ screensLanguage: 'en' }), /a-ar/);
  assert.match(page(), /a-ar\.webp/);
});

test('the share card is not read from the right for an English capture',
  () => {
    const card = (extra) => screenOf({ key: 'home' }, 'ar',
      { screens, ...extra });
    assert.equal(card().rtl, true);
    assert.equal(card({ screensLanguage: 'en' }).rtl, false);
  });

test('a story keeps the English capture on both sides', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'story-lang-'));
  const flat = (name, r) => sharp({ create: { width: 40, height: 40,
    channels: 3, background: { r, g: 0, b: 0 } } }).png()
    .toFile(path.join(dir, `${name}.png`));
  await flat('home', 10);
  await flat('home-ar', 200);
  const story = () => ({ product: 'P', dir, chapters: [], focal: 'home',
    cover: { desk: 'home' } });
  const run = async (lang) => (await prepareStories(
    fs.mkdtempSync(path.join(os.tmpdir(), 'out-')), [story()], lang))
    .stories.P.pictures.home.ar.src;
  assert.match(await run(), /home-ar/);
  assert.doesNotMatch(await run('en'), /home-ar/);
});

test('the build refuses an "-ar" screen of an order that says "en"',
  async () => {
    const order = { screensLanguage: 'en', screenAssets: [
      { id: 'home' }, { id: 'home-ar-phone' }] };
    const made = await buildSite({ order });
    assert.equal(made.ok, false);
    assert.match(made.faults.join(), /home-ar-phone/);
    const odd = await buildSite({ order: { screensLanguage: 'fr' } });
    assert.match(odd.faults.join(), /screensLanguage/);
  });

test('a rendered Arabic home page holds the English captures', async () => {
  const group = { product: { en: 'P', ar: 'P' }, live: { ar: 'x' },
    note: { ar: 'x' }, action: { ar: 'x' }, screens: ['a'] };
  const home = { key: 'home', name: 'Home', copy: { callsToAction: [],
    text: { ar: { seoTitle: 't', seoDescription: 'd' } } },
  files: { ar: 'ar/index.html' }, doc: { en: { sections: [] },
    ar: { sections: [], footer: [],
    lead: [{ k: 'h1', t: 'h' }, { k: 'p', t: 'x' }] } } };
  const html = renderPage(home, 'ar', { sections: [] }, { pages: [home],
    languages: ['ar'], brand: 'B', screens, stories: {},
    screensLanguage: 'en', theme: themeOf(['112233', 'ffcc00']),
    words: await uiWords('B'), first: { groups: [group] },
    direction: 'precision' });
  assert.match(html, /"a\.webp"/);
  assert.doesNotMatch(html, /a-ar\.webp/);
});
