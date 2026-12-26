// A ruling is never marked acted on without a trace of what happened, and
// a ruling against a composed step stops it, run after run.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { had, ruled, jobTalks } from './lib/had-testkit.mjs';
import { composedTalk, reviewTalk } from './lib/picture-talk.mjs';
import { settle, talkProblems } from './lib/talks.mjs';

const spec = (over = {}) => ({ id: 'k1', channel: 'x',
  opener: 'creative-director', answerer: 'copywriter', about: 'the words',
  answer: 'v1', read: async () => ({ settled: false, words: 'Still not.' }),
  material: () => 'the draft',
  again: async () => 'v2', rule: async () => ruled('Cut it.', false),
  have: async () => had('I have it.'), ...over });
const events = (t) => t.turns.filter((x) => x.kind === 'event')
  .map((x) => x.text);

test('a ruling that stops the work is kept stopped, never acted',
  async () => {
    const talks = jobTalks();
    await settle(talks, spec({ act: null }));
    assert.ok(talks[0].stopped);
    assert.equal(talks[0].acted, undefined);
    assert.match(events(talks[0]).at(-1), /ruling stopped this work/);
  });

test('a maker that returns nothing is asked once more, then it stops',
  async () => {
    const talks = jobTalks();
    let asked = 0;
    const nothing = spec({ act: async () => { asked += 1; } });
    await assert.rejects(settle(talks, nothing), /did not act/);
    assert.equal(asked, 2);
    assert.equal(talks[0].acted, undefined);
    assert.equal(talkProblems(talks).length, 1);
    await settle(talks, spec({ act: async () => 'Cut.' }));
    assert.ok(talks[0].acted);
    assert.deepEqual(talkProblems(talks), []);
  });

test('a ruling with no flag is paid for twice in all, on record',
  async () => {
    const talks = jobTalks();
    let bought = 0;
    let saved;
    const bare = spec({ rule: async () => { bought += 1; return 'Cut.'; },
      save: () => { saved = structuredClone(talks); } });
    await assert.rejects(settle(talks, bare), /no ruling of stands/);
    assert.equal(bought, 2);
    const kept = jobTalks(structuredClone(saved));
    await assert.rejects(settle(kept, bare), /a person/);
    await assert.rejects(settle(kept, bare), /a person/);
    assert.equal(bought, 2, 'a later run buys nothing');
  });

test('a run lost between the two asks has one ask left', async () => {
  const talks = jobTalks();
  let bought = 0;
  const rule = async () => {
    bought += 1;
    if (bought === 2) throw new Error('lost');
    return 'Cut.';
  };
  await assert.rejects(settle(talks, spec({ rule })), /lost/);
  await assert.rejects(settle(talks, spec({ rule })), /no ruling|a person/);
  assert.equal(bought, 3, 'the lost call was not an answer');
  await assert.rejects(settle(talks, spec({ rule })), /a person/);
  assert.equal(bought, 3);
});

test('a composed step ruled not to stand stops, and stops again',
  async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ruled-'));
    const file = path.join(dir, 'order.json');
    fs.writeFileSync(file, '{"orderId":"O-1","talks":[]}');
    const made = { role: 'graphic-designer' };
    await reviewTalk({ file, step: 'hero', made },
      { version: 'aaaa', ok: false, points: ['the hands are wrong'] });
    const open = '{"settled":false,"words":"Still open."}';
    const answer = (q) => {
      if (q.task.startsWith('You asked for')) return open;
      if (/"confirmed"/.test(`${q.system}${q.task}`)) {
        return had('I have it.');
      }
      return /"stands"/.test(`${q.system}${q.task}`)
        ? ruled('No composition.', false) : 'I hold to it.';
    };
    const ask = async (q) => ({ text: answer(q) });
    const run = () => composedTalk({ file, step: 'hero', made,
      jobNumber: 'INT-w', deps: { ask, jobsRoot: dir } });
    await assert.rejects(run(), /ruled against the composition/);
    await assert.rejects(run(), /ruled against the composition/);
  });
