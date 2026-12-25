// Every answer the website form signs is read by a step that works from
// it. A field nobody reads, or that its reader does not receive, fails.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { notesOf } from './lib/make-text.mjs';

/** field -> the step that receives it: `notes` is the store's intake
 * record every agent of the order reads. */
const READERS = Object.fromEntries(['contact', 'site', 'offer', 'action',
  'whyUs', 'buyer', 'today', 'annoys', 'proof', 'notReady', 'feel', 'pages',
  'language', 'testimonials', 'prices', 'domain', 'traffic', 'maintainer',
  'launch', 'enquiryEmail', 'enquiryWhatsapp', 'callPhone', 'publicDetails',
  'licence'].map((f) => [f, notesOf]));

const fields = JSON.parse(fs.readFileSync('org/intake/website.json', 'utf8'))
  .stages.flatMap((s) => s.questions).map((q) => q.field).filter(Boolean);

test('every signed answer of the website form has a reader', () => {
  assert.deepEqual(fields.filter((f) => !READERS[f]), []);
  assert.deepEqual(Object.keys(READERS).filter((f) => !fields.includes(f)),
    []);
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'rd-')),
    'intake.json');
  fs.writeFileSync(file, JSON.stringify({ floor: Object.fromEntries(
    fields.map((f) => [f, { value: `said-${f}` }])) }));
  const order = { intake: { kind: 'chat', file } };
  for (const f of fields) {
    assert.ok(READERS[f](order).includes(`said-${f}`), f);
  }
});
