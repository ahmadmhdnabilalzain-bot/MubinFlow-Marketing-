import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { checkRivals, awaitingSignOff, pickRivals }
  from './lib/rivals.mjs';

const NOW = Date.parse('2026-12-14');
const five = ['a', 'b', 'c', 'd', 'e'].map((h) => ({
  handle: `@${h}`, reason: 'steady reach', speciality: 'pizza',
  grade: 'mid' }));
const study = { whoLeads: 'x', whyTheyWin: 'x', engagement: 'x',
  contentAndHooks: 'x', howWeDoBetter: 'x' };
const read = (o = {}) => ({ category: 'cafes', accounts: five, study,
  readOn: '2026-12-01', signedBy: 'marketing-strategist', city: 'Dubai',
  ...o });
const file = (...cats) => ({ market: 'Dubai', staleAfterDays: 45,
  signedBy: 'marketing-strategist', perEmirate: ['legal'],
  categories: cats });
const has = (f, needle) => assert.ok(
  checkRivals(f, NOW).some((p) => p.includes(needle)), needle);

test('a fresh signed category of five passes', () => {
  assert.deepEqual(checkRivals(file(read()), NOW), []);
});

test('a pending category with no accounts passes', () => {
  const p = { category: 'cafes', accounts: [], pending: 'On first use.',
    readOn: null, signedBy: null };
  assert.deepEqual(checkRivals(file(p), NOW), []);
});

test('an entry read 46 days ago is stale', () => {
  has(file(read({ readOn: '2026-10-29' })), 'stale');
});

test('an entry read 45 days ago is still fresh', () => {
  assert.deepEqual(checkRivals(file(read({ readOn: '2026-10-30' })), NOW),
    []);
});

test('four accounts fail', () => {
  has(file(read({ accounts: five.slice(1) })), 'needs 5 accounts');
});

test('a pending entry that holds accounts fails', () => {
  has(file(read({ pending: 'x' })), 'pending but holds accounts');
});

test('a wrong signature or a future entry fails', () => {
  has(file(read({ signedBy: 'someone-else' })), 'signedBy must be');
  has(file(read({ signedBy: '' })), 'signedBy must be');
  has(file(read({ readOn: '2027-01-01' })), 'in the future');
});

test('4vx: an unsigned entry passes and is reported as awaiting', () => {
  const f = file(read({ signedBy: null }));
  assert.deepEqual(checkRivals(f, NOW), []);
  assert.deepEqual(awaitingSignOff(f), [
    'category-rivals cafes: awaiting marketing-strategist sign-off']);
  assert.deepEqual(awaitingSignOff(file(read())), []);
});

test('4vx: the stored entries are unsigned, nobody has signed', () => {
  assert.equal(awaitingSignOff(real).length, 17);
  assert.ok(real.categories.every((e) => e.signedBy === null));
});

test('a repeated category and a bad handle fail', () => {
  has(file(read(), read()), 'listed twice');
  has(file(read({ accounts: [{ handle: 'x', reason: 'r' }] })),
    'is not an @handle');
});

test('the market must be Dubai', () => {
  has({ ...file(read()), market: 'Abu Dhabi' }, 'market is Dubai');
});

test('4bc: an account with no speciality or a sector grade fails', () => {
  const bad = (o) => file(read({ accounts: [{ ...five[0], ...o },
    ...five.slice(1)] }));
  has(bad({ speciality: '' }), 'has no speciality');
  has(bad({ grade: 'food and drink' }), 'is not one of');
  assert.deepEqual(checkRivals(file(read({ accounts: [{ ...five[0],
    grade: 'not known' }, ...five.slice(1)] })), NOW), []);
});

test('4hl: a stored study needs the five parts of the reasoning', () => {
  has(file(read({ study: undefined })), 'no study');
  has(file(read({ study: { ...study, whyTheyWin: ' ' } })),
    'study has no whyTheyWin');
});

test('4hl: legal rows are per emirate, others have none', () => {
  const legal = (o = {}) => read({ category: 'legal', emirate: 'sharjah',
    ...o });
  assert.deepEqual(checkRivals(file(legal(),
    legal({ emirate: 'dubai' })), NOW), []);
  has(file(legal({ emirate: undefined })), 'needs an emirate row');
  has(file(legal({ emirate: 'narnia' })), 'is not an emirate');
  has(file(read({ emirate: 'dubai' })), 'emirate rows are only for');
  has(file(legal(), legal()), 'listed twice');
});

const real = JSON.parse(fs.readFileSync(
  new URL('../org/category-rivals.json', import.meta.url), 'utf8'));

test('4hl: the stored file passes today, so a stale entry fails CI', () => {
  assert.deepEqual(checkRivals(real), []);
});

test('4hl: the ten sector studies exist, legal per emirate', () => {
  const ids = new Set(real.categories.map((c) => c.category));
  assert.ok(ids.size >= 11, `only ${ids.size} categories`);
  const legal = real.categories.filter((c) => c.category
    === 'legal-services').map((c) => c.emirate).sort();
  assert.deepEqual(legal, ['abu-dhabi', 'ajman', 'dubai', 'fujairah',
    'ras-al-khaimah', 'sharjah', 'umm-al-quwain']);
  assert.deepEqual(real.perEmirate, ['legal-services']);
});

test('4he: the quote flow reads the stored study, not a search', () => {
  const root = new URL('../', import.meta.url);
  const dir = new URL('skills/trend-analyst/playbooks/', root);
  const text = fs.readFileSync(new URL('refresh-category-rivals.md', dir),
    'utf8');
  assert.match(text, /category-rivals/);
  const onb = JSON.parse(fs.readFileSync(
    new URL('org/lifecycle/onboarding.json', root), 'utf8'));
  assert.ok(onb.order.includes('proposal'));
  assert.ok(onb.artifacts['cost-model'].feeds.includes('proposal'),
    'the costing feeds the proposal');
  const needs = onb.artifacts.proposal.needs.map(
    (n) => `${n.artifact}:${n.status}`);
  assert.ok(needs.includes('cost-model:signed-off'),
    'the proposal waits for the signed costing');
  const at = (a) => onb.order.indexOf(a);
  assert.ok(at('cost-model') < at('proposal'), 'costing comes first');
});

test('4hl: a study part may be a list of lines', () => {
  const lines = { ...study, whyTheyWin: ['one line', 'and another'] };
  assert.deepEqual(checkRivals(file(read({ study: lines })), NOW), []);
  has(file(read({ study: { ...study, whyTheyWin: [] } })),
    'study has no whyTheyWin');
  has(file(read({ study: { ...study, whyTheyWin: ['ok', ' '] } })),
    'study has no whyTheyWin');
});

test('4hl: every stored entry holds five accounts and a study', () => {
  assert.equal(real.categories.length, 17);
  for (const e of real.categories) {
    const at = `${e.category}/${e.emirate ?? ''}`;
    assert.equal(e.pending, undefined, `${at} is still pending`);
    assert.equal(e.accounts.length, 5, `${at} has no five accounts`);
    assert.ok(e.study, `${at} has no study`);
    assert.ok(Array.isArray(e.source) && e.source.length,
      `${at} does not say how it was read`);
  }
});

test('a reading date that is no real date is refused, never fresh', () => {
  has(file(read({ readOn: '2026-99-99' })), 'is not a date');
});

test('every entry names its city', () => {
  has(file(read({ city: undefined })), 'has no city');
  assert.deepEqual(checkRivals(file(read(), read({ city: 'Ajman' })), NOW),
    []);
});

test('the reader picks the entry of the client\'s city', () => {
  const ajman = read({ city: 'Ajman' });
  const f = file(read(), ajman);
  assert.equal(pickRivals(f, 'cafes', ' ajman ').entry, ajman);
});

test('a city with no entry is said plainly, never Dubai instead', () => {
  assert.deepEqual(pickRivals(file(read()), 'cafes', 'Fujairah'),
    { entry: null, note: 'no entry for this city yet' });
  assert.throws(() => pickRivals(file(read()), 'cafes', ''), /city/);
});

test('the stored legal rows are picked by their own city', () => {
  const got = pickRivals(real, 'legal-services', 'Sharjah').entry;
  assert.equal(got.emirate, 'sharjah');
});
