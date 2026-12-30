// The read-back seat is told to keep every name within one page, and a
// planted omission of a coming product is still a fault.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import { summaryProblems, taskOf } from './lib/read-back.mjs';

const facts = { colours: ['10151C'], live: ['MubinFlow - Insurance'],
  coming: ['MubinFlow - Legal', 'MubinFlow - F&B'] };
const page = (extra) => `MubinFlow - Insurance is live. 10151C. ${extra} `
  + 'x'.repeat(60);

test('the prompt asks for compact lines of names that fit the limit', () => {
  // an intake that says no language; one that is gone would be said
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'compact-')),
    'intake.json');
  fs.writeFileSync(file, '{}');
  const { system } = taskOf({ intake: { file } });
  assert.match(system, /one compact line of names only/);
  assert.match(system, /one short sentence/);
});

test('a planted omission of a coming product is a fault', () => {
  const ar = 'ملخص عربي طويل بما يكفي لاجتياز فحص الطول الأدنى للصفحة';
  const ok = summaryProblems({ en: page('Coming soon: MubinFlow - Legal, '
    + 'MubinFlow - F&B.'), ar: `${ar} 10151C` }, facts);
  assert.deepEqual(ok, []);
  const bad = summaryProblems({ en: page('Coming soon: MubinFlow - Legal.'),
    ar: `${ar} 10151C` }, facts);
  assert.deepEqual(bad, ['the en summary does not state "MubinFlow - F&B"']);
});

test('the Arabic page may not name a product in Arabic words (4sv)', () => {
  const en = page('Coming soon: MubinFlow - Legal, MubinFlow - F&B.');
  const ar = 'ملخص عربي طويل بما يكفي لاجتياز فحص الطول 10151C زر ابدأ '
    + 'في التسويق يفتح التواصل';
  const bad = summaryProblems({ en, ar }, facts);
  assert.ok(bad.some((b) => /product name in Arabic/.test(b)), bad.join());
});

test('the summary may not call Marketing next or send Start to Contact', () => {
  const ar = 'ملخص عربي طويل بما يكفي لاجتياز فحص الطول الأدنى 10151C';
  const en = page('Next: MubinFlow - Marketing. Coming soon: MubinFlow - '
    + 'Legal, MubinFlow - F&B.');
  const bad = summaryProblems({ en, ar }, facts);
  assert.ok(bad.some((b) => /marketing-not-live/.test(b)), bad.join());
  const sent = page('MubinFlow - Marketing: Start opens Contact. Coming '
    + 'soon: MubinFlow - Legal, MubinFlow - F&B.');
  const to = summaryProblems({ en: sent, ar }, facts);
  assert.ok(to.some((b) => /marketing-start-contact/.test(b)), to.join());
});
