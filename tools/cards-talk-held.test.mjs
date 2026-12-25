// A ruling on a card's talk settles the ranker's judgement, never what
// code holds: a card nobody scored is not shown, whatever is ruled.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { talkCards } from './lib/cards-talk.mjs';
import { had, ruled } from './lib/had-testkit.mjs';

/** `below`: what the ranker's score says of the card, every round. */
async function talked(below, talks = []) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'held-'));
  const card = { id: 'c1', headline: 'One' };
  const got = { kept: [], below };
  const ask = async ({ task }) => ({ costUsd: 0,
    text: task.includes('"stands"') ? ruled('Show it.')
      : had('I have it.') });
  const out = await talkCards([{ card, total: 10, scores: {} }],
    new Map([['c1', 'the hero is flat']]), { cards: [card], got }, {
      adjust: async (cards) => cards, score: async () => got },
    { job: 'INT-held', jobsRoot: root, ask,
      writerOf: () => ({ role: 'marketing-strategist' }) }, talks);
  fs.rmSync(root, { recursive: true, force: true });
  return { out, talks };
}

test('a ruling lets a card below the mark be shown', async () => {
  const { out, talks } = await talked([{ id: 'c1', said: 'weak',
    faults: ['scored 60 of 100'] }]);
  assert.equal(talks[0].stands, true);
  assert.deepEqual(out.kept.map((x) => x.card.id), ['c1']);
});

test('a ruling of an earlier run shows no card left unscored', async () => {
  const { talks } = await talked([{ id: 'c1', said: 'weak',
    faults: ['scored 60 of 100'] }]);
  const { out } = await talked([], talks);
  assert.deepEqual(out.kept, []);
  assert.deepEqual(out.dropped[0].faults, ['the ranker did not score it']);
});
