// The client's factual corrections reach the sheet: the words are kept,
// only fields the sheet already has change, and a reply that changes
// nothing holds the step. A stand-in answers; nothing is paid.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { makers, orderStore } from './lib/logo-run.mjs';

const SHEET = { sector: 'hospitality', phones: ['+971 4 555 0182'],
  tradeName: { en: 'Zaytoon Cafe', ar: 'مقهى زيتون' } };

function store() {
  const st = orderStore(fs.mkdtempSync(path.join(os.tmpdir(), 'fix-')));
  st.put('sheet.json', SHEET);
  return st;
}
const said = ['logo: my phone number is +971 4 555 0199'];

test('a correction changes the named field of the sheet', async () => {
  const st = store();
  const asked = [];
  const r = await makers({ st, ask: async (q) => { asked.push(q);
    return '{"sheet":{"phones":["+971 4 555 0199"]}}'; } })
    .fix('c', 'o', said);
  assert.deepEqual(r, { ok: true });
  assert.match(asked[0], /my phone number is/);
  assert.deepEqual(st.get('sheet.json'),
    { ...SHEET, phones: ['+971 4 555 0199'] });
  assert.match(fs.readFileSync(path.join(st.dir, 'corrections.txt'),
    'utf8'), /555 0199/);
});

test('the same words are put in once, new words again', async () => {
  const st = store();
  let n = 0;
  const m = makers({ st, ask: async () => { n += 1;
    return `{"sheet":{"phones":["+971 4 555 020${n}"]}}`; } });
  for (const x of [said, said, ['phone: another number']]) {
    assert.deepEqual(await m.fix('c', 'o', x), { ok: true });
  }
  assert.equal(n, 2);
  assert.deepEqual(st.get('sheet.json').phones, ['+971 4 555 0202']);
});

test('an unknown field or a changed type holds the step', async () => {
  for (const reply of ['no', '{"sheet":{}}', '{"sheet":{"fax":"1"}}',
    '{"sheet":{"phones":"1"}}', '{"sheet":{"tradeName":{"fr":"x"}}}']) {
    const st = store();
    const r = await makers({ st, ask: async () => reply })
      .fix('c', 'o', said);
    assert.equal(r.ok, false, reply);
    assert.deepEqual(st.get('sheet.json'), SHEET);
  }
});

test('no words and no filed corrections changes nothing', async () => {
  const st = store();
  assert.deepEqual(await makers({ st }).fix('c', 'o', []), { ok: true });
  assert.deepEqual(st.get('sheet.json'), SHEET);
});
