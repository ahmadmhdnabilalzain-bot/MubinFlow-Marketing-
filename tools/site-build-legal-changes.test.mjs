// The cuts in the client's filed legal text are built only once the
// client has approved the copy that carries them (W-SITE-BUILD).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { approvedCopy, withLegalChanges } from
  './lib/site-build/legal-changes.mjs';

const FROM = 'We sell adverts and websites.';
const copy = (changes) => ({ legalChanges: changes, pages: [
  { path: '/terms', text: { en: { body: `# Terms\n\n${FROM}` },
    ar: { body: `# الشروط\n\n${FROM}` } } }] });
const cut = (language) => ({ page: 'terms', language, from: FROM,
  to: 'We sell websites.', names: ['adverts'] });
const both = () => copy([cut('en'), cut('ar')]);

test('an approved change is built in both languages', () => {
  const r = withLegalChanges(both(), true);
  assert.deepEqual(r.faults, []);
  assert.match(r.copy.pages[0].text.en.body, /We sell websites\./);
  assert.match(r.copy.pages[0].text.ar.body, /We sell websites\./);
});

test('before approval the filed text is built as it stands', () => {
  const given = both();
  const r = withLegalChanges(given, false);
  assert.deepEqual(r.faults, []);
  assert.deepEqual(r.copy.pages, given.pages);
});

test('a sentence no longer in the filed text is refused by name', () => {
  const stale = { ...cut('en'), from: 'A sentence since removed.' };
  for (const approved of [true, false]) {
    const [fault] = withLegalChanges(copy([stale]), approved).faults;
    assert.match(fault, /terms \(en\).*A sentence since removed\./);
  }
});

const make = { artifact: 'website-copy', kind: 'make' };
const client = { artifact: 'website-copy', kind: 'sign-off', typed: 'yes',
  role: 'client' };
const seat = { artifact: 'website-copy', kind: 'sign-off' };
const signed = (records, more) =>
  ({ signed: ['website-copy'], records, ...more });

test('the client approved the copy: typed, signed, not waiting', () => {
  assert.equal(approvedCopy(signed([make, client])), true);
  assert.equal(approvedCopy({ signed: [], records: [make, client] }), false);
  assert.equal(approvedCopy(signed([make, client],
    { awaiting: [{ artifact: 'website-copy', version: 2 }] })), false);
});

test('a seat\'s sign-off is not the client\'s approval', () => {
  assert.equal(approvedCopy(signed([make, seat])), false);
  assert.equal(approvedCopy(signed([])), false);
});

test('a copy remade since the client approved it is not approved', () => {
  assert.equal(approvedCopy(signed([make, client, make, seat])), false);
});
