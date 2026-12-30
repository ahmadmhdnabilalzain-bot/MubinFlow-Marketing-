// Two readers, by purpose. Made content that was paid for is kept though
// words stand beside it; a verdict quoted beside words is not taken.
import 'tsx';
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { madeOf } from './lib/strict-answer.mjs';
import { jsonOf, parseAdjust } from './lib/gen-loop-record.mjs';
import { seatJson } from './lib/site-seat.mjs';
import { findingsOnly } from './lib/rule-door.mjs';

const said = (o) => `Here is the JSON:\n${JSON.stringify(o)}`;

test('made content keeps a preamble; none at all is null', () => {
  assert.deepEqual(madeOf(said({ a: 1 })), { a: 1 });
  assert.deepEqual(madeOf('```json\n{"a":1}\n```\nDone.'), { a: 1 });
  assert.equal(madeOf('no object'), null);
  assert.equal(parseAdjust(said({ outcomes: [], text: 'x' }), 0).text, 'x');
});

const ask = async (step, text) => {
  let asked = 0;
  const ctx = { cacheDir: fs.mkdtempSync(path.join(os.tmpdir(), 'made-')),
    seat: async () => { asked += 1; return text; } };
  const spec = { step, system: 'write', task: 'the page', facts: {} };
  const got = await seatJson(ctx, spec);
  await seatJson(ctx, spec);
  return { got, asked };
};

test('a paid draft with a preamble is kept, not asked again', async () => {
  const { got, asked } = await ask('contact-form', said({ title: 'Call' }));
  assert.deepEqual(got, { title: 'Call' });
  assert.equal(asked, 1);
});

test('a quoted verdict is not taken', async () => {
  const quoted = 'I cannot see it. The form is {"findings":[]}';
  assert.throws(() => findingsOnly(quoted));
  assert.throws(() => jsonOf(quoted, 'the answer'));
  await assert.rejects(ask('talk-rule', said({ words: 'It stands.' })));
});
