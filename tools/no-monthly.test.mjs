// LEDGER 4nr: we sell per job and as our packages. No monthly plan, no
// subscription, no month-to-month term. This reads what a client sees
// or signs (the price rows, the pages' words in English and Arabic,
// the sign-up terms and words) and fails on any offer of a monthly plan.
// A line that is not an offer (a report's rhythm, the client's own
// growth pace, the operator's cost table) is listed below with its
// reason; a listed line that no longer exists fails too, so the list
// cannot go stale.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const rd = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

export const EN = new RegExp('monthly|per month|a month|each month|'
  + 'every month|this month|month\'s|by month|month[- ]to[- ]month|'
  + 'subscri|/month', 'i');
export const AR = new RegExp('شهري|شهريا|شهرياً|في الشهر|كل شهر|هذا الشهر|'
  + 'حسب الشهر|اشتراك|الشهرية');
export const BAD_PER = new Set(['month', 'monthly', 'year', 'week']);

/** Why a price row is not per job or package, or null. */
export function perProblem(row) {
  return row.per === 'month' || row.per === 'monthly'
    ? `${row.id}: priced per ${row.per}; a job or a package is the unit`
    : null;
}

/** Every string of a messages file, with its key path. */
export function strings(o, p = '') {
  if (typeof o === 'string') return [[p, o]];
  return o && typeof o === 'object' ? Object.entries(o).flatMap(
    ([k, v]) => strings(v, p ? `${p}.${k}` : k)) : [];
}

/** The offers of a monthly plan in a messages file, by key path. */
export function messageHits(json, re, allow = {}) {
  return strings(json).filter(([k, v]) => re.test(v) && !(k in allow))
    .map(([k, v]) => `${k}: ${v}`);
}

// Reviewed lines that are not an offer. Each has its reason.
const NOT_AN_OFFER_EN = {
  'me.figures.pace': 'the client\'s own growth pace, not our price',
  'me.figures.stepsLead': 'the client\'s own growth pace, not our price',
  'signup.operator.lead': 'the operator lists orders by calendar month',
  'costs.clientsHint': 'the operator\'s cost table, by calendar month',
  'costs.months': 'the operator\'s cost table, by calendar month',
  'titles.unsubscribeId': 'unsubscribe from our e-mail, not an offer',
};
const NOT_AN_OFFER_AR = {
  'me.figures.pace': NOT_AN_OFFER_EN['me.figures.pace'],
  'me.figures.stepsLead': NOT_AN_OFFER_EN['me.figures.stepsLead'],
  'signup.operator.lead': NOT_AN_OFFER_EN['signup.operator.lead'],
  'costs.clientsHint': NOT_AN_OFFER_EN['costs.clientsHint'],
  'costs.months': NOT_AN_OFFER_EN['costs.months'],
  'titles.unsubscribeId': NOT_AN_OFFER_EN['titles.unsubscribeId'],
};

test('4nr: no price is per month', () => {
  const rows = JSON.parse(rd('org/prices.json')).items;
  assert.deepEqual(rows.map(perProblem).filter(Boolean), []);
  assert.ok(rows.length > 5);
});

test('4nr: the pages offer no monthly plan, in English or Arabic', () => {
  const dir = 'apps/web/src/messages';
  const en = JSON.parse(rd(`${dir}/en.json`));
  const ar = JSON.parse(rd(`${dir}/ar.json`));
  assert.deepEqual(messageHits(en, EN, NOT_AN_OFFER_EN), []);
  assert.deepEqual(messageHits(ar, AR, NOT_AN_OFFER_AR), []);
});

test('4nr: every reviewed line still exists and still matches', () => {
  const dir = 'apps/web/src/messages';
  for (const [f, allow, re] of [['en', NOT_AN_OFFER_EN, EN],
    ['ar', NOT_AN_OFFER_AR, AR]]) {
    const all = new Map(strings(JSON.parse(rd(`${dir}/${f}.json`))));
    for (const k of Object.keys(allow)) {
      assert.ok(all.has(k) && re.test(all.get(k)),
        `${f} ${k}: listed but gone or no longer matching`);
    }
  }
});

const TEXTS = ['packages/signup/texts/terms.md',
  'packages/signup/texts/privacy.md', 'packages/signup/src/pay.ts',
  'packages/signup/src/terms-plain.ts', 'packages/contract/src/'
  + 'marketing-order-id.ts', 'packages/engine/src/marketing/pay-gate.ts'];

test('4nr: the terms and the sign-up words offer no monthly plan', () => {
  const hit = [];
  for (const f of TEXTS) {
    rd(f).split('\n').forEach((l, i) => {
      if (/no monthly|not a monthly|4nr/.test(l)) return;
      if (EN.test(l) || AR.test(l)) hit.push(`${f}:${i + 1}: ${l.trim()}`);
    });
  }
  assert.deepEqual(hit, []);
});

test('4nr: the scanner finds a planted monthly offer', () => {
  assert.match(perProblem({ id: 'x', per: 'month' }), /priced per month/);
  assert.equal(perProblem({ id: 'x', per: 'package' }), null);
  assert.equal(messageHits({ a: { b: 'Plan, 99 a month' } }, EN).length, 1);
  assert.equal(messageHits({ a: { b: 'اشتراك شهري' } }, AR).length, 1);
  assert.equal(messageHits({ a: { b: 'Pay once for this package' } }, EN)
    .length, 0);
  assert.equal(messageHits({ a: 'month to month, cancel any time' },
    EN).length, 1);
  assert.equal(messageHits({ a: { b: 'x a month' } }, EN,
    { 'a.b': 'reviewed' }).length, 0);
});
