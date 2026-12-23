// LEDGER 4tc 14, 29, 30, 32, 33, 39: each extra SEO and GEO gate fails
// on its planted fault and passes a clean site. Small sites are built
// in memory, so no folder or network is needed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pageRecord } from './lib/seo-geo-site.mjs';
import { MORE } from './lib/seo-geo-g-more.mjs';

const O = 'https://example.test';
const L = 'abcdefghijklmnopqrstuvwxyz';
const word = (i) => `w${L[i % 26]}${L[Math.floor(i / 26) % 26]}${
  L[Math.floor(i / 676)]}`;
const para = (n) => `<p>${Array.from({ length: n }, (_, i) => word(i))
  .join(' ')}.</p>`;
const page = (path, head, body) => pageRecord(`${O}${path}`,
  `<!doctype html><html lang="en"><head><title>t</title>${head}</head>`
  + `<body><main>${body}</main></body></html>`);

const about = `<h1>About</h1>${para(200)}<p>Example Studio L.L.C. is `
  + 'based in Dubai. Founder: Sara Example.</p>';
const service = (faq) => page('/en/services/seo/', '',
  `<h1>SEO</h1>${para(220)}${faq ? '<details><summary>Cost?</summary>'
    + '<p>Quoted.</p></details>' : ''}`);
const good = () => ({ origin: O, config: {}, assets: new Set(), pages: [
  page('/en/', '<meta name="msvalidate.01" content="x">',
    `<h1>Home</h1>${para(230)}<h2>What is GEO?</h2>${para(20)}`),
  page('/en/about/', '', about), service(true)] });

const PLANT = {
  'bing-verify': (s) => { s.pages[0] = page('/en/', '', '<h1>H</h1>'); },
  'keyword-stuffing': (s) => { s.pages[0] = page('/en/', '<meta '
    + 'name="msvalidate.01" content="x">', '<h1>H</h1><p>'
    + 'best seo agency dubai '.repeat(12) + '</p>'); },
  'thin-pages': (s) => s.pages.push(page('/en/seo-dubai/', '',
    '<h1>Dubai</h1>')),
  'brand-hub': (s) => { s.pages[1] = page('/en/about/', '',
    `<h1>About</h1>${para(30)}`); },
  'faq-present': (s) => { s.pages[2] = service(false); },
  glossary: (s) => { s.pages[0] = page('/en/', '<meta '
    + 'name="msvalidate.01" content="x">', `<h1>Home</h1>${para(230)}`); },
};

test('the clean site passes every extra gate', () => {
  for (const g of MORE) assert.deepEqual(g.run(good()), [], g.id);
});

for (const g of MORE) {
  test(`gate ${g.id} fails its planted fault`, () => {
    const s = good();
    PLANT[g.id](s);
    assert.ok(g.run(s).length > 0, `${g.id} did not fail`);
  });
}

test('brand-hub finds an About page saved as about.html', () => {
  const s = good();
  s.pages[1] = { ...s.pages[1], path: '/en/about.html' };
  assert.deepEqual(MORE.find((g) => g.id === 'brand-hub').run(s), []);
});

test('faq-present reads the page names the website build writes', () => {
  const ld = `<script type="application/ld+json">${JSON.stringify({
    '@type': 'SoftwareApplication',
    '@id': `${O}/en/marketing.html#service` })}</script>`;
  const s = good();
  s.pages.push(page('/en/marketing.html', ld, `<h1>Marketing</h1>${
    para(220)}`));
  const gate = MORE.find((g) => g.id === 'faq-present');
  assert.match(JSON.stringify(gate.run(s)), /marketing\.html/);
});
