// The rule-read talk: each turn is its seat's own call or code's event,
// and a ruling against the draft is acted on by a new draft only.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mendRound } from './lib/rule-reader.mjs';
import { had, ruled, ruleFolder }
  from './lib/had-testkit.mjs';
import { talkProblems } from './lib/talks.mjs';

const BAD = 'marked live';
const SECTIONS = [{ id: 's/rules', sha: 'x', listed: ['a.md'],
  files: [{ path: 'a.md', sha: 'y', lines: 1, text: 'Rule A.' }] }];
const fault = { file: 'a.md', line: 1, words: BAD, why: 'a mark',
  fix: 'drop it' };

/** `seats`: every call a talk seat made, by the start of its task. */
function world(seats) {
  return async (r) => {
    if (r.system.startsWith('Rule read.')) {
      const findings = r.task.split('--- your')[0].includes(BAD)
        ? [fault] : [];
      return { model: 'claude-opus-5-6', text: JSON.stringify({ findings,
        notes: [], setAside: null }) };
    }
    seats.push(`${r.system} ${r.task}`);
    if (r.system.includes('"confirmed"')) return { text: had('I have it.') };
    if (r.system.includes('"stands"')) {
      return { text: ruled('Name the hour.', false) };
    }
    // the reader's yes on ruled work is asked in the task
    if (`${r.system} ${r.task}`.includes('"settled"')) {
      return { text: '{"settled":true,"words":"The mark is gone."}' };
    }
    return { text: '{"words":"I cannot drop it."}' };
  };
}
const run = async (write) => {
  const seats = [];
  const got = await mendRound({ ...ruleFolder(), sections: SECTIONS,
    ask: world(seats),
    write, drafts: [{ id: 'c1', text: `Ours, ${BAD}.`, by: 'copywriter' }] });
  const { talks, status } = got.get('c1').record;
  return { seats, talks, status,
    turns: talks[0].turns.map((t) => [t.kind, t.text]) };
};

test('the new draft is an event; the reader confirms in its own call',
  async () => {
    const r = await run(async (d) => d.replace(BAD, 'ready'));
    assert.deepEqual(r.turns.slice(-2), [
      ['event', 'A corrected draft was filed.'],
      ['confirm', 'The mark is gone.']]);
    assert.equal(r.seats.filter((s) => s.includes('"settled"')).length, 1);
  });

test('a ruling against it reaches the writer with its words', async () => {
  const given = [];
  const r = await run(async (d, found) => {
    given.push(found.map((f) => f.why).join(' '));
    return given.at(-1).includes('Name the hour.') ? 'By 6, ready.' : d;
  });
  assert.match(given.at(-1), /Name the hour\./);
  assert.deepEqual(talkProblems(r.talks), []);
  assert.equal(r.turns.at(-1)[1], 'New work came on the ruling.');
});

test('a writer that changes nothing leaves the talk holding', async () => {
  const r = await run(async (d) => d);
  assert.equal(talkProblems(r.talks).length, 1);
  assert.equal(r.status, 'blocked');
  assert.ok(r.turns.some(([kind, text]) => kind === 'event'
    && text === 'No new draft was filed.'));
  assert.ok(!r.turns.some(([kind]) => kind === 'answer'));
});
