// The two places the SEO gates were narrowed for the filed legal texts
// and the signed footer, with what must still be refused.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CLAIM } from './lib/seo-geo-g-extra.mjs';
import { arabicMetadata, mixedCopy } from './lib/seo-geo-g-intl.mjs';

test('a denial passes only where the negation governs the word', () => {
  for (const ok of ['not a certification by any authority',
    'This is not certification.', 'MubinFlow is not certified.',
    'وليس ذلك استشارة، ولا شهادة من أي جهة.',
    'نحن غير معتمدين من أي جهة.']) assert.doesNotMatch(ok, CLAIM, ok);
  for (const bad of ['Our certification', 'a certification by the '
    + 'authority', 'We are certified.', 'not only a certification',
  'why not get our certification', 'Why not certification?',
  'We do not hide that we are certified.',
  'حاصلون على شهادة من الجهة.', 'نحن معتمدون من الهيئة.',
  'ليس سرًا أننا معتمدون من الهيئة.',
  // a word that only ends like a denial denies nothing
  'نحن فعلا معتمدون من الهيئة.',
  'أولا معتمدون من الهيئة.']) assert.match(bad, CLAIM, bad);
});

test('the client approving the work is no claim', () => {
  assert.doesNotMatch('وأنت تعتمد كل عمل قبل استخدامه', CLAIM);
});

const AR = 'وهو منتج من QuotesDone Technologies في دبي';
const page = (path, text) => ({ path, url: path, p: { text, meta: {},
  ldAll: [], flow: [{ tag: 'p', text }] } });
// the client's product names, as the order's gate settings give them
const site = (...pages) => ({ config: { brand: ['Nakhla',
  'Nakhla - Stock'], products: ['Nakhla - Stock'] }, pages });

test('the maker the footer credits may be named in Arabic copy', () => {
  const credit = page('/en/', 'MubinFlow is made by QuotesDone '
    + 'Technologies, Dubai, United Arab Emirates.');
  assert.deepEqual(mixedCopy(site(credit, page('/ar/a', AR))), []);
  assert.equal(mixedCopy(site(page('/ar/a', AR))).length, 1);
});

test('only the signed name, letter for letter', () => {
  const credit = page('/en/', 'MubinFlow is made by QuotesDone '
    + 'Technologies, Dubai, United Arab Emirates.');
  const other = 'وهو منتج من Technologies QuotesDone Cloud Suite في دبي';
  assert.equal(mixedCopy(site(credit, page('/ar/a', other))).length, 1);
});

const withAlt = (alt) => site({ path: '/ar/', url: '/ar/', p: { lang: 'ar',
  title: '', description: '', meta: {}, imgs: [{ alt }], ldAll: [], flow: [],
  alternates: [], robots: [], canonicals: [] } });

test('a product name in Latin beside Arabic words is Arabic text', () => {
  assert.deepEqual(arabicMetadata(withAlt('Nakhla - Stock, عرض توضيحي')),
    []);
  // the brand alone is a logo's alt; a product alone is not Arabic text
  assert.deepEqual(arabicMetadata(withAlt('Nakhla')), []);
  for (const bad of ['Nakhla - Stock', 'Stock dashboard, عرض',
    'Nakhla - Stock shows every shelf, عرض']) {
    assert.equal(arabicMetadata(withAlt(bad)).length, 1, bad);
  }
});

test('the same holds for a paragraph on an Arabic page', () => {
  const said = (t) => mixedCopy(site(page('/ar/', t))).length;
  assert.equal(said('Nakhla - Stock متاح'), 0);
  assert.equal(said('Nakhla - Stock Live'), 1);
  assert.equal(said('Nakhla - Bookings covers everything متاح'), 1);
});

test('the credited maker may stand in an Arabic title', () => {
  const credit = page('/en/', 'MubinFlow is made by QuotesDone '
    + 'Technologies, Dubai, United Arab Emirates.');
  const alt = (words) => withAlt(words).pages[0];
  assert.deepEqual(arabicMetadata(site(credit,
    alt('إشعار الخصوصية | QuotesDone Technologies'))), []);
  assert.equal(arabicMetadata(site(credit,
    alt('إشعار | Privacy of QuotesDone Technologies'))).length, 1);
});

test('no length of a title or description stops a site (4za)', async () => {
  const { metaLengths } = await import('./lib/seo-geo-g-links.mjs');
  const one = (title, description) => ({ config: {}, pages: [{ url: '/en/',
    path: '/en/', p: { title, description, meta: {}, robots: [] } }] });
  const long = 'word '.repeat(60);
  assert.deepEqual(metaLengths(one(long, long)), []);
  assert.equal(metaLengths(one('', '')).length, 2);
});
