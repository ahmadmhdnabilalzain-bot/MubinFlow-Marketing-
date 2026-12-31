// A question on a ruling acts alike in the tools and in the engine
// (LEDGER 5df): one table of cases, run through both.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as r from '../packages/engine/src/marketing/index.ts';
import { marketingTalkQuestioned }
  from '../packages/engine/src/marketing/talk-question.ts';
import { ASKS, askedBack } from './lib/talk-question.mjs';

const AT = '2026-12-31T09:00:00.000Z';
const Q = 'Which blue?';

/** A ruled talk the maker is to act on, after `rounds` rulings, with
 * `before` on it ahead of the last and `after` behind it. */
function ruled({ rounds = 1, before = [], after = [], raised = [] }) {
  const t = r.marketingTalkForced(r.marketingTalkOpen({ id: 't1',
    client: 'demo', channel: 'consult', opener: 'quality-reviewer',
    to: 'generation-specialist', question: 'The light is cold.' }, AT));
  const turn = (by, kind, text, more = {}) =>
    ({ by, kind, text, at: AT, ...more });
  const rule = turn(t.ruler, 'ruling', 'Make it blue.');
  const said = (x) => turn(t.to, 'event', `${ASKS}${x}`);
  const woken = turn(t.ruler, 'event', 'asked again', { reasked: true });
  return { ...t, state: 'confirmed', stands: false, answer: 'Make it blue.',
    turns: [...t.turns, ...raised.map(said),
      ...Array(Math.max(rounds - 1, before.length)).fill(rule),
      ...before.map(said), rule,
      ...after.map((x) => x === 'woken' ? woken : said(x))] };
}

const questions = (t) => t.turns.filter((x) =>
  x.text === `${ASKS}${Q}`).length;

async function engine(talk, reply) {
  let asked = false;
  const t = await marketingTalkQuestioned(talk, Q, AT, async (shown) => {
    asked = true;
    return { talk: shown, words: reply };
  });
  const last = t.turns.at(-1);
  return { asked, ruled: last.kind === 'ruling', kept: questions(t) > 0,
    rests: last.refusal ? (last.silent ? 'clock' : 'person') : null };
}

async function tools(talk, reply) {
  let asked = false, rests = null, kept = questions(talk) > 0;
  const got = await askedBack({ r, now: talk, at: () => AT, words: Q,
    later: Symbol(), ask: async () => {
      asked = true;
      return reply === null ? null : { words: reply };
    },
    hold: (t, _who, _why, o) => {
      rests = o?.silent ? 'clock' : 'person';
      kept ||= questions(t) > 0;
      return t;
    } });
  const ruledNow = got?.talk?.turns.at(-1).kind === 'ruling'
    || got?.turns?.at(-1).kind === 'ruling' && asked && reply !== null;
  return { asked, ruled: Boolean(ruledNow),
    kept: kept || Boolean(ruledNow), rests };
}

const answered = { asked: true, ruled: true, kept: true, rests: null };
const CASES = [
  ['a new question', {}, 'Navy.', answered],
  ['the same one, already answered', { before: [Q] }, 'Navy.',
    { asked: false, ruled: false, kept: true, rests: 'clock' }],
  ['one the manager never answered', { after: [Q] }, 'Navy.', answered],
  ['a new one past three rulings', { rounds: 3 }, 'Navy.',
    { asked: false, ruled: false, kept: false, rests: 'clock' }],
  ['the same, once the talk came back', { rounds: 3, after: ['woken'] },
    'Navy.', answered],
  ['the same words, said before any ruling', { raised: [Q] }, 'Navy.',
    answered],
  ['a manager that says nothing', {}, null,
    { asked: true, ruled: false, kept: true, rests: 'clock' }],
];

for (const [name, on, reply, want] of CASES) {
  test(`both roads: ${name}`, async () => {
    assert.deepEqual({ engine: await engine(ruled(on), reply),
      tools: await tools(ruled(on), reply) },
    { engine: want, tools: want });
  });
}
