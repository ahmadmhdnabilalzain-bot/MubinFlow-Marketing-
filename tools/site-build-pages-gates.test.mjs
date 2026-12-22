// The two places the SEO gates were narrowed for the filed legal texts
// and the signed footer, with what must still be refused.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CLAIM } from './lib/seo-geo-g-extra.mjs';
import { mixedCopy } from './lib/seo-geo-g-intl.mjs';

test('a denied certification passes, a claimed one does not', () => {
  for (const ok of ['not a certification by any authority',
    'This is not certification.']) assert.doesNotMatch(ok, CLAIM, ok);
  for (const bad of ['Our certification', 'a certification by the '
    + 'authority', 'cannot certification', 'We are certified.',
  'not only a certification']) assert.match(bad, CLAIM, bad);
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
