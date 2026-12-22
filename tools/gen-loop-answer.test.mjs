// An answer in the wrong shape is asked for again; it does not throw the
// paid work away (22 December).
import test from 'node:test';
import assert from 'node:assert/strict';
import { generate } from './lib/gen-loop.mjs';
import { config, fakeModel, job } from './lib/gen-loop-testkit.mjs';
import { jsonOf } from './lib/gen-loop-record.mjs';

const pool = () => ({ services: ['logo'], segments: [
  { id: 'a', sha: 's', text: 'a rule', files: [] }] });
const run = (over, log = []) => generate(job(), { pool,
  config: config(false), model: fakeModel(over, log) });

test('a review in the wrong shape is asked for again, with why',
  async () => {
    const log = [];
    let n = 0;
    const review = () => (n++ === 0 ? 'Looks good to me.'
      : JSON.stringify({ adjustments: [], checked: [{ segment: 'a',
        reason: 'read' }] }));
    const r = await run({ review }, log);
    assert.equal(r.record.status, 'final');
    const asked = log.filter((c) => c.step === 'review');
    assert.equal(asked.length, 2);
    assert.match(asked[1].task, /the review is not one JSON object/);
    assert.equal(log.filter((c) => c.step === 'draft').length, 1);
  });

test('an adjusted draft that leaves a point open is asked for again',
  async () => {
    let n = 0;
    const adjust = () => JSON.stringify(n++ === 0 ? { text: 'v2' }
      : { outcomes: [{ index: 0, status: 'applied' }], text: 'v3' });
    const r = await run({ adjust });
    assert.equal(r.content, 'v3');
  });

test('after two more tries it is refused as before', async () => {
  const log = [];
  await assert.rejects(run({ review: () => 'no' }, log),
    /not one JSON object/);
  assert.equal(log.filter((c) => c.step === 'review').length, 3);
});

test('a code fence inside a string does not break the reading', () => {
  const said = { text: 'a\n```css\nb{}\n```\n' };
  assert.deepEqual(jsonOf(JSON.stringify(said), 'x'), said);
  assert.deepEqual(jsonOf('```json\n{"a":1}\n```', 'x'), { a: 1 });
});
