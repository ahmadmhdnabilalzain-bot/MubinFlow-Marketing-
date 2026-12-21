// FIX-INTEG-2 item 4: a client with no domain yet. The build runs the
// page-level SEO and GEO gates only and files the page; what needs an
// absolute address is written at handover, through the same technical
// layer; the hero picture of the order is the og:image.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { checkSeoGeoDir, ORIGIN_GATES, GATES } from './lib/seo-geo-gates.mjs';
import { applyPageBasics } from './lib/site-layer-apply.mjs';
import { addressOf, handoverSite, originOfDomain }
  from './lib/site-handover.mjs';

const ANSWER = 'Demo Bakery is a home bakery in Dubai that bakes custom '
  + 'cakes for families across the UAE. Each cake is made to order, shown '
  + 'to the client for approval, and delivered the same day, with the '
  + 'price written down first.';
const PAGE = ['<!doctype html>', '<html lang="en" dir="ltr"><head>',
  '<title>Demo Bakery</title></head>',
  '<body><header>Demo Bakery</header><main><h1>Cakes made for you</h1>',
  '<img src="/demo-bakery-hero-picture.png" width="640" height="480" '
    + 'alt="A birthday cake from Demo Bakery">',
  `<p>${ANSWER}</p>`, '<h2>How do we make each cake?</h2>',
  `<p>${ANSWER} Second.</p>`,
  '</main><footer>Demo Bakery, Dubai</footer></body></html>'].join('\n');
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0, 0]);

function build() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nodomain-'));
  fs.writeFileSync(path.join(dir, 'index.html'), PAGE);
  fs.writeFileSync(path.join(dir, 'demo-bakery-hero-picture.png'), PNG);
  return dir;
}
const filesOf = (dir) => fs.readdirSync(dir).map((f) => ({ path: f,
  bytes: new Uint8Array(fs.readFileSync(path.join(dir, f))) }));

test('every gate named as needing the origin is a real gate', () => {
  for (const id of ORIGIN_GATES) {
    assert.ok(GATES.some((g) => g.id === id), id);
  }
});

test('a build with no domain: the page level passes without them', () => {
  const dir = build();
  const bare = checkSeoGeoDir(dir, { level: 'page' });
  assert.deepEqual(bare.problems.map((p) => p.gate), ['meta-lengths'],
    'only the description is missing, and that needs no address');
  assert.deepEqual(applyPageBasics(dir), ['index.html']);
  assert.deepEqual(applyPageBasics(dir), [], 'a second run changes nothing');
  const r = checkSeoGeoDir(dir, { level: 'page' });
  assert.equal(r.ok, true, JSON.stringify(r.problems));
  assert.ok(r.gaps.some((g) => g.gate === 'origin-later'
    && /run at handover/.test(g.note)), 'the wait is named, not hidden');
  assert.equal(fs.existsSync(path.join(dir, 'robots.txt')), false);
});

test('with the origin the same build still needs its files', () => {
  const dir = build();
  applyPageBasics(dir);
  const r = checkSeoGeoDir(dir, { level: 'page',
    origin: 'https://demo-bakery.example' });
  const gates = r.problems.map((p) => p.gate);
  for (const g of ['robots-bots', 'canonical-self', 'sitemap-clean',
    'social-tags']) assert.ok(gates.includes(g), g);
});

test('the domain a client writes becomes an origin, or nothing', () => {
  assert.equal(originOfDomain('Demo-Bakery.ae'), 'https://demo-bakery.ae');
  assert.equal(originOfDomain('https://www.demo-bakery.ae/menu?x=1'),
    'https://www.demo-bakery.ae');
  for (const bad of ['Not yet', '', undefined, 'localhost', 'a b.ae']) {
    assert.equal(originOfDomain(bad), null, String(bad));
  }
  assert.equal(addressOf('index.html'), '/');
  assert.equal(addressOf('ar/index.html'), '/ar/');
});

test('handover writes the layer, and og:image is the hero picture', () => {
  const dir = build();
  applyPageBasics(dir);
  const r = handoverSite({ files: filesOf(dir), domain: 'demo-bakery.ae',
    now: '2026-12-20' });
  assert.equal(r.ok, true, r.problems.join('; '));
  const by = new Map(r.files.map((f) => [f.path, Buffer.from(f.bytes)
    .toString('utf8')]));
  for (const f of ['robots.txt', 'sitemap.xml', 'llms.txt', '404.html']) {
    assert.ok(by.has(f), f);
  }
  assert.match(by.get('sitemap.xml'), /https:\/\/demo-bakery\.ae\//);
  const home = by.get('index.html');
  assert.match(home, /rel="canonical" href="https:\/\/demo-bakery\.ae\/"/);
  assert.match(home, new RegExp('og:image"\\s+content="https://demo-bakery'
    + '\\.ae/demo-bakery-hero-picture\\.png"'));
  assert.ok(r.files.some((f) => f.path === 'demo-bakery-hero-picture.png'),
    'the hero picture is in the site folder beside index.html');
  const again = handoverSite({ files: r.files, domain: 'demo-bakery.ae',
    now: '2026-12-20' });
  assert.equal(again.ok, true, again.problems.join('; '));
  assert.equal(again.did.files.length, 0, 'a second handover adds no file');
});

test('handover refuses a word that is not a domain', () => {
  const dir = build();
  const r = handoverSite({ files: filesOf(dir), domain: 'Not yet' });
  assert.equal(r.ok, false);
  assert.match(r.problems[0], /not a domain name/);
});
