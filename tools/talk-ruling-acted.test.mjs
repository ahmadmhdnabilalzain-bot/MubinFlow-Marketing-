// A ruling is never marked acted on without a trace of what happened, and
// a ruling against a composed step stops it, run after run.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { had, ruled } from './lib/had-testkit.mjs';
import { composedTalk, reviewTalk } from './lib/picture-talk.mjs';
import { settle, talkProblems } from './lib/talks.mjs';

const spec = (over = {}) => ({ id: 'k1', channel: 'x',
  opener: 'creative-director', answerer: 'copywriter', about: 'the words',
  answer: 'v1', read: async () => ({ settled: false, words: 'Still not.' }),
  again: async () => 'v2', rule: async () => ruled('Cut it.', false),
  have: async () => had('I have it.'), ...over });
const events = (t) => t.turns.filter((x) => x.kind === 'event')
  .map((x) => x.text);

test('a ruling that stops the work files that it did', async () => {
  const talks = [];
  await settle(talks, spec({ act: null }));
  assert.ok(talks[0].acted);
  assert.match(events(talks[0]).at(-1), /not taken on as it is/);
});

test('a maker that returns nothing has not acted: the work holds',
  async () => {
    const talks = [];
    await settle(talks, spec({ act: async () => undefined }));
    assert.equal(talks[0].acted, undefined);
    assert.equal(talkProblems(talks).length, 1);
    await settle(talks, spec({ act: async () => 'Cut.' }));
    assert.ok(talks[0].acted);
    assert.deepEqual(talkProblems(talks), []);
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
