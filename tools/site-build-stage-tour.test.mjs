// The home page's product tours: every listed screen once, tied to its
// own turn line, cropped on whole rows; and no seat plans the page.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { tour } from './lib/site-build/stage-tour.mjs';
import { detailBox, rowsBox } from './lib/site-build/rows.mjs';
import { designOf } from './lib/site-build/design-stage.mjs';

const sharp = createRequire(new URL('../packages/asset-pipe/package.json',
  import.meta.url))('sharp');
const both = (t) => ({ en: t, ar: t });
const file = (src, w, h) => ({ src, w, h, webp: [{ src: `${src}.webp`,
  w }] });
const screen = (id) => ({ src: `${id}.png`, w: 20, h: 10,
  rows: file(`${id}-rows.png`, 20, 9),
  detail: { ...file(`${id}-detail.png`, 9, 6),
    webp: { src: `${id}-detail.webp`, w: 9 } } });
const group = (ids) => ({ product: both('Acme - Desk'), live: both('Live'),
  note: both('Demo'), action: both('Book'), screens: ids,
  lines: Object.fromEntries(ids.map((id) => [id, both(`Line ${id}.`)])) });
const p = (ids) => ({ lang: 'en', links: ['/a', '/b'],
  screens: Object.fromEntries(ids.map((id) => [id, screen(id)])) });
const count = (html, re) => (html.match(re) ?? []).length;

test('three screens or more are held; each once with its line', () => {
  const ids = ['a', 'b', 'c', 'd'];
  const html = tour(group(ids), 0, p(ids));
  assert.match(html, /class="tr tr-held n4" id="products"/);
  assert.equal(count(html, /<figure class="tr-item">/g), 4);
  for (const id of ids) {
    assert.equal(count(html, new RegExp(`src="${id}-rows\\.png"`, 'g')), 1);
    assert.ok(html.indexOf(`Line ${id}.`) > html.indexOf(`${id}-rows`));
  }
  assert.ok(html.indexOf('a-rows') < html.indexOf('b-rows'), 'lead first');
  assert.equal(count(html, />Demo</g), 1);
});

test('a pair is composed differently and labels each screen', () => {
  const html = tour(group(['a', 'b']), 1, p(['a', 'b']));
  assert.match(html, /class="tr tr-pair n2">/);
  assert.equal(count(html, /class="tr-demo">Demo</g), 2);
});

test('a phone, and a still list, read a screen as its detail', () => {
  const html = tour(group(['a', 'b', 'c']), 0, p(['a', 'b', 'c']));
  const media = [...html.matchAll(/<source media="([^"]+)"/g)]
    .map((m) => m[1]);
  assert.equal(media[0], '(max-width:40rem)');
  assert.match(media[1], /prefers-reduced-motion:reduce/);
});

test('motion is transform and opacity behind the reader’s choice', () => {
  const css = fs.readFileSync(new URL('./lib/site-build/scenes.css',
    import.meta.url), 'utf8');
  const still = css.split('prefers-reduced-motion:no-preference')[0];
  assert.doesNotMatch(still, /animation:/);
  const frames = css.slice(css.indexOf('@keyframes'));
  for (const prop of frames.match(/[a-z-]+(?=:)/g)) {
    assert.match(prop, /^(transform|opacity)$/);
  }
});

/** A screen of two cards, the second running off its foot. */
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" `
  + 'height="500"><rect width="800" height="500" fill="#f5f6f8"/>'
  + '<rect x="40" y="40" width="200" height="26" fill="#111"/>'
  + '<g fill="#fff" stroke="#ccd"><rect x="40" y="90" width="330" '
  + 'height="220"/><rect x="430" y="90" width="330" height="220"/>'
  + '<rect x="40" y="340" width="720" height="300"/></g>'
  + '<g fill="#111"><rect x="70" y="120" width="220" height="60"/>'
  + '<rect x="70" y="220" width="200" height="50"/></g></svg>';

const drawn = async () => {
  const at = fs.mkdtempSync(path.join(os.tmpdir(), 'rows-'));
  await sharp(Buffer.from(svg)).png().toFile(path.join(at, 's.png'));
  return path.join(at, 's.png');
};

test('a crop ends under a whole card, never through the next', async () => {
  const box = await rowsBox(await drawn(), 0.6);
  const end = box.top + box.height;
  assert.ok(end > 310 && end <= 340, `ends at ${end}`);
});

test('a detail’s four sides cross nothing', async () => {
  const at = await drawn();
  const b = await detailBox(at);
  assert.ok(b, 'a detail is found');
  const { data, info } = await sharp(at).grayscale().raw()
    .toBuffer({ resolveWithObject: true });
  const v = (x, y) => data[(y * info.width + x) * info.channels];
  const flat = (xs, ys) => new Set(xs.flatMap((x) => ys.map((y) => v(x,
    y)))).size === 1;
  const span = (from, n) => Array.from({ length: n - 4 }, (_, i) => from
    + i + 2);
  const across = span(b.left, b.width);
  const down = span(b.top, b.height);
  assert.ok(flat(across, [b.top + 1]), 'top');
  assert.ok(flat(across, [b.top + b.height - 2]), 'foot');
  assert.ok(flat([b.left + 1], down), 'left');
  assert.ok(flat([b.left + b.width - 2], down), 'right');
});

test('a phone is handed the twin in place of the detail', () => {
  const s = { ...screen('a'), phone: { src: 'a-phone.png', w: 1290, h: 1000,
    webp: [{ src: 'a-phone.webp', w: 1290 }] } };
  const html = tour(group(['a']), 0, { ...p(['a']), screens: { a: s } });
  assert.match(html, /a-phone\.webp/);
  assert.doesNotMatch(html, /a-detail\.webp/);
  assert.match(html, /media="\(max-width:40rem\)" width="1290"/);
});

test('every source is closed, so no picture is put inside', () => {
  const html = tour(group(['a']), 0, p(['a']));
  assert.equal(count(html, /<source /g), count(html, /<\/source>/g));
});

test('a page composed in code asks no seat for a plan', async () => {
  const asked = [];
  const json = { scene: 'none', css: '' };
  const deps = { ask: async ({ unit }) => {
    asked.push(unit);
    return { content: JSON.stringify(json) };
  }, cache: { read: () => ({}), write() {}, drop() {}, note() {} } };
  const c = { concept: {}, pages: [], conceptText: '', screenIds: [],
    composed: () => true };
  await designOf(c, { pages: [{ key: 'home', name: 'Home' }] }, deps);
  assert.deepEqual(asked, ['system']);
});
