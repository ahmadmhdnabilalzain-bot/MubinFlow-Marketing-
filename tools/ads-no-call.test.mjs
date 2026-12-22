// LEDGER 4wz: the ads package has no monthly review call or other human
// call; the client has the live dashboard and the written report. No
// client line of the ads groups may offer a call or a meeting. ("Calls"
// as an ad result is a figure, not an offer, and stays allowed.)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const GROUPS = path.resolve(HERE, '../org/client-arabic/groups');
const OFFER = new RegExp([
  '(review|monthly|weekly|strategy|account|kick-?off) (call|meeting)',
  '(book|schedule|join|arrange) (a|your) (call|meeting)',
  "we(?: will|'ll) (call|phone) you",
  'اجتماع', 'مكالمة (مراجعة|شهرية|أسبوعية)',
].join('|'), 'i');

/** Every string under a value, with split lines joined as they read. */
export function lines(v) {
  if (typeof v === 'string') return [v];
  if (Array.isArray(v) && v.every((x) => typeof x === 'string')) {
    return [v.join('')];
  }
  return Object.values(v ?? {}).flatMap(lines);
}

export const offers = (data) => lines(data).filter((s) => OFFER.test(s));

test('4wz: no ads client line offers a call or a meeting', () => {
  const files = fs.readdirSync(GROUPS).filter((f) => f.startsWith('ads-'));
  assert.ok(files.includes('ads-report.json'));
  const found = files.flatMap((f) => offers(JSON.parse(
    fs.readFileSync(path.join(GROUPS, f), 'utf8'))).map((s) => `${f}: ${s}`));
  assert.deepEqual(found, []);
});

test('4wz planted: a review call or a meeting is found', () => {
  assert.equal(offers({ en: { a: ['Join your monthly ', 'review call.'] },
    ar: { a: 'نحجز لكم اجتماع' } }).length, 2);
  assert.deepEqual(offers({ en: { a: '12 calls from the ad' } }), []);
});
