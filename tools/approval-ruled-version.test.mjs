// A ruling belongs to the version it was made on (LEDGER 4rd): a new
// version is asked about afresh, with the ruling's words beside it.
import 'tsx';
import test from 'node:test';
import assert from 'node:assert/strict';
import { decided, earlier, ruledOn } from './lib/approval-talks.mjs';
import { ruledAlready } from './lib/approval-same.mjs';
import { ruledOnWork } from './lib/talk-second.mjs';

const want = { seat: 'web-developer', question: 'Is the hero too long?' };
const talk = ruledOnWork({ id: 'approval-consult:website-design:1',
  channel: 'approval-consult', asker: 'creative-director', to: want.seat,
  ruler: 'operations-manager', state: 'confirmed', stands: false,
  acted: 'x', turns: [
    { by: 'creative-director', kind: 'ask', text: want.question, at: 'a' },
    { by: 'operations-manager', kind: 'ruling', text: 'Cut it.', at: 'b' }] },
'mark-v1');
const run = (mark) => ({ talks: [talk], artifact: 'website-design',
  asked: new Set(), work: () => mark });
const SEAT = 'creative-director';

test('on the version ruled on, the same question stops', () => {
  assert.deepEqual(ruledOn(run('mark-v1'), SEAT, want), { stop: true });
  assert.equal(decided(run('mark-v1'), SEAT), 1);
  assert.deepEqual(earlier(run('mark-v1'), SEAT), []);
});

test('a new version is asked about afresh, the ruling beside it', () => {
  assert.equal(ruledOn(run('mark-v2'), SEAT, want), null);
  assert.equal(decided(run('mark-v2'), SEAT), 0);
  const [beside] = earlier(run('mark-v2'), SEAT);
  assert.equal(beside.seat, 'operations-manager');
  assert.deepEqual(beside.reasons, ['Cut it.']);
});

test('where no version is kept the ruling still counts', () => {
  assert.deepEqual(ruledOn(run(null), SEAT, want), { stop: true });
});

test('a ruling on an older version is not offered as the same matter',
  async () => {
    const asked = [];
    const later = { ...run('mark-v2'), ask: async (i) => {
      asked.push(i.kind);
      return { words: 'The same.', same: true, which: 1 };
    } };
    assert.equal(await ruledAlready(later, SEAT, { verdict: 'return',
      reasons: ['The hero is too long.'] }), null);
    assert.deepEqual(asked, []);
  });
