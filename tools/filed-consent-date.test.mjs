// A consent dated today in the UAE is on file from midnight in Dubai.
import assert from 'node:assert/strict';
import test from 'node:test';
import { filedOf } from './lib/site-build/blocks/filed.mjs';

const quote = (consentedOn) => ({ quote: { en: 'Good', ar: 'جيد' },
  name: { en: 'A', ar: 'أ' }, source: 'email', consentedOn });
const kept = (day, now) => filedOf({ siteProof: { file: 'q' } },
  () => ({ quotes: [quote(day)] }), now).proof.length;

// 20:30 UTC on 1 March is 00:30 on 2 March in Dubai
const LATE = Date.parse('2026-03-01T20:30:00Z');
const EARLY = Date.parse('2026-03-01T19:59:00Z');

test('today in Dubai counts just after its midnight', (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: LATE });
  assert.equal(kept('2026-03-02', LATE), 1);
});

test('tomorrow in Dubai does not count yet', () => {
  assert.equal(kept('2026-03-02', EARLY), 0);
  assert.equal(kept('2026-03-03', LATE), 0);
});

test('a day that does not exist is not on file', () => {
  assert.equal(kept('2026-02-30', LATE), 0);
});
