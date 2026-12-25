// A generated film that stops after its shots were made takes them up
// again: the voice and the shots already paid for are not bought twice.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { makeGenFilm } from './lib/social-genfilm.mjs';
import { paidOnce } from './lib/social-genfilm-paid.mjs';
import { fakePorts, SPOKEN } from './lib/genfilm-fakes.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'gfp-'));
const paid = (log) => log.map((l) => l.name)
  .filter((n) => ['speech', 'shot'].includes(n));
const make = (dir, d, film = SPOKEN) => makeGenFilm({ w: { film },
  plate: Buffer.from('plate'), id: 'p2', dir, d });

test('a run that stopped at the join buys no voice or shot again', async () => {
  const dir = tmp();
  const log = [];
  const stopped = await make(dir, fakePorts(log, { fail: 'join' }));
  assert.match(stopped.error, /join failed/);
  assert.deepEqual(paid(log), ['speech', 'shot', 'shot']);
  const again = [];
  const film = await make(dir, fakePorts(again));
  assert.equal(film.error, undefined, film.error);
  assert.deepEqual(paid(again), []);
  // the record still says what the film cost
  assert.ok(film.spendUsd > 0.3);
  fs.rmSync(dir, { recursive: true });
});

test('a changed shot is bought, the unchanged one is not', async () => {
  const dir = tmp();
  await make(dir, fakePorts([], { fail: 'join' }));
  const log = [];
  const film = { ...SPOKEN, shots: [SPOKEN.shots[0],
    { scene: 'Hands dust flour across the marble counter', seconds: 3 }] };
  await make(dir, fakePorts(log), film);
  assert.deepEqual(paid(log), ['shot']);
  fs.rmSync(dir, { recursive: true });
});

test('replaces "bought anew after four takings": the same ask is bought '
  + 'once, however many runs', async () => {
  const dir = tmp();
  let calls = 0;
  const shot = async () => ({ bytes: Buffer.from('m'),
    costUsd: (calls += 1) });
  for (let i = 0; i < 9; i++) await paidOnce({ shot }, dir).shot({
    shot: 's1' });
  assert.equal(calls, 1);
  fs.rmSync(dir, { recursive: true });
});

test('a new purchase needs a changed input and says which', async () => {
  const dir = tmp();
  const shot = async () => ({ bytes: Buffer.from('m'), costUsd: 1 });
  const buy = (args) => paidOnce({ shot }, dir).shot(args);
  const ask = { shot: 's1', prompt: 'a', model: 'happy_wan', seconds: 3 };
  await buy(ask);
  await buy({ ...ask, prompt: 'b', model: 'muse_video_2_0' });
  const calls = JSON.parse(fs.readFileSync(path.join(dir,
    'film-paid-calls.json'), 'utf8'));
  assert.equal(calls[0].changed, undefined);
  assert.deepEqual(calls[1].changed.sort(), ['model', 'prompt']);
  // the kept answer gone is no reason to pay again
  for (const f of fs.readdirSync(path.join(dir, 'paid'))) {
    if (f.endsWith('.bin')) fs.rmSync(path.join(dir, 'paid', f));
  }
  await assert.rejects(buy(ask), /already paid for with these inputs/);
  fs.rmSync(dir, { recursive: true });
});

test('six reruns of a held film buy nothing', async () => {
  const dir = tmp();
  const first = [];
  await make(dir, fakePorts(first, { fail: 'join' }));
  assert.deepEqual(paid(first), ['speech', 'shot', 'shot']);
  for (let i = 0; i < 6; i++) {
    const log = [];
    await make(dir, fakePorts(log, { fail: 'join' }));
    assert.deepEqual(paid(log), [], `rerun ${i + 1}`);
  }
  fs.rmSync(dir, { recursive: true });
});

test('six reruns of a film held for a face buy nothing', async () => {
  const dir = tmp();
  const wrong = (log) => ({ ...fakePorts(log),
    face: async () => ({ verdict: 'fail' }) });
  const first = [];
  const r = await make(dir, wrong(first));
  assert.match(r.error, /second take/);
  assert.equal(paid(first).filter((n) => n === 'shot').length, 2);
  for (let i = 0; i < 6; i++) {
    const log = [];
    assert.match((await make(dir, wrong(log))).error, /second take/);
    assert.deepEqual(paid(log), [], `rerun ${i + 1}`);
  }
  fs.rmSync(dir, { recursive: true });
});
