// LEDGER 5df: a maker does not turn a ruling down when it is put to it as
// work. Its "no" is a question the manager answers; then it is asked again.
import 'tsx';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  marketingTalkOpen, marketingTalkRule, marketingTalkRuler,
  marketingTalkUp,
} from '../packages/engine/src/marketing/index.ts';
import { pointed } from './lib/points-testkit.mjs';

const AT = '2026-12-06T09:00:00.000Z';
const BOSS = marketingTalkRuler('creative-director', 'graphic-designer');
const NO = { takes: false, words: 'Open which side of the mark?' };
const HAD = async () => pointed('receipt',
  { confirmed: true, words: 'I have it.' });

async function taken(replies) {
  const open = marketingTalkOpen({ id: 'floor:logo',
    client: 'mubinflow-floor', channel: 'floor-judge',
    opener: 'creative-director', to: 'graphic-designer',
    question: 'The mark is crowded.' }, AT);
  const ruled = marketingTalkRule({ ...open, ruler: BOSS }, BOSS,
    'Open it up.', AT, false);
  const asked = { take: 0, rule: 0 };
  const talk = await marketingTalkUp(ruled.talk, { have: HAD,
    take: async () => { asked.take += 1; return replies.shift() ?? NO; },
    rule: async () => {
      asked.rule += 1;
      return pointed('ruling', { stands: false, words: 'The left side.' });
    } }, () => AT, () => {});
  return { talk, asked };
}

test('a maker\'s question over the work is answered, then it is asked again',
  async () => {
    const { talk, asked } = await taken([NO,
      { takes: true, words: 'I open the left side.' }]);
    assert.deepEqual(asked, { take: 2, rule: 1 });
    assert.ok(talk.turns.some((x) => x.text?.startsWith('Takes the ruling:')),
      talk.turns.at(-1).text);
  });

test('the same question again rests on the talk', async () => {
  const { talk, asked } = await taken([NO, NO]);
  assert.deepEqual(asked, { take: 2, rule: 1 });
  assert.match(talk.turns.at(-1).text, /still asks: Open which side/);
});

test('the engine answers a new question once and rests on the same one',
  async () => {
    const open = marketingTalkOpen({ id: 'floor:logo',
      client: 'mubinflow-floor', channel: 'floor-judge',
      opener: 'creative-director', to: 'graphic-designer',
      question: 'The mark is crowded.' }, AT);
    const ruled = marketingTalkRule({ ...open, ruler: BOSS }, BOSS,
      'Open it up.', AT, false);
    let rules = 0;
    await marketingTalkUp(ruled.talk, {
      have: async () => pointed('receipt',
        { confirmed: false, words: 'Which side?' }),
      rule: async () => {
        rules += 1;
        return pointed('ruling', { stands: false, words: 'The left.' });
      } }, () => AT, () => {});
    assert.equal(rules, 1);
  });
