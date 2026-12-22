// The cuts in the client's filed legal text are built only once the
// client has approved the copy that carries them (W-SITE-BUILD).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { approvedCopy, withLegalChanges } from
  './lib/site-build/legal-changes.mjs';

const FROM = 'We sell adverts and websites.';
const copy = (changes) => ({ legalChanges: changes, pages: [
  { path: '/terms', english: `# Terms\n\n${FROM}`,
    arabic: `# الشروط\n\n${FROM}` }] });
const cut = (language) => ({ page: 'terms', language, from: FROM,
  to: 'We sell websites.', names: ['adverts'] });
const both = () => copy([cut('english'), cut('arabic')]);

test('an approved change is built in both languages', () => {
  const r = withLegalChanges(both(), true);
  assert.deepEqual(r.faults, []);
  assert.match(r.copy.pages[0].english, /We sell websites\./);
  assert.match(r.copy.pages[0].arabic, /We sell websites\./);
});

test('before approval the filed text is built as it stands', () => {
  const given = both();
  const r = withLegalChanges(given, false);
  assert.deepEqual(r.faults, []);
  assert.deepEqual(r.copy.pages, given.pages);
});

test('a sentence no longer in the filed text is refused by name', () => {
  const stale = { ...cut('english'), from: 'A sentence since removed.' };
  for (const approved of [true, false]) {
    const [fault] = withLegalChanges(copy([stale]), approved).faults;
    assert.match(fault, /terms \(english\).*A sentence since removed\./);
  }
});

test('the client approved the copy: signed and not waiting again', () => {
  assert.equal(approvedCopy({ signed: ['website-copy'] }), true);
  assert.equal(approvedCopy({ signed: [] }), false);
  assert.equal(approvedCopy({ signed: ['website-copy'],
    awaiting: [{ artifact: 'website-copy', version: 2 }] }), false);
});
