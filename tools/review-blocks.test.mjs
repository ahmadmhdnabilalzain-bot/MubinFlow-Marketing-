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
import { DISPLAY, installFonts } from './lib/site-fonts.mjs';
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

// a sheet held over the one before it hides words still being read
test('no chapter or step is pinned over the words of another', () => {
  for (const file of ['story', 'timeline', 'cinematic/story',
    'cinematic/timeline', 'precision/story', 'type']) {
    assert.doesNotMatch(css(file), /li[^{}]*\{position:sticky/, file);
  }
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

// What the font gate allows now, in full: the text pair as before
// (Inter, IBM Plex Sans Arabic, three weights), plus at most one heading
// pair, both faces from one direction's filed list, byte for byte.
test('the font gate takes one filed heading pair and nothing else', () => {
  const built = (direction, arabic) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fonts-'));
    const faces = installFonts(dir, arabic, direction).css;
    return { dir, faces, run: (css) => {
      fs.writeFileSync(path.join(dir, 'index.html'), `<style>${css}`
        + ':root{--mf-display:MfDisplay,MfDisplayAr,Inter,sans-serif}'
        + '</style>');
      return fontFaults(dir, ['index.html']).join();
    } };
  };
  for (const d of ['editorial', 'cinematic']) {
    for (const arabic of [true, false]) {
      const s = built(d, arabic);
      assert.equal(s.run(s.faces.join('')), '', `${d} ${arabic}`);
    }
  }
  const { dir, faces, run } = built('cinematic', true);
  const all = faces.join('');
  const head = faces.filter((f) => f.includes('MfDisplay'));
  const bad = /not one filed pair/;
  // a second heading pair, or one face of each direction
  const other = installFonts(dir, true, 'editorial').css
    .filter((f) => f.includes('MfDisplay'));
  assert.match(run(all + other.join('')), bad);
  assert.match(run(all.replace(head[0], other[0])), bad);
  // another weight, a wider range, a file that is not the filed one
  assert.match(run(all.replace(head[0], head[0].replace(':700', ':800'))),
    bad);
  assert.match(run(all.replace(head[0], head[0]
    .replace(/unicode-range:[^}]*/, 'unicode-range:U+0-10FFFF'))), bad);
  const file = /url\((\/fonts\/bricolage[^)]*)\)/.exec(all)[1];
  fs.appendFileSync(path.join(dir, file), 'x');
  assert.match(run(all), bad);
  // the text pair's limits are what they were
  const extra = (f) => `${all}@font-face{font-family:${f};font-weight:700;`
    + 'src:url(/fonts/x.woff2)}';
  assert.match(run(extra('Other')), /family "other"/);
  assert.match(run(extra('Inter')), /4 weights/);
  // the heading names are nothing without a filed face behind them
  assert.match(run('h1{font-family:MfDisplay}'), /names "mfdisplay"/);
});

test('each heading face is no larger than the filed subsets', () => {
  for (const [, file] of Object.values(DISPLAY).flat()) {
    const size = fs.statSync(new URL(`./lib/site-fonts/${file}.woff2`,
      import.meta.url)).size;
    assert.ok(size < 60_000, `${file}: ${size}`);
  }
});

test('a mounted block\'s files are named from the root', () => {
  const out = rootUrls('<div data-mf-props=\'{"src":"assets/a.glb"}\'></div>');
  assert.match(out, /"src":"\/assets\/a\.glb"/);
});

test('a product page sets a list section in its block, both languages', () => {
  for (const [lang, id] of [['en', 'timeline'], ['ar', 'timeline']]) {
    const html = listed(nodesOf(SECTIONS[id][lang]),
      nodesOf(SECTIONS[id].en), { i: 0, lang, ctx: {} });
    assert.match(html, /class="sec blk blk-timeline bk-c-precision[ "]/);
  }
  const prose = nodesOf('## A\n\nText.');
  assert.equal(listed(prose, prose, { i: 0, lang: 'en', ctx: {} }), null);
});

test('the writers are told the block shapes', () => {
  const f = { concept: { headline: {} }, pages: [] };
  assert.match(englishTask('Services', f), /- Name: what happens/);
});

test('no block mirrors a picture: words and screens stay readable', () => {
  const root = new URL('./lib/site-build/blocks/', import.meta.url);
  const sheets = fs.readdirSync(root, { recursive: true })
    .filter((f) => f.endsWith('.css'));
  assert.ok(sheets.length > 10);
  for (const f of sheets) {
    assert.doesNotMatch(fs.readFileSync(new URL(f, root), 'utf8'),
      /scale[X3]?\(\s*-|scale:\s*-|rotateY\(\s*-?180/, f);
  }
});
