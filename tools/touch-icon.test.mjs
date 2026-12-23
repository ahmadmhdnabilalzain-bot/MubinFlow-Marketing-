// The share-meta rule (4sh-93): a built page carries an og:image and an
// apple-touch-icon (cut from the logo: site-mark.test.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { headTags } from './lib/site-layer.mjs';
import { specFromPage } from './lib/site-layer-spec.mjs';
import { applyTechnicalLayer } from './lib/site-layer-apply.mjs';
import { scanText } from './check-ui-bans.mjs';

const PAGE = '<!doctype html><html lang="en" dir="ltr"><head><title>Zaffran '
  + 'Market | Saffron</title></head><body><h1>Saffron</h1><p>Saffron '
  + 'threads from Dubai.</p><img src="assets/saffron.png" alt="Saffron '
  + 'threads in a tin"></body></html>';
const ORDER = { brand: { name: 'Zaffran Market' } };
const deps = { origin: 'https://zaffran.example', now: '2026-12-21' };

function site() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'touch-'));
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

test('a built page with the layer passes share-meta', async () => {
  const dir = site();
  const icon = '/apple-touch-icon.png';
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
  const dir = site();
  const made = specFromPage(ORDER, PAGE, { ...deps, hero: '/hero.png' });
  applyTechnicalLayer(dir, made.spec);
  const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  assert.ok(scanText('index.html', html).some((f) =>
    f.rule === 'share-meta'));
});
