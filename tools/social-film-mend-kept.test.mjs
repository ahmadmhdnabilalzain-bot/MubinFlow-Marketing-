// A script rewritten on a ruling is read, never written again, where
// its director is silent or the run stops (film-seats).
import { jobTalks } from './lib/had-testkit.mjs';
import 'tsx';
import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { settleScript } from './lib/social-film-talk.mjs';

const BRIEF = { business: 'Kestrel Bakery', offer: 'Bread for cafes',
  positioning: { buyer: { say: 'A cafe owner in Sharjah' },
    today: [{ say: 'Bread arrives late' }], cost: [{ say: 'Lost covers' }],
    difference: [{ say: 'Loaves by six' }] },
  facts: { offers: [{ source: 'their site',
    say: 'Loaves are delivered by 6 each morning. Order a tasting box' }] } };
const shot = (more) => ({ seconds: 3, motif: true, still: 's', words: '',
  happens: 'Bread comes out', heard: 'An oven door', text: '', screen: '',
  action: 'bread', hour: '6', place: 'a cafe', sound: 'oven', ...more });
const script = (caption) => ({ caption, motif: 'an empty tray',
  person: { who: 'a cafe owner', sex: 'man', age: 45 },
  shots: [shot(), shot(), shot(), shot(), shot({ motif: false }),
    shot({ motif: false }), shot({ motif: false, seconds: 4,
      text: 'At 6. Kestrel Bakery. Order a tasting' })] });
const reading = (ok) => ({ myBusiness: true, clearInThree: true,
  coverShows: true, offerClear: true, wantsMore: true, stronger: ok,
  memorable: true, drama: false, standIns: [], repeats: [], silly: [],
  offered: 'Bread by six', differs: 'It is on time' });
const RULING = 'Mend it: say the hour in the caption.';

function seats(mode, seen) {
  const door = async (_s, _r, fn) => fn();
  const ask = async ({ task }) => {
    if (task.startsWith('You are the buyer')) {
      return { text: JSON.stringify(reading(task.includes('as ruled'))) };
    }
    if (task.includes('Confirm or not')) {
      if (task.includes('as ruled')) {
        seen.checks += 1;
        if (mode.director) return mode.director(task);
      }
      return { text: '{"settled":true,"words":"I shoot it as written."}' };
    }
    if (task.includes('the manager above both')) {
      return { text: JSON.stringify({ stands: false, words: RULING }) };
    }
    if (task.includes('"confirmed"')) {
      return { text: '{"confirmed":true,"words":"I have it."}' };
    }
    return { text: 'I have it and go on from it.' };
  };
  return { door, ask, write: async (task) => {
    if (task.includes(RULING)) seen.makes += 1;
    return JSON.stringify(script(task.includes(RULING)
      ? `Bread by 6, as ruled, take ${"xab"[seen.makes]}.` : 'Bread by 6.'));
  } };
}

for (const [name, director] of [
  ['silent', async () => ({ text: '' })],
  ['killed', async () => { throw new Error('process killed'); }]]) {
  test(`film: ${name} director after the ruled rewrite`, async (t) => {
    t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
    const seen = { makes: 0, checks: 0 };
    const mode = { director };
    const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'fm-')),
      'script.json');
    let disk = JSON.stringify({ talks: jobTalks(),
      script: script('Bread by 6.'), base: '', reading: reading(false) });
    const run = async () => {
      const got = JSON.parse(disk);
      const save = () => { disk = JSON.stringify(got); };
      await settleScript({ ...seats(mode, seen), brief: BRIEF, got, save,
        file });
      return got;
    };
    await run().catch((e) => e);
    mode.director = null;
    t.mock.timers.tick(60_000);
    await run().catch((e) => e);
    t.mock.timers.tick(7 * 3600_000);
    await run().catch((e) => e);
    t.mock.timers.tick(30 * 3600_000);
    await run().catch((e) => e);
    const end = JSON.parse(disk);
    assert.equal(seen.makes, 1, 'the rewrite is not bought again');
    assert.match(end.script.caption, /as ruled, take a/);
  });
}

test('film: killed after a no', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
  const seen = { makes: 0, checks: 0 };
  const mode = { director: async () => {
    if (seen.checks === 1) {
      return { text: '{"settled":false,"words":"Not yet."}' };
    }
    throw new Error('process killed');
  } };
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'fm-')),
    'script.json');
  let disk = JSON.stringify({ talks: jobTalks(),
    script: script('Bread by 6.'), base: '', reading: reading(false) });
  const run = async () => {
    const got = JSON.parse(disk);
    const save = () => { disk = JSON.stringify(got); };
    await settleScript({ ...seats(mode, seen), brief: BRIEF, got, save,
      file });
  };
  await run().catch((e) => e);
  mode.director = null;
  for (const h of [1, 7, 30]) {
    t.mock.timers.tick(h * 3600_000);
    await run().catch((e) => e);
  }
  const end = JSON.parse(disk);
  assert.equal(seen.makes, 2);
  assert.match(end.script.caption, /take b/);
});
