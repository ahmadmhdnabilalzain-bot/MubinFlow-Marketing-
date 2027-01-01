// The owner, 25 December 2026 (5dp): nothing a seat says is cut or asked
// to be short; the manager sees everything; a seat does not refuse a
// ruling, it asks about it and the manager answers.
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { had, ruled, jobTalks } from './lib/had-testkit.mjs';
import { FORM, FULL } from './lib/talk-say.mjs';
import { bossTalk, received } from './lib/talk-seat.mjs';
import { HAVE_ASK, RULE_ASK, settle, talkProblems } from './lib/talks.mjs';

const SHARED = ['talks', 'talk-ruling', 'talk-seat', 'talk-say',
  'talk-seats', 'open-talk', 'read-back-talk'];
const read = (name) => fs.readFileSync(new URL(`./lib/${name}.mjs`,
  import.meta.url), 'utf8');

test('no shared ask wants it short, and no seat\'s words are cut', () => {
  for (const name of SHARED) {
    assert.deepEqual(read(name).match(/one line|a few lines|one short/gi)
      ?? [], [], `${name} asks a seat to be short`);
    assert.doesNotMatch(read(name), /\.slice\(0, (TALK_CHARS|\d{3,})\)/,
      `${name} cuts words`);
  }
  for (const ask of [FORM.confirm, FORM.rule, FORM.have, HAVE_ASK,
    RULE_ASK]) assert.ok(ask.includes(FULL), ask);
});

const run = (over = {}) => {
  const talks = jobTalks();
  const spec = { id: 'x/1', channel: 'direction', opener: 'copywriter',
    answerer: 'creative-director', about: 'Is it usable?', answer: 'Draft.',
    read: async () => ({ settled: false, words: 'The hour is missing.' }),
    again: async () => 'Still no hour.', act: null,
    material: () => 'the draft',
    rule: async () => ruled('Say the hour.'),
    have: async () => had('I have it.'), ...over };
  return { talks, done: () => settle(talks, spec) };
};

test('a long answer is kept whole; over the ceiling is refused aloud',
  async () => {
    const long = `${'word '.repeat(10_000)}END`;
    const w = run({ answer: long });
    assert.ok((await w.done()).turns.some((x) => x.text === long.trim()));
    await assert.rejects(run({ answer: 'x'.repeat(100_001) }).done(),
      /gave 100001 characters, above the 100000 a turn may hold; nothing/);
  });

// the brief and the client's words go on at the model door:
// talk-ruling-case.test.mjs
test('the manager is shown the work and the whole talk', async () => {
  let seen;
  const w = run({ ...bossTalk(async (_who, step, task) => {
    if (step === 'rule') seen = task;
    return step === 'rule' ? ruled('Say the hour.') : had('I have it.');
  }) });
  await w.done();
  for (const part of ['Is it usable?', 'The hour is missing.',
    'Still no hour.']) {
    assert.ok(seen.includes(part), `the manager did not see: ${part}`);
  }
});

const UNCLEAR = '{"confirmed":false,"words":"Which hour: baked or sold?"}';

test('a question about the ruling goes to the manager, who answers in full',
  async () => {
    const shown = [];
    let rules = 0;
    let n = 0;
    const w = run({
      rule: async (t) => {
        rules += 1;
        if (rules === 1) return ruled('Say the hour.');
        assert.ok(t.turns.some((x) => x.text.includes('baked or sold?')));
        return ruled('The hour it left the oven.');
      },
      have: async (_who, t) => {
        shown.push(t.answer);
        n += 1;
        return n === 1 ? UNCLEAR : had('I have it.');
      } });
    const talk = await w.done();
    assert.equal(talk.state, 'confirmed');
    assert.match(shown[1], /baked or sold\?[\s\S]*left the oven/);
  });

const asks = (words) => JSON.stringify({ confirmed: false, words });

test('each new question on a ruling is answered, the second too',
  async () => {
    let rules = 0;
    const said = [asks('Which hour: baked or sold?'),
      asks('Which day is that hour for?')];
    const w = run({ rule: async () => { rules += 1; return ruled('Do it.'); },
      have: async () => said.shift() ?? had('I have it.') });
    const talk = await w.done();
    assert.equal(talk.state, 'confirmed');
    assert.equal(rules, 3);
  });

test('the very same question, already answered, rests on one row',
  async () => {
    let rules = 0;
    const w = run({ rule: async () => { rules += 1; return ruled('Do it.'); },
      have: async () => UNCLEAR });
    await w.done();
    // the ruling, then one answer to each side: a side asking its own
    // answered question again buys no other
    assert.equal(rules, 3);
    assert.match(talkProblems(w.talks)[0], /baked or sold\?/);
  });

test('received says what it wants in full', async () => {
  const asks = [];
  await received([], { prefix: 'direction/y', channel: 'direction',
    maker: 'copywriter', director: 'creative-director', material: () => 'v1',
    redo: async () => {}, say: async (_r, _s, task) => {
      asks.push(task);
      return '{"settled":true,"words":"I work from it."}';
    } });
  assert.ok(asks[0].includes(FULL));
});
