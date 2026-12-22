// The home page's product tours: every listed screen once, tied to its
// own turn line, cropped on whole rows; and no seat plans the page.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { tour } from './lib/site-build/stage-tour.mjs';
import { nearOf, rowScreens, rowsOf } from './lib/site-build/rows.mjs';
import { designOf } from './lib/site-build/design-stage.mjs';

const sharp = createRequire(new URL('../packages/asset-pipe/package.json',
  import.meta.url))('sharp');
const both = (t) => ({ en: t, ar: t });
const screen = (id) => ({ src: `${id}.png`, w: 20, h: 10,
  row: { src: `${id}-row.webp`, w: 20, h: 9 },
  near: { src: `${id}-near.webp`, w: 9, h: 6 } });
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
    assert.equal(count(html, new RegExp(`src="${id}-row\\.webp"`, 'g')), 1);
    assert.ok(html.indexOf(`Line ${id}.`) > html.indexOf(`${id}-row`));
  }
  assert.ok(html.indexOf('a-row') < html.indexOf('b-row'), 'lead first');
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

async function grey() {
  const { data, info } = await sharp(Buffer.from(svg)).grayscale().raw()
    .toBuffer({ resolveWithObject: true });
  const ink = new Uint8Array(info.width * info.height);
  for (let y = 1; y < info.height; y += 1) {
    for (let x = 1; x < info.width; x += 1) {
      const i = y * info.width + x;
      const v = data[i * info.channels];
      ink[i] = Math.abs(v - data[(i - 1) * info.channels]) > 3 || Math.abs(v
        - data[(i - info.width) * info.channels]) > 3 ? 1 : 0;
    }
  }
  return { W: info.width, H: info.height, ink };
}

test('a crop ends under a whole card, never through the next', async () => {
  const [top, end] = rowsOf(await grey());
  assert.equal(top, 0);
  assert.ok(end > 310 && end < 340, `ends at ${end}`);
});

test('a detail’s four sides cross nothing', async () => {
  const img = await grey();
  const b = nearOf(img);
  assert.ok(b, 'a detail is found');
  for (let x = b.x0; x <= b.x1; x += 1) {
    assert.equal(img.ink[b.y0 * img.W + x] + img.ink[b.y1 * img.W + x], 0);
  }
  for (let y = b.y0; y <= b.y1; y += 1) {
    assert.equal(img.ink[y * img.W + b.x0] + img.ink[y * img.W + b.x1], 0);
  }
});

test('the crops are written beside the screen', async () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'rows-'));
  await sharp(Buffer.from(svg)).png().toFile(path.join(out, 's.png'));
  const all = await rowScreens(out, { s: { src: 's.png' } }, ['s', 'none']);
  assert.equal(all.s.row.src, 's-row.webp');
  assert.ok(all.s.row.h < 500);
  assert.ok(fs.existsSync(path.join(out, all.s.near.src)));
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
