// The opener's "no" on a mend (mendTalk) is its own words with every
// finding in it: code hands the findings over as facts and writes none.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mendTalk, upSeats } from './lib/talk-seats.mjs';

const FOUND = ['The logo is cut off', 'Arabic runs the wrong way'];
const OWN = '1. The logo still loses its edge.\n'
  + '2. The Arabic still reads backwards.';

function world(noes) {
  const asked = [];
  const up = upSeats(async (who, task) => {
    asked.push({ who, task });
    if (task.includes('Your check of the work')) return noes.shift();
    if (task.includes('"settled"')) {
      return JSON.stringify({ settled: true, words: 'Both are mended.' });
    }
    return 'I mended both.';
  });
  let looks = 0;
  const talks = [];
  const run = () => mendTalk(talks, { id: 'J1/x', channel: 'app-look',
    opener: 'creative-director', answerer: 'web-developer', up,
    points: FOUND, look: async () => (looks++ ? [] : FOUND),
    remake: async () => ({}) });
  return { run, asked, talks };
}
const said = (w) => w.talks[0].turns.map((t) => t.text);

test('the findings are handed to the opener, who says the no', async () => {
  const w = world([OWN]);
  await w.run();
  const ask = w.asked.find((a) => a.task.includes('Your check of the work'));
  assert.equal(ask.who, 'creative-director');
  for (const f of FOUND) assert.ok(ask.task.includes(f), f);
  assert.ok(said(w).includes(OWN));
  // the findings as found are a fact on the talk, nobody's speech
  const listed = w.talks[0].turns.filter((t) => t.text === FOUND.join('; '));
  assert.deepEqual(listed.map((t) => t.kind), ['event']);
});

test('a no that leaves a finding out is asked once more', async () => {
  const w = world(['1. The logo still loses its edge.', OWN]);
  await w.run();
  assert.ok(said(w).includes(OWN));
});

test('twice short of a finding stops the run, nothing written for it',
  async () => {
    const short = '1. The logo still loses its edge.';
    const w = world([short, short]);
    await assert.rejects(w.run(), /every point/);
    assert.ok(!w.talks[0].turns.some((t) => t.kind === 'again'));
  });
