import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isLawRead } from './lib/rule-door.mjs';
import { lawPages, lineOf, pagesOf, readAds, verdictOf }
  from './lib/ad-law.mjs';

const QUOTE = 'MOHAP licence number must show on the account';
const PAGE = 'healthcare-advertising.md';

test('the quoted words are found on their line of the page', () => {
  assert.ok(lineOf(PAGE, QUOTE) > 1);
  assert.equal(lineOf(PAGE, 'words not there at all'), 0);
});

test('a verdict stands only on a real line', () => {
  const v = verdictOf({ verdict: 'number', need: 'mohap-ad-licence',
    name: { en: 'MOHAP licence', ar: 'ترخيص' }, page: PAGE, quote: QUOTE });
  assert.ok(v.line > 1);
  assert.throws(() => verdictOf({ verdict: 'not-allowed', why: 'x',
    page: PAGE, quote: 'invented words here' }));
});

test('a sector carries its own pages and the general ones only', () => {
  const clinic = pagesOf(['healthcare']);
  assert.ok(clinic.includes(PAGE));
  assert.ok(!clinic.includes('property-advertising-permits.md'));
  assert.ok(pagesOf([]).includes('property-advertising-permits.md'));
  assert.ok(lawPages(['healthcare']).length < lawPages([]).length);
  assert.ok(!pagesOf(['general']).includes(PAGE));
});

test('all the ads of an order go in one small call', async () => {
  const seen = [];
  const got = await readAds({ sectors: ['healthcare'], ads: [
    { platform: 'meta', words: ['Open daily'] },
    { platform: 'tiktok', words: ['Book online'] }] },
  async (r) => { seen.push(r);
    return '{"ads":[{"verdict":"fine"},{"verdict":"fine"}]}'; });
  assert.equal(got.length, 2);
  assert.equal(seen.length, 1);
  assert.ok(isLawRead(seen[0]));
  assert.ok(!isLawRead({ system: 'Write an ad.', task: seen[0].task }));
  await assert.rejects(readAds({ ads: [{ platform: 'x', words: ['a'] }] },
    async () => '{"ads":[]}'), /every ad/);
});
