// The SEO gates read a site in the form our builder writes it: pages
// named "<slug>.html" under /en/ and /ar/. Each gate is proven on a planted
// fault and an honest page.
import test from 'node:test';
import assert from 'node:assert/strict';
import { noLoginWall } from './lib/seo-geo-g-reach.mjs';
import { imageAlt } from './lib/seo-geo-g-links.mjs';
import { pageRecord, urlFor } from './lib/seo-geo-site.mjs';

const ORIGIN = 'https://example.test';
const doc = (main) => '<!doctype html><html lang="en"><head>'
  + `<title>t</title></head><body><main>${main}</main></body></html>`;
const site = (...pages) => ({ origin: ORIGIN, config: {}, pages: pages
  .map(([file, main]) => pageRecord(urlFor(ORIGIN, file), doc(main))) });

test('a login page named login.html is still a login wall', () => {
  assert.equal(noLoginWall(site(['en/login.html', '<h1>In</h1>'])).length, 1);
  assert.deepEqual(noLoginWall(site(['en/logins-explained.html',
    '<h1>L</h1>'])), []);
});

test('a word inside a quoted value is not an attribute', () => {
  const bad = imageAlt(site(['en/x.html',
    '<img src="/a-b.webp" data-note="no alt given">']));
  assert.match(bad[0].message, /image has no alt/);
});
