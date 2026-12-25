// The read-back page's talk (channel read-back): when the signed facts
// change under an open talk, that talk goes on over the new page; it is
// never written over.
import 'tsx';
import assert from 'node:assert/strict';
import test from 'node:test';
import { pageTalk } from './lib/read-back-talk.mjs';

const SEAT = 'quality-reviewer';
const io = (key) => ({ seat: SEAT, system: '', task: `brief ${key}`,
  actions: ['client-message'], faults: () => [], key });
const page = (n) => ({ summary: `page ${n}`, facts: { n } });

test('facts that change under an open talk do not drop it', async () => {
  const state = {};
  let n = 0;
  let lost = true;
  const ask = async ({ seat }) => {
    if (seat === SEAT) return { text: JSON.stringify(page(n += 1)) };
    if (lost) throw new Error('the confirming run failed');
    return { text: '{"settled":true,"words":"It is the signed brief."}' };
  };
  await assert.rejects(pageTalk(io('a'), { ask }, state), /run failed/);
  const [was] = state.talks;
  assert.notEqual(was.state, 'confirmed');
  lost = false;
  const got = await pageTalk(io('b'), { ask }, state);
  assert.equal(got.talks.length, 1);
  assert.equal(got.talks[0].id, was.id);
  assert.equal(got.talks[0].state, 'confirmed');
  assert.equal(got.got.summary, 'page 2');
});
