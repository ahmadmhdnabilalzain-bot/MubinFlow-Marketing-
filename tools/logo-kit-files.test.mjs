// The stacked lockups hold for any name and survive a round avatar
// crop; the share image stands on the client's own dark colour; the
// opening check refuses blank and mirrored files.
import assert from 'node:assert/strict';
import test from 'node:test';
import './lib/logo-tsx.mjs';
import { createRequire } from 'node:module';
import { cafeSheet } from './lib/logo-fixture.mjs';
import { drawnSample } from './lib/lettering-sample.mjs';
import { deliveryFiles, manifestNames } from './lib/logo-kit-files.mjs';
import { identityOf, slugOf } from './lib/logo-kit.mjs';
import { arabicFaults, kitFileFaults } from './lib/logo-open.mjs';

const G = await import(new URL('../packages/brand-kit/src/geometry.ts',
  import.meta.url).href);
const req = createRequire(new URL('../packages/logo-library/package.json',
  import.meta.url));
const route = { mark: 'quarter-split', font: 'inter', layout: 'side',
  palette: { ground: '#ffffff', ink: '#14233c', primary: '#2a9d8f',
    secondary: '#888888', accent: '#cccccc' } };

function files(en, ar) {
  const sheet = { ...cafeSheet(), tradeName: { en, ar } };
  const id = identityOf(drawnSample(route, sheet), sheet);
  const made = Object.values(manifestNames(slugOf(en)))
    .map((path) => ({ path, bytes: Buffer.from('x') }));
  return { id, out: deliveryFiles(id, made, ['en', 'ar']) };
}
const bytes = (out, p) => out.find((f) => f.path === p).bytes;
const boxes = (svg) => [...svg.toString().matchAll(/ d="([^"]*)"/g)]
  .map((m) => G.bbox(G.parsePath(m[1])));

test('a short or narrow name keeps a full mark inside a round crop', () => {
  for (const [en, ar] of [['Jo', 'م'], ['I', 'ا'],
    ['The Very Long Name Of A Family Bakery In Sharjah', 'مخبز']]) {
    const { out } = files(en, ar);
    for (const lang of ['en', 'ar']) {
      const list = boxes(bytes(out, `logo/stacked-${lang}.svg`));
      const mark = G.union(list.slice(0, -1)), all = G.union(list);
      assert.ok(Math.max(mark.x1 - mark.x0, mark.y1 - mark.y0) >= 160,
        `${en}: the mark is small`);
      for (const [x, y] of [[all.x0, all.y0], [all.x1, all.y1],
        [all.x0, all.y1], [all.x1, all.y0]]) {
        const far = Math.hypot(x - 200, y - 200);
        assert.ok(list.length && far <= 200 * 0.96, `${en}: ${far} out`);
      }
    }
  }
});

test('the share image ground is the client\'s own dark colour', async () => {
  const { out } = files('Zaytoon Cafe', 'مقهى زيتون');
  const { createCanvas, loadImage } = req('@napi-rs/canvas');
  const img = await loadImage(bytes(out, 'logo/og-image.png'));
  const g = createCanvas(1200, 630).getContext('2d');
  g.drawImage(img, 0, 0);
  assert.deepEqual([...g.getImageData(0, 0, 1, 1).data].slice(0, 3),
    [0x14, 0x23, 0x3c]);
});

test('blank and broken files are refused', async () => {
  const { createCanvas } = req('@napi-rs/canvas');
  const blank = createCanvas(64, 64);
  const found = await kitFileFaults([
    { path: 'a.png', bytes: blank.toBuffer('image/png') },
    { path: 'b.pdf', bytes: Buffer.from('%PDF-1.4\n%%EOF') },
    { path: 'c.jpg', bytes: Buffer.from([0xff, 0xd8, 0xff, 0xd9]) }]);
  assert.equal(found.length, 3, found.join('; '));
});

test('a mirrored Arabic name is refused', async () => {
  const { id, out } = files('Zaytoon Cafe', 'مقهى زيتون');
  const mirrored = bytes(out, 'logo/wordmark-ar.svg').toString()
    .replace(/viewBox="0 0 ([\d.]+) ([\d.]+)"([^>]*)>(.*)<\/svg>/s,
      (_, w, h, a, body) => `viewBox="0 0 ${w} ${h}"${a}>`
        + `<g transform="scale(-1 1) translate(-${w} 0)">${body}</g></svg>`)
    .replace(/ d="([^"]*)"/g, (_, d) => ` d="${G.toD(G.mapPoints(
      G.parsePath(d), (x, y) => [1000 - x, y]))}"`);
  const good = bytes(out, 'logo/stacked-ar.svg');
  const list = [{ path: 'logo/wordmark-ar.svg',
    bytes: Buffer.from(mirrored) },
  { path: 'logo/stacked-ar.svg', bytes: good }];
  const faults = await arabicFaults(list, id.slug, 'مقهى زيتون',
    { drawn: true });
  assert.ok(faults.some((f) => /wordmark-ar.*not the name/.test(f)),
    faults.join('; '));
  assert.ok(!faults.some((f) => /stacked-ar.*not the name/.test(f)));
});

test('a drawn Arabic name is laid over the lettering face, and another '
  + 'name still fails', async () => {
  const { draw } = await import('./lib/lettering-draw.mjs');
  const d = draw('arabic', 'مقهى زيتون', null).d;
  const b = G.bbox(G.parsePath(d));
  const list = [{ path: 'logo/wordmark-ar.svg', bytes: Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4000 4000">`
    + `<path transform="" d="${G.toD(G.mapPoints(G.parsePath(d),
      (x, y) => [x - b.x0 + 10, y - b.y0 + 10]))}"/></svg>`) }];
  const faultsFor = async (name) => (await arabicFaults(list, 'z', name,
    { drawn: true })).filter((f) => /wordmark-ar.*not the name/.test(f));
  assert.deepEqual(await faultsFor('مقهى زيتون'), []);
  assert.equal((await faultsFor('محمصة رمال')).length, 1);
});
