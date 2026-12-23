// The SEO gates read a site in the form our builder writes it: pages
// named "<slug>.html" under /en/ and /ar/, product pages with their own
// name line. Each gate is proven on a planted fault and an honest page.
import test from 'node:test';
import assert from 'node:assert/strict';
import { brandHub, faqPresent } from './lib/seo-geo-g-more.mjs';
import { noLoginWall } from './lib/seo-geo-g-reach.mjs';
import { imageAlt } from './lib/seo-geo-g-links.mjs';
import { pageRecord, urlFor } from './lib/seo-geo-site.mjs';
import { name } from './lib/site-build/pages/opening.mjs';

const ORIGIN = 'https://example.test';
const doc = (main) => '<!doctype html><html lang="en"><head>'
  + `<title>t</title></head><body><main>${main}</main></body></html>`;
const site = (...pages) => ({ origin: ORIGIN, config: {}, pages: pages
  .map(([file, main]) => pageRecord(urlFor(ORIGIN, file), doc(main))) });

const ABOUT = '<h1>About</h1><p>Example Studio L.L.C. of Dubai was '
  + 'founded by its founder.</p>';

test('brand-hub finds the About page the builder names about.html', () => {
  assert.deepEqual(brandHub(site(['en/about.html', ABOUT])), []);
  const bare = brandHub(site(['en/about.html', '<h1>About</h1><p>We.</p>']));
  assert.match(bare[0].message, /the About page lacks/);
  assert.match(brandHub(site(['en/index.html', ABOUT]))[0].message,
    /no About page/);
});

const PRODUCT = name({ name: 'Example - Product', live: { en: 'Live' } },
  'en');
const ASKED = '<details><summary>Q?</summary><p>An answer.</p></details>';

test('faq-present asks the builder\'s own product page for a FAQ', () => {
  const page = (rest) => site(['en/insurance-brokers.html',
    `${PRODUCT}<h1>P</h1><p>x</p>${rest}`]);
  assert.match(faqPresent(page(''))[0].message, /has no FAQ/);
  assert.deepEqual(faqPresent(page(ASKED)), []);
  assert.deepEqual(faqPresent(site(['en/contact.html', '<h1>C</h1>'])), []);
  // a folder-style service page is still asked
  assert.equal(faqPresent(site(['en/services/seo/index.html',
    '<h1>S</h1>'])).length, 1);
});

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
