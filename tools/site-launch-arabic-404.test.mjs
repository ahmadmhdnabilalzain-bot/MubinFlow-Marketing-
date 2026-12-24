// LEDGER 5bf, 4wa: a site in Arabic only never goes live while its "page
// not found" words still wait for the Arabic gate.
import test from 'node:test';
import assert from 'node:assert/strict';
import { arabicOnlyWordless } from './lib/site-launch-step.mjs';

const order = (pages, englishOnArabic) => ({ records: [{
  artifact: 'website-build', buildDir: 'build', pages,
  englishOnArabic }] });
const HELD = ['site-frame.notFoundTitle', 'site-frame.notFoundText'];

test('5bf: an Arabic-only site waits for the 404 words', () => {
  assert.match(arabicOnlyWordless(order(['ar/index.html'], HELD)),
    /Arabic only.*page not found.*Arabic gate/);
});

test('5bf: two languages, or approved words, launch as before', () => {
  const two = order(['en/index.html', 'ar/index.html'], HELD);
  assert.equal(arabicOnlyWordless(two), null);
  assert.equal(arabicOnlyWordless(order(['ar/index.html'],
    ['site-frame.faq'])), null);
  assert.equal(arabicOnlyWordless(order(['ar/index.html'])), null);
  assert.equal(arabicOnlyWordless({ records: [] }), null);
});
