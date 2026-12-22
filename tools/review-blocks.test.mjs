// Review findings on the section blocks: each test failed first.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { blockSection } from './lib/site-build/blocks/index.mjs';
import { filedOf } from './lib/site-build/blocks/filed.mjs';
import { section } from './lib/site-build/layouts.mjs';
import { parseCopy } from './lib/site-build/copy-parse.mjs';
import { rootUrls } from './lib/site-build/compose.mjs';
import { installFonts } from './lib/site-fonts.mjs';
import { listed } from './lib/site-build/pages/product.mjs';
import { englishTask } from './lib/site-copy-page.mjs';
import { fontFaults } from './lib/site-qa-files.mjs';
import { PRICES, PROOF, SECTIONS } from './fixtures/site-blocks-copy.mjs';

const nodesOf = (md) => parseCopy(`# t\n\np\n\n${md}`).sections[0];
const of = (id, lang = 'en') => blockSection(id, nodesOf(SECTIONS[id][lang]),
  { n: 1, lang });
const css = (n) => fs.readFileSync(new URL(
  `./lib/site-build/blocks/${n}.css`, import.meta.url), 'utf8');
const order = { siteProof: { file: 'q' }, priceList: { file: 'p' } };
const filed = (quotes, prices) => filedOf(order, (f) => (f === 'q'
  ? { quotes } : prices));

test('a missing or broken record is not filed, never a crash', () => {
  const r = filedOf(order, () => { throw new Error('ENOENT'); });
  assert.deepEqual(r, { proof: [], prices: null });
});

test('a consent day that is not a real past day is no consent', () => {
  for (const consentedOn of ['2026-13-45', '2999-01-01']) {
    assert.deepEqual(filed([{ ...PROOF.quotes[0], consentedOn }], null).proof,
      [], consentedOn);
  }
});

test('a price list whose two languages differ is left out', () => {
  const one = PRICES.plans[0];
  for (const bad of [{ ...one, amount: -5 },
    { ...one, points: { en: one.points.en, ar: [] } },
    { ...one, per: { en: 'a month' } },
    { ...one, points: { en: 'Booking', ar: 'x' } }]) {
    assert.equal(filed([], { ...PRICES, plans: [bad] }).prices, null,
      JSON.stringify(bad));
  }
  assert.ok(filed([], PRICES).prices);
});

test('the before and after panel needs no :has() to be seen', () => {
  assert.doesNotMatch(css('switch'), /:has\(/);
  const html = of('switch');
  assert.match(html, /<input[^>]*>\s*<label[\s\S]*<div class="bk-panels">/);
});

test('the comparison stays a table when a phone restacks it', () => {
  const html = of('compare');
  for (const role of ['table', 'rowgroup', 'row', 'columnheader',
    'rowheader', 'cell']) {
    assert.match(html, new RegExp(`role="${role}"`), role);
  }
});

test('story sheets only stick on a screen tall enough to read them', () => {
  const s = css('story');
  const at = s.indexOf('.bk-bare li{position:sticky');
  assert.ok(at > s.lastIndexOf('@media', at) && /min-height:\s*\d+rem/.test(
    s.slice(s.lastIndexOf('@media', at), at)), 'sticky is behind a height');
});

test('words a block cannot fill are set as prose, not a crash', () => {
  const html = section(nodesOf('## أ\n\nنص.'), { layout: 'figures', n: 2,
    lang: 'ar' });
  assert.match(html, /class="sec prose"/);
});

test('a repair still knows what the order has filed', () => {
  const src = fs.readFileSync(new URL('./lib/site-build/gate-rounds.mjs',
    import.meta.url), 'utf8');
  assert.match(src, /planFaults\(j, page, c\.screenIds, c\.filed\)/);
});

test('the font gate takes a direction\'s display pair, and no other', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fonts-'));
  const { css: faces } = installFonts(dir, true, 'cinematic');
  const page = (more) => fs.writeFileSync(path.join(dir, 'index.html'),
    `<style>${faces.join('')}${more}</style>`);
  page(':root{--mf-display:MfDisplay,MfDisplayAr,Inter,sans-serif}');
  assert.deepEqual(fontFaults(dir, ['index.html']), []);
  page('@font-face{font-family:Other;src:url(/fonts/x.woff2)}');
  assert.match(fontFaults(dir, ['index.html']).join(), /family "other"/);
  assert.ok(fs.existsSync(path.join(dir, 'fonts/OFL-Bricolage-Grotesque.txt')));
});

test('a mounted block\'s files are named from the root', () => {
  const out = rootUrls('<div data-mf-props=\'{"src":"assets/a.glb"}\'></div>');
  assert.match(out, /"src":"\/assets\/a\.glb"/);
});

test('a product page sets a list section in its block, both languages', () => {
  for (const [lang, id] of [['en', 'timeline'], ['ar', 'timeline']]) {
    const html = listed(nodesOf(SECTIONS[id][lang]),
      nodesOf(SECTIONS[id].en), { i: 0, lang, ctx: {} });
    assert.match(html, /class="sec blk blk-timeline bk-c-precision"/);
  }
  const prose = nodesOf('## A\n\nText.');
  assert.equal(listed(prose, prose, { i: 0, lang: 'en', ctx: {} }), null);
});

test('the writers are told the block shapes', () => {
  const f = { concept: { headline: {} }, pages: [] };
  assert.match(englishTask('Services', f), /- Name: what happens/);
});
