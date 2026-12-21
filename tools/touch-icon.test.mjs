// The share-meta rule (4sh-93): a built page carries an og:image and an
// apple-touch-icon, the icon cut from the client's own picture.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { headTags } from './lib/site-layer.mjs';
import { specFromPage } from './lib/site-layer-spec.mjs';
import { applyTechnicalLayer } from './lib/site-layer-apply.mjs';
import { firstLocalPicture, makeTouchIcon, TOUCH_ICON, TOUCH_PX }
  from './lib/touch-icon.mjs';
import { scanText } from './check-ui-bans.mjs';

const sharp = createRequire(new URL('../packages/asset-pipe/package.json',
  import.meta.url))('sharp');
const png = (w, h) => sharp({ create: { width: w, height: h, channels: 3,
  background: '#a0522d' } }).png().toBuffer();
const PAGE = '<!doctype html><html lang="en" dir="ltr"><head><title>Zaffran '
  + 'Market | Saffron</title></head><body><h1>Saffron</h1><p>Saffron '
  + 'threads from Dubai.</p><img src="assets/saffron.png" alt="Saffron '
  + 'threads in a tin"></body></html>';
const ORDER = { brand: { name: 'Zaffran Market' } };
const deps = { origin: 'https://zaffran.example', now: '2026-12-21' };

async function site(hero) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'touch-'));
  fs.mkdirSync(path.join(dir, 'assets'));
  fs.writeFileSync(path.join(dir, 'assets/saffron.png'), await png(640, 360));
  if (hero) fs.writeFileSync(path.join(dir, 'hero.png'), await png(1200, 630));
  fs.writeFileSync(path.join(dir, 'index.html'), PAGE);
  return dir;
}

test('the head names the touch icon when the page has one', () => {
  const spec = { origin: 'https://a.example', name: 'A', brand: 'A',
    facts: [], org: { name: 'A' }, pages: [] };
  const pg = { path: '/', lang: 'en', title: 'A', description: 'd',
    image: '/o.png', icon: '/apple-touch-icon.png' };
  assert.match(headTags(spec, pg),
    /<link rel="apple-touch-icon" href="https:\/\/a\.example\/apple-touch/);
  assert.doesNotMatch(headTags(spec, { ...pg, icon: undefined }),
    /apple-touch-icon/);
});

test('the icon is a 180 px square cut from the hero picture', async () => {
  const dir = await site(true);
  const got = await makeTouchIcon(dir, PAGE, '/hero.png');
  assert.equal(got, `/${TOUCH_ICON}`);
  const m = await sharp(path.join(dir, TOUCH_ICON)).metadata();
  assert.deepEqual([m.width, m.height, m.format], [TOUCH_PX, TOUCH_PX,
    'png']);
});

test('with no hero the page\'s own first picture is used', async () => {
  const dir = await site(false);
  assert.equal(firstLocalPicture(PAGE), 'assets/saffron.png');
  assert.equal(await makeTouchIcon(dir, PAGE, null), `/${TOUCH_ICON}`);
});

test('no client picture, no icon: nothing is drawn', async () => {
  const dir = await site(false);
  const bare = PAGE.replace(/<img[^>]*>/, '<img src="https://x.test/a.png">');
  assert.equal(firstLocalPicture(bare), null);
  assert.equal(await makeTouchIcon(dir, bare, null), null);
  assert.equal(fs.existsSync(path.join(dir, TOUCH_ICON)), false);
});

test('a built page with the layer passes share-meta', async () => {
  const dir = await site(true);
  const icon = await makeTouchIcon(dir, PAGE, '/hero.png');
  const made = specFromPage(ORDER, PAGE, { ...deps, icon, hero: '/hero.png',
    heroAlt: 'Zaffran Market hero picture' });
  applyTechnicalLayer(dir, made.spec);
  const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  assert.match(html, /rel="apple-touch-icon"/);
  assert.match(html, /property="og:image"/);
  const hits = scanText('index.html', html).filter((f) =>
    f.rule === 'share-meta');
  assert.deepEqual(hits, []);
});

test('without the icon the same page fails share-meta', async () => {
  const dir = await site(true);
  const made = specFromPage(ORDER, PAGE, { ...deps, hero: '/hero.png' });
  applyTechnicalLayer(dir, made.spec);
  const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  assert.ok(scanText('index.html', html).some((f) =>
    f.rule === 'share-meta'));
});
