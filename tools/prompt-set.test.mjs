// A job's prompts as one set (5bq, 4tz): one write, one reading that sends
// back only the faulty ones, a record each; a refused record is asked for
// again alone; the writer carries its own guides, not the agency's rules.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { estimateSet, writeSet } from './lib/prompt-set.mjs';
import { seatAsk, SYSTEM, writeForMaker } from './lib/prompt-write.mjs';
import { recordFaults } from './lib/prompt-record.mjs';
import { guideLines, isMakerWrite, writerSystem }
  from './lib/maker-write.mjs';
import { gatedCommand, withUsage } from './lib/usage.mjs';

const MAKER = 'google/nano-banana-3';
const JOBS = [{ id: 'sofa', brief: 'An oak sofa by a window.' },
  { id: 'desk', brief: 'A walnut desk in a study.' },
  { id: 'lamp', brief: 'A brass lamp on a shelf.' }];
const BRAND = 'Warm oak, soft daylight, Dubai homes.';
const words = (id) => `${id}: photographed in soft daylight.`;

/** A writer and reader stood in; `bad`: ids whose lines are unusable. */
const model = (seen, { bad = [], faulty = [] } = {}) => async (q) => {
  seen.push(q);
  const out = (o) => ({ text: JSON.stringify(o), costUsd: 0.01,
    callId: `call-${seen.length}` });
  if (q.record) {
    return out({ records: q.record.map((id) => ({ id, followed: [2] })) });
  }
  if (q.review) {
    return out({ faulty: faulty.map((id) => ({ id,
      prompt: `${words(id)} No text.`, why: 'adds no text' })) });
  }
  return out({ prompts: q.set.map((id) => ({ id, prompt: words(id),
    followed: bad.includes(id) ? [999999] : [1] })) });
};

test('one write and one reading make a set, a record each', async () => {
  const seen = [];
  const got = await writeSet({ ask: model(seen, { faulty: ['desk'] }),
    maker: MAKER, jobs: JOBS, brand: BRAND });
  assert.equal(seen.length, 2);
  assert.deepEqual(got.faults, {});
  assert.equal(got.prompts.sofa.prompt, words('sofa'));
  assert.equal(got.prompts.desk.prompt, `${words('desk')} No text.`);
  for (const { prompt, record } of Object.values(got.prompts)) {
    assert.deepEqual(recordFaults(record, prompt, MAKER), []);
    assert.deepEqual(record.followed, [guideLines(MAKER)[0]]);
  }
  assert.ok(seen.every((q) => q.task.includes(BRAND)));
});

test('a refused record is asked for again alone', async () => {
  const seen = [];
  const got = await writeSet({ ask: model(seen, { bad: ['lamp'] }),
    maker: MAKER, jobs: JOBS, brand: BRAND });
  assert.equal(seen.length, 3);
  assert.deepEqual(seen[2].record, ['lamp']);
  assert.ok(!seen[2].task.includes(words('sofa')), 'only the refused one');
  assert.equal(got.prompts.lamp.prompt, words('lamp'));
  assert.deepEqual(got.prompts.lamp.record.followed,
    [guideLines(MAKER)[1]]);
});

test('a set over twenty is refused before any call', async () => {
  const many = Array.from({ length: 21 }, (_, i) => ({ id: `p${i}`,
    brief: 'x' }));
  const seen = [];
  await assert.rejects(writeSet({ ask: model(seen), maker: MAKER,
    jobs: many }), /at most 20/);
  assert.equal(seen.length, 0);
});

test('a single prompt with a bad quote is not paid anew', async () => {
  const seen = [];
  const ask = async (q) => {
    seen.push(q);
    const n = `one-${seen.length}`;
    if (q.record) {
      return { callId: n, costUsd: 0,
        text: '{"records":[{"id":"prompt","followed":[1]}]}' };
    }
    return q.review ? { callId: n, costUsd: 0, text: JSON.stringify({
      prompt: q.draft, followed: ['not a guide line at all'] }) }
      : { callId: n, costUsd: 0, text: words('one') };
  };
  const got = await writeForMaker({ ask, maker: MAKER, brief: 'x' });
  assert.equal(got.prompt, words('one'));
  assert.equal(seen.length, 3);
});

test('the writer carries its guides in the cached text, not the task',
  async () => {
    const heard = [];
    const ask = async (q) => {
      heard.push(q);
      return { text: words('a'), costUsd: 0, callId: 'c' };
    };
    await writeForMaker({ ask: (q) => seatAsk(q, ask), maker: MAKER,
      brief: 'An oak sofa.' });
    for (const q of heard) {
      assert.equal(q.system, writerSystem(MAKER));
      assert.equal(q.maker, MAKER);
      assert.ok(!q.task.includes('## Guide '));
    }
    assert.match(writerSystem(MAKER), /People who read as photographed/);
    assert.match(writerSystem(MAKER), /bind every film and picture/);
    assert.ok(writerSystem(MAKER).length < 60000);
  });

const root = () => fs.mkdtempSync(path.join(os.tmpdir(), 'maker-write-'));
const write = { system: writerSystem(MAKER), task: 'Make: a sofa.',
  maker: MAKER };
const paid = (extra, ran) => withUsage({ job: 'INT-maker-write',
  step: 'prompt-set', root: root() }, () => gatedCommand({
  provider: 'anthropic', model: 'claude-opus-5-6', query: write.task,
  estimateUsd: 0.01, ...extra }, async (k) => {
  ran.push(k);
  return { costUsd: 0, text: 'words' };
}));

test('a maker write passes the door with no agency rules on it',
  async () => {
    const ran = [];
    await paid({ makerWrite: write }, ran);
    assert.deepEqual(ran, [{ prefix: '' }]);
  });

test('nothing but the writer\'s own shape gets that path', async () => {
  const ran = [];
  for (const bad of [{ ...write, system: SYSTEM },
    { ...write, maker: 'no/such-maker' },
    { ...write, files: [{ name: 'a.png' }] },
    { ...write, guides: ['skills/x.md'] }]) {
    assert.equal(isMakerWrite(bad), false);
    await assert.rejects(paid({ makerWrite: bad }, ran), /maker write/);
  }
  assert.equal(ran.length, 0);
});

test('a set of ten is estimated under 0.30 dollars a prompt', () => {
  const ten = Array.from({ length: 10 }, (_, i) => ({ id: `p${i}`,
    brief: JOBS[0].brief }));
  for (const alias of ['opus', 'sonnet']) {
    const usd = estimateSet(alias, MAKER, ten, BRAND);
    assert.ok(usd > 0 && usd / 10 < 0.3, `${alias} ${usd}`);
  }
});
