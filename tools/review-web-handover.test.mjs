// Review round 3 (w-review web): a delivered website order holds the
// handover files, a missing one is named, and the bundle gets the QA
// gate once more.
import test from 'node:test';
import assert from 'node:assert/strict';
import { handoverSite, handoverMissing, HANDOVER_FILES }
  from './lib/site-handover.mjs';
import { bundleQaFaults } from './lib/site-bundle-qa.mjs';

const PAGE = '<!doctype html>\n<html lang="en" dir="ltr"><head><title>'
  + 'Rimal Cafe</title><style>body{margin:24px;background:#f4f1ea;'
  + 'color:#14211c;font-family:Inter,sans-serif;line-height:1.5}h1{'
  + 'font-size:48px;line-height:1.1}</style></head><body><h1>Rimal Cafe</h1>'
  + '<p>Rimal Cafe '
  + 'serves coffee and breakfast in Dubai, every day.</p></body></html>';
const bytes = (t) => new Uint8Array(Buffer.from(t));
// the hero picture the build copies beside index.html (the og:image)
const HERO = { path: 'rimal-cafe-hero-picture.png',
  bytes: new Uint8Array([0x89, 0x50]) };

test('a handover leaves every handover file in the bundle', () => {
  const r = handoverSite({ files: [{ path: 'index.html',
    bytes: bytes(PAGE) }, HERO], domain: 'rimal-cafe.ae', now: '2026-12-21' });
  assert.equal(r.ok, true, r.problems.join('; '));
  const names = r.files.map((f) => f.path);
  for (const f of HANDOVER_FILES) assert.ok(names.includes(f), f);
  assert.match(Buffer.from(r.files.find((f) => f.path === 'robots.txt')
    .bytes).toString(), /rimal-cafe\.ae/);
});

test('a missing handover file is named', () => {
  assert.deepEqual(handoverMissing(HANDOVER_FILES), []);
  assert.deepEqual(handoverMissing(['robots.txt']).length,
    HANDOVER_FILES.length - 1);
  assert.match(handoverMissing(['robots.txt', 'sitemap.xml', 'llms.txt',
    'llms-full.txt'])[0], /404\.html is missing/);
});

test('the QA gate reads every page but the 404, and names the page',
  async () => {
    const seen = [];
    const qa = async (f, d) => { seen.push([f.split('/').pop(), d]);
      return f.endsWith('about.html') ? ['390 px: dead link'] : []; };
    const files = ['index.html', 'about.html', '404.html'].map((p) => ({
      path: p, bytes: bytes(PAGE) }));
    const out = await bundleQaFaults(files, { qa });
    assert.deepEqual(seen.map((x) => x[0]).sort(),
      ['about.html', 'index.html']);
    assert.deepEqual(seen[0][1].handlers, ['site-forms']);
    // served from the site's root, as a visitor's browser reads it
    assert.ok(seen[0][1].root);
    assert.deepEqual(out, ['about.html: 390 px: dead link']);
  });

test('the real gate passes a delivered bundle', async () => {
  const r = handoverSite({ files: [{ path: 'index.html',
    bytes: bytes(PAGE) }, HERO], domain: 'rimal-cafe.ae', now: '2026-12-21' });
  assert.deepEqual(await bundleQaFaults(r.files), []);
});
