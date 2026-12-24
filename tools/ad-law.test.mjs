import assert from 'node:assert/strict';
import { test } from 'node:test';
import { lawPages, lineOf, readAd, verdictOf } from './lib/ad-law.mjs';

const QUOTE = 'MOHAP licence number must show on the account';

test('the quoted words are found on their line of the page', () => {
  assert.ok(lineOf('healthcare-advertising.md', QUOTE) > 1);
  assert.equal(lineOf('healthcare-advertising.md', 'words not there at all'),
    0);
});

test('a verdict stands only on a real line', () => {
  const v = verdictOf(JSON.stringify({ verdict: 'number',
    need: 'mohap-ad-licence', name: { en: 'MOHAP licence', ar: 'ترخيص' },
    page: 'healthcare-advertising.md', quote: QUOTE }));
  assert.equal(v.verdict, 'number');
  assert.ok(v.line > 1);
  assert.throws(() => verdictOf('{"verdict":"not-allowed","why":"x",'
    + '"page":"healthcare-advertising.md","quote":"invented words here"}'));
  assert.throws(() => verdictOf('I think it is fine'));
});

test('the reader is given whole pages and the words as data', async () => {
  let seen;
  const v = await readAd({ platform: 'meta', words: ['Open daily'] },
    async (r) => { seen = r; return '{"verdict":"fine"}'; });
  assert.equal(v.verdict, 'fine');
  assert.ok(seen.task.includes(lawPages()));
  assert.ok(seen.task.includes('["Open daily"]'));
});
