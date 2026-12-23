// A reference site counts as studied only when nothing in its study is
// left open (LEDGER 5aj).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { faults, wrongMarks } from './lib/visit/pass.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const ref = { name: 'A', url: 'https://www.a.test/', studied: '2026-12-23',
  study: 'a.md' };
const study = ({ body = '', look = 'Sheets: desktop 147 of 147, phone 9 of'
  + ' 9.', link = 'https://a.test/x', points = 21 } = {}) =>
  [`# A\n\n- Link: ${link}`,
    ...Array.from({ length: points }, (_, i) => `## ${i + 1}. P\n\nSeen.`),
    body, `## Second look\n\n${look}\n`].join('\n\n');

test('5aj: every mark on file stands on a finished study', () => {
  const bar = JSON.parse(fs.readFileSync(
    path.join(root, 'org/sector-bar.json'), 'utf8'));
  assert.deepEqual(wrongMarks(bar, root), []);
});

test('a finished study has no fault', () => {
  assert.deepEqual(faults(ref, study()), []);
});

test('each open phrase is found, also across a line break', () => {
  for (const body of ['The logo was not tried.', 'Size not\nmeasured.',
    'The sound could not be judged.', '| Arrow | red | not seen | x |',
    'The tablet (stills only).', 'Moving tablet: only two stills.',
    'What the tones are is not verified.']) {
    assert.equal(faults(ref, study({ body })).length, 1, body);
  }
});

test('a plain finding is not taken for an open point', () => {
  const body = 'No fog seen. The sound cannot be stopped on the phone.';
  assert.deepEqual(faults(ref, study({ body })), []);
});

test('sheets made and sheets opened are the same number', () => {
  const look = 'Sheets: desktop 57 of 127, phone 9 of 9.';
  assert.match(faults(ref, study({ look }))[0], /57 of 127/);
  assert.match(faults(ref, study({ look: 'All read.' }))[0], /no sheet/);
});

test('a site known from desktop films only passes on its film count', () => {
  const look = 'films: 172 of 172 sheets, desktop films only; no phone\n'
    + 'film exists.';
  assert.deepEqual(faults(ref, study({ look })), []);
  assert.match(faults(ref, study({ look: 'films: 172 of 172 sheets.' }))[0],
    /no sheet/);
  assert.match(faults(ref, study({ look: 'Desktop films only; no phone film'
    + ' exists.' }))[0], /no sheet/);
  assert.match(faults(ref, study({ look: look.replace('172', '90') }))[0],
    /90 of 172/);
});

test('a count of something else is not a sheet count', () => {
  const look = 'Sheets: desktop 60 of 60, phone 16 of 16.\n\n| 9 | errands'
    + ' stand at 0 of 3 |';
  assert.deepEqual(faults(ref, study({ look })), []);
});

test('another address, a missing point and a missing look are found', () => {
  const other = study({ link: 'https://b.test/' });
  assert.match(faults(ref, other)[0], /a\.test/);
  assert.match(faults(ref, study({ points: 20 }))[0], /point 21/);
  assert.match(faults(ref, study().split('## Second')[0])[0], /Second look/);
});

const stands = (text) => study({ body: `## Where this stands\n\n${text}` });

test('5aj: what "Where this stands" lists as open is refused', () => {
  for (const text of ['- Still open (visit): inner pages and keys.',
    'Open for the second look: phone sheets.',
    '- Open: every point about motion.', 'Open, from\nthe lead: one errand.',
    'Counted. Open (tools/site-study-pass.mjs): frame rate.',
    'Desktop 9 of 9. Still unseen: Careers, Press.',
    '- Still to film: hovers and keys.', '- Owed to a visit: the tablet.',
    '- Not yet second-looked: nothing was checked.',
    'Not ready for the lead.',
    'Most sheets of this site are still to be opened.']) {
    const why = faults(ref, stands(text));
    assert.equal(why.length, 1, text);
    assert.match(why[0], /^still open: /);
  }
});

test('each open item of the list is named', () => {
  const text = '- Open: the menu.\n- Sheets: 3.\n- Still open: the keys.';
  assert.equal(faults(ref, stands(text)).length, 2);
});

test('"Unseen: ..., because ..." is a closed statement', () => {
  for (const text of ['Unseen: careers, because the site refuses visitors.',
    'Unseen:\n\n- Checkout, because nothing is bought.\n- The sound: no'
    + ' listener.',
    'Nothing else is open.\n\n`studied` stays null.',
    'Nothing is open beyond the "Unseen" line above. Not marked studied.',
    'Open: nothing. Not marked; the lead does that.',
    'Ready for the lead. Not yet marked studied. Next step: none.']) {
    assert.deepEqual(faults(ref, stands(text)), [], text);
  }
});

test('a section that only lists what a visit owes is refused', () => {
  for (const head of ['Still to be seen on a visit', 'Still owed to a visit',
    'Only a visit can answer', 'Open points', 'Still open']) {
    const body = `## ${head}\n\nThe tablet; keys.`;
    const why = faults(ref, study({ body }));
    assert.equal(why.length, 1, head);
    assert.match(why[0], /tablet; keys/);
    for (const closed of ['Nothing.', 'Unseen: keys, because none.']) {
      const done = study({ body: `## ${head}\n\n${closed}` });
      assert.deepEqual(faults(ref, done), [], `${head}: ${closed}`);
    }
  }
});

test('the same words outside such a section are a plain finding', () => {
  const body = 'The menu stays open: it has no close button. Open: daily.';
  assert.deepEqual(faults(ref, study({ body })), []);
});

test('a mark needs its study on file', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'study-pass-'));
  const bar = (r) => ({ sectors: [{ references: [r] }] });
  assert.equal(wrongMarks(bar({ ...ref, studied: null }), dir).length, 0);
  assert.match(wrongMarks(bar(ref), dir)[0].why[0], /not on file/);
  const { study: _, ...bare } = ref;
  assert.match(wrongMarks(bar(bare), dir)[0].why[0], /"study" path/);
  fs.writeFileSync(path.join(dir, 'a.md'), study());
  assert.deepEqual(wrongMarks(bar(ref), dir), []);
});

test('5ao: the site the owner dropped stays off his list of 53', () => {
  const file = new URL('../org/sector-bar.json', import.meta.url);
  const refs = JSON.parse(fs.readFileSync(file, 'utf8')).sectors
    .flatMap((s) => s.references.map((r) => r.name));
  assert.equal(refs.length, 53);
  assert.ok(!refs.some((n) => /into the storm/i.test(n)));
});
