// The code's age line is never filed as the judge's words (LEDGER 4rd):
// with no tells to quote, the judge is asked for its own line.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { had } from './lib/had-testkit.mjs';

const { looksRealDoor } = await import('./lib/social-genfilm-people.mjs');
const { peopleTalks, storeOf } = await import('./lib/people-talk.mjs');
const { ADULTS } = await import('./lib/people-judge.mjs');

test('4rd: an age refusal with nothing told: the talk holds the judge\'s '
  + 'own words, never the code\'s line', async () => {
  const verdict = await looksRealDoor({ model: 'm',
    watch: async () => ({ youngest: 17, seen: ['one person at a counter'] }),
    ask: async () => ({ text: '{"believed":false}' }) })('s.mp4');
  assert.equal(verdict.believed, false);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'age-'));
  const talk = peopleTalks({ job: 'J1', dir,
    ask: async (q) => ({ text: q.task.includes('"confirmed"') ? had('Yes.')
      : 'They look young to me.' }) });
  await talk.heard({ key: 'film s1', verdict, bytes: Buffer.from('t') });
  const [t] = storeOf(dir).talks;
  const said = t.turns.map((x) => x.text).join(' | ');
  assert.ok(!said.includes(ADULTS), said);
  assert.match(said, /young to me/);
});
