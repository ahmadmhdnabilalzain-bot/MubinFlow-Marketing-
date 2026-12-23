// A generated film that stops after its shots were made takes them up
// again: the voice and the shots already paid for are not bought twice.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { makeGenFilm } from './lib/social-genfilm.mjs';
import { paidOnce, REUSES } from './lib/social-genfilm-paid.mjs';
import { fakePorts, SPOKEN } from './lib/genfilm-fakes.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'gfp-'));
const paid = (log) => log.map((l) => l.name)
  .filter((n) => ['speech', 'shot', 'dubRelip'].includes(n));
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

test('an answer that never passes is not kept for ever', async () => {
  const dir = tmp();
  let calls = 0;
  const d = paidOnce({ shot: async () => ({ bytes: Buffer.from('m'),
    costUsd: (calls += 1) }) }, dir);
  for (let i = 0; i <= REUSES + 1; i++) await d.shot({ shot: 's1' });
  assert.equal(calls, 2);
  fs.rmSync(dir, { recursive: true });
});
