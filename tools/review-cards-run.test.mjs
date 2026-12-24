// Review of the card path (W-REVIEW cards): the ranking, the held set,
// the live-only rule, the model check and the owner's lift. No paid call.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { shownCards } from './lib/card-preview-command.mjs';
import { servedAs } from './lib/claude-ask.mjs';
import { rankCards } from './lib/concept-select.mjs';
import { MODELS, otherOrder } from './lib/cards-test-kit.mjs';
import { liveOnlyFaults } from './lib/live-only.mjs';
import { liftFor } from './lib/review-lift.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'rev-run-'));

test('a card with no valid score is never kept', async () => {
  const cards = ['a', 'b', 'c'].map((id) => ({ id, idea: id }));
  const s = { reads: 5, hero: 5, whole: 5, differs: 5, builds: 5 };
  for (const scores of [{}, { '[A]': s }, { A: s, B: { reads: 90 } }]) {
    const got = await rankCards(otherOrder(), cards, '', { job: 'INT-t',
      models: MODELS, jobsRoot: tmp(),
      ask: async () => ({ text: JSON.stringify({ scores, pairs: [['A', 'B'],
        ['A', 'C'], ['B', 'C']].map(([a, b]) => ({ a, b,
        same: false })) }) }) });
    assert.equal(got.kept.length, scores.A ? 1 : 0);
  }
});

test('a held record sends no card to be drawn', () => {
  const file = path.join(tmp(), 'cards.json');
  fs.writeFileSync(file, JSON.stringify({ status: 'held', shown: ['a'],
    kept: [{ id: 'a', filled: { id: 'a' } }] }));
  assert.throws(() => shownCards(file), /held/);
});

test('an unrelated "no" does not excuse a later product', () => {
  const suite = { live: ['A'], next: [], coming: [] };
  const faults = (t) => liveOnlyFaults({ id: 'x', t }, suite);
  assert.equal(faults('Never wait: more is coming soon.').length, 1);
  assert.equal(faults('Not one tool but a suite, roadmap shown.').length, 1);
  assert.deepEqual(faults('No roadmap and no coming-soon mark.'), []);
  assert.deepEqual(faults('Shown without any roadmap.'), []);
});

test('an older release of the family is not accepted', () => {
  assert.equal(servedAs('claude-sonnet-5-5', ['claude-sonnet-4-5']),
    undefined);
  assert.equal(servedAs('claude-opus-5', ['claude-opus-4-8']), undefined);
  assert.equal(servedAs('claude-haiku-5-5', ['claude-haiku-4-5-20251001']),
    undefined);
  assert.equal(servedAs('claude-sonnet-5', ['claude-sonnet-5-6']),
    'claude-sonnet-5-6');
});

test('a lift with an unreadable loop record stays held', () => {
  const root = tmp();
  fs.writeFileSync(path.join(root, 'LEDGER.md'),
    '- **4zz** lift. Owner: "review it once".\n');
  fs.writeFileSync(path.join(root, 'doc-cd-sign-off.loop.json'), '{trunc');
  const cfg = { reviewHold: { lifts: [{ lifted_by: 'owner', date: 'd',
    words: 'review it once', ledger: '4zz', order: 'o', artifact: 'doc',
    version: 1, agent: 'cd' }] } };
  const step = { kind: 'sign-off', jobNumber: 'INT-o', artifact: 'doc',
    version: 1, agent: 'cd', runsDir: root };
  assert.equal(liftFor(cfg, step, root), null);
});
