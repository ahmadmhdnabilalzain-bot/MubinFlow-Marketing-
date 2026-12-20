// WL-17: a one-page build passes the page-level SEO and GEO gates only;
// the site-level gates (about page, glossary, Bing check, and the
// facts of the Organization, offers and llms files) run at delivery.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { checkSeoGeoDir, gatesAt, SITE_LEVEL, GATES }
  from './lib/seo-geo-gates.mjs';
import { seoGeoRefusals } from './lib/build-seo-gate.mjs';
import { specFromPage } from './lib/site-layer-spec.mjs';

const ids = (r) => new Set(r.problems.map((p) => p.gate));

/** A folder holding a bare one-page site (no layer: it fails gates). */
function onePage() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lvl-'));
  fs.writeFileSync(path.join(dir, 'index.html'), '<!doctype html>'
    + '<html lang="en"><head><title>Demo</title><link rel="canonical" '
    + 'href="https://demo.example/"></head><body><main><h1>Demo</h1>'
    + '<p>Short page.</p></main></body></html>');
  return dir;
}

test('the page level leaves out exactly the site-level gates', () => {
  const page = gatesAt('page').map((g) => g.id);
  assert.equal(page.length, GATES.length - SITE_LEVEL.length);
  for (const id of SITE_LEVEL) assert.ok(!page.includes(id), id);
  assert.equal(gatesAt('site').length, GATES.length);
  for (const id of ['brand-hub', 'glossary', 'bing-verify']) {
    assert.ok(SITE_LEVEL.includes(id), id);
  }
});

test('a one-page build is not refused for a site-level gate', () => {
  const dir = onePage();
  const page = checkSeoGeoDir(dir, { level: 'page' });
  const site = checkSeoGeoDir(dir);
  for (const id of SITE_LEVEL) {
    assert.ok(!ids(page).has(id), `${id} ran at page level`);
  }
  for (const id of ['brand-hub', 'glossary', 'bing-verify']) {
    assert.ok(ids(site).has(id), `${id} did not run at site level`);
  }
  assert.ok(site.gates > page.gates);
});

test('the build refusals run the page level, delivery the site', () => {
  const dir = onePage();
  const rec = { buildDir: path.basename(dir) };
  const lines = seoGeoRefusals(rec, path.join(dir, '..', 'order.json'));
  const text = lines.join('\n');
  for (const id of ['brand-hub', 'glossary', 'bing-verify']) {
    assert.ok(!text.includes(`gate ${id} `), `${id} refused a build`);
  }
  assert.ok(text.includes('SEO and GEO gate'), 'page gates still run');
});

test('the layer takes the page\'s own first picture as its image', () => {
  const html = '<html lang="en"><head><title>T</title></head><body>'
    + '<img src="/a-cake.png" width="1" height="1" alt="A cake">'
    + '<p>Words.</p></body></html>';
  const { spec } = specFromPage({ client: 'c' }, html,
    { origin: 'https://demo.example', now: '2026-12-20' });
  assert.equal(spec.pages[0].image, '/a-cake.png');
  assert.equal(spec.pages[0].imageAlt, 'A cake');
  const none = specFromPage({ client: 'c' }, '<html lang="en"><title>T'
    + '</title><p>W.</p>', { origin: 'https://demo.example' });
  assert.equal(none.spec.pages[0].image, undefined);
});
