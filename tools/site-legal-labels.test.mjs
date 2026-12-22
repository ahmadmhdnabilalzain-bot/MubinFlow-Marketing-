// The Arabic gate on a legal page's labels: a line dropped, emptied or
// breaking a copy rule is refused and never kept, so the next run asks
// again. The client's own legal text never reaches the gate.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { legalPage } from './lib/site-copy-doc.mjs';

const TEXT = 'THE CLIENT TEXT, never sent to a gate.';
const facts = () => {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'legal-')),
    'privacy.en.txt');
  fs.writeFileSync(file, TEXT);
  return { legal: { privacy: { en: TEXT, file } }, pages: [], live: [],
    notLive: [] };
};

async function run(rewrite) {
  const cacheDir = fs.mkdtempSync(path.join(os.tmpdir(), 'gate-'));
  const sent = [];
  const gate = (change) => ({ cacheDir, pageGate: async (lines) => {
    sent.push(JSON.stringify(lines));
    return { approved: true, lines: change(lines) };
  } });
  const f = facts();
  await assert.rejects(legalPage(gate(rewrite), f, 'Privacy'),
    /rewrite broke the page/);
  assert.deepEqual(fs.readdirSync(cacheDir), []);
  const asked = sent.length; // a broken line is asked once more, alone
  const got = await legalPage(gate((l) => l), f, 'Privacy');
  assert.equal(sent.length, asked + 1);
  assert.ok(sent.every((s) => !s.includes(TEXT)));
  return got;
}

test('a dropped line is not kept, and the gate is asked again', async () => {
  const got = await run((l) => l.filter((x) => x.id !== 'cta'));
  assert.ok(got.lines.find((l) => l.id === 'cta').ar);
});

test('an empty line is not kept', async () => {
  await run((l) => l.map((x) => (x.id === 'notice' ? { ...x, ar: ' ' } : x)));
});

test('a label meets the copy rules and the sizes', async () => {
  await run((l) => l.map((x) => (x.id === 'cta'
    ? { ...x, ar: 'السعر 999 درهم' } : x)));
  await run((l) => l.map((x) => (x.id === 'title'
    ? { ...x, ar: 'ا'.repeat(61) } : x)));
});
