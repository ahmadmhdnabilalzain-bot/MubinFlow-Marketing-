// The two places the SEO gates were narrowed for the filed legal texts
// and the signed footer, with what must still be refused.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CLAIM } from './lib/seo-geo-g-extra.mjs';
import { mixedCopy } from './lib/seo-geo-g-intl.mjs';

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
const site = (...pages) => ({ config: {}, pages });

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
