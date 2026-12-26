// A picture talk's answer is the maker seat's own words; what the code
// did (composed, or another shot) is an event it is told, never speech.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { peopleTalks, storeOf } from './lib/people-talk.mjs';
import { composedTalk, reviewTalk } from './lib/picture-talk.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'maker-words-'));
const answers = (t) => t.turns.filter((x) => x.kind === 'answer')
  .map((x) => x.text);
const yes = JSON.stringify({ settled: true, words: 'I accept it.' });

async function composed(said) {
  const dir = tmp();
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, '{"orderId":"O-1","talks":[]}');
  const made = { role: 'graphic-designer' };
  await reviewTalk({ file, step: 'hero', made },
    { version: 'aaaa', ok: false, points: ['the hands are wrong'] });
  const heard = [];
  const ask = async ({ task }) => {
    heard.push(task);
    return { text: task.startsWith('You asked for') ? yes : said };
  };
  const run = composedTalk({ file, step: 'hero', made, jobNumber: 'INT-w',
    deps: { ask, jobsRoot: dir } });
  const talk = () => JSON.parse(fs.readFileSync(file, 'utf8')).talks[0];
  return { run, heard, talk };
}

test('a composed step is answered by the maker seat', async () => {
  const { run, heard, talk } = await composed('I will leave the hands out.');
  await run;
  assert.deepEqual(answers(talk()), ['I will leave the hands out.']);
  assert.match(heard[0], /Event: the step is composed without the picture/);
});

test('a maker seat that says nothing is refused', async () => {
  const { run, talk } = await composed('');
  await assert.rejects(run, /gave no words/);
  assert.deepEqual(answers(talk()), []);
});

async function replaced(said) {
  const dir = tmp();
  const heard = [];
  const ask = async (c) => {
    heard.push(c.task);
    return { text: c.task.startsWith('The judge refused a take') ? said : yes };
  };
  const t = peopleTalks({ job: 'J-1', dir, ask });
  await t.heard({ key: 'film s1', bytes: Buffer.from('take 1'),
    verdict: { believed: false, change: 'the skin is waxy' } });
  const run = t.replaced({ key: 'film s1', by: 'shot s2' });
  return { run, heard, talk: () => storeOf(dir).talks[0] };
}

test('a replaced take is answered by the maker seat', async () => {
  const { run, heard, talk } = await replaced('Shot two reads as true.');
  await run;
  assert.deepEqual(answers(talk()), ['Shot two reads as true.']);
  assert.ok(heard.some((x) => /Event: .*shot s2 serves in its place/.test(x)));
});

test('a replaced take with no word from the maker is refused', async () => {
  const { run, talk } = await replaced('');
  await assert.rejects(run, /gave no words/);
  assert.deepEqual(answers(talk()), []);
});
