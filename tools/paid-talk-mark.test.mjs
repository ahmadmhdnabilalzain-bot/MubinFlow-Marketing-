// Every question a talk puts to a seat carries the mark the paid door
// reads, so it is never answered from the store: each road is run, and no
// call of a seat's part of a talk is made anywhere else.
import 'tsx';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { inTalk } from './lib/paid-held.mjs';
import { askedTwice } from './lib/talk-seats.mjs';
import { askUntil } from './lib/talk-ask.mjs';
import { settle } from './lib/talks.mjs';
import { judgeSeats } from './lib/talk-shelf.mjs';
import { jobTalks } from './lib/had-testkit.mjs';

const OPENER = 'copywriter';
const ANSWERER = 'web-developer';

test('a talk run to its ruling asks every seat with the mark', async () => {
  const seen = [];
  const say = (name, answer) => (...a) => {
    seen.push([name, inTalk()]);
    return typeof answer === 'function' ? answer(...a) : answer;
  };
  const talks = jobTalks();
  await settle(talks, { id: 'mark/1', channel: 'hand-over',
    material: () => 'The page.',
    opener: OPENER, answerer: ANSWERER, about: 'A doubt.',
    again: say('again', 'An answer.'),
    read: say('read', { settled: false, words: 'Not yet.' }),
    rule: say('rule', '{"stands":false,"words":"Do it."}'),
    have: say('have', '{"confirmed":true,"words":"I will."}'),
    // what the ruled maker then does is work, kept like any other
    act: async () => 'Done as ruled.',
    save: async () => {} });
  for (const name of ['again', 'read', 'rule', 'have']) {
    assert.ok(seen.some(([n]) => n === name), `${name} was never asked`);
  }
  assert.deepEqual(seen.filter(([, marked]) => !marked), []);
});

test('the two askers of a seat\'s words mark their asks', async () => {
  const seen = [];
  const ask = async () => { seen.push(inTalk()); return 'x'; };
  await askedTwice(ask, (r) => r);
  await askUntil({}, OPENER, ask, (r) => r);
  assert.deepEqual(seen, [true, true]);
});

test('no seat\'s part of a talk is called outside an asker of the mark', () => {
  const lib = path.join(import.meta.dirname, 'lib');
  const bare = [];
  for (const name of fs.readdirSync(lib)) {
    if (!name.endsWith('.mjs') || /testkit|\.test\./.test(name)) continue;
    const lines = fs.readFileSync(path.join(lib, name), 'utf8').split('\n');
    lines.forEach((line, i) => {
      if (!/\bspec\.(again|read|rule|have)\(/.test(line)) return;
      // the call, or the line that opens it, names the asker
      const near = lines.slice(Math.max(0, i - 2), i + 1).join(' ');
      if (!/asTalk|askUntil|answered = /.test(near)) {
        bare.push(`${name}:${i + 1}`);
      }
    });
  }
  assert.deepEqual(bare, []);
});

test('the shelf\'s talk seats mark every question; the take is work',
  async () => {
    const seen = [];
    const seats = judgeSeats({ job: 'INT-mark', ask: async (role, task) => {
      seen.push([task.slice(0, 24), inTalk()]);
      return '{"words":"Done.","confirmed":true,"stands":true}';
    } });
    const t = { turns: [{ by: 'x', kind: 'ruling', text: 'Do it.' }],
      ruler: 'managing-director', asker: 'creative-director',
      to: 'web-developer', answer: 'An answer.', channel: 'floor-judge' };
    await seats.rule(t);
    await seats.have('web-developer', t);
    await seats.answer(t, 'a piece');
    await seats.confirm(t);
    assert.deepEqual(seen.filter(([, marked]) => !marked), []);
  });
