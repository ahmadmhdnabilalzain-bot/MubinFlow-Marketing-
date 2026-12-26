// "No run holds it" is told by the lease, never by time alone: a long
// honest step is not disturbed, a killed process holds nothing.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { mock, test } from 'node:test';
import './lib/ts-load.mjs';
import { openRows } from './lib/held-rows.mjs';
import { sweepHeld } from './lib/held-sweep.mjs';
import { leased } from './lib/talk-lease.mjs';
import { releaseRow } from './lib/talk-release.mjs';
import { settle, talksAt } from './lib/talks.mjs';

const START = Date.parse('2026-12-01T08:00Z');
const home = () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lease-'));
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, JSON.stringify({ jobNumber: 'J1' }));
  return { dir, file, talks: path.join(dir, 'talks', 'x.json') };
};
const spec = (more) => ({ id: 'chat-reply:m1@1', channel: 'chat-reply',
  opener: 'web-developer', answerer: 'graphic-designer',
  about: 'Which screen?', material: async () => 'The work.', ...more });

test('a step of 40 minutes is not disturbed; once over it is', async () => {
  mock.timers.enable({ apis: ['Date'], now: START });
  const h = home();
  const kept = talksAt(h.talks);
  let during;
  await settle(kept.talks, spec({ save: kept.save,
    read: async () => {
      mock.timers.setTime(START + 40 * 60_000);
      sweepHeld(h.file, 'J1');
      during = openRows(h.file, 'J1');
      throw new Error('stop here');
    }, again: async () => 'For phones.' })).catch(() => {});
  // asserted here: a throw inside the talk's own call is swallowed
  assert.deepEqual(during, []);
  assert.equal(leased('chat-reply:m1@1'), false);
  mock.timers.setTime(START + 60 * 60_000);
  sweepHeld(h.file, 'J1');
  sweepHeld(h.file, 'J1');
  const rows = openRows(h.file, 'J1');
  assert.deepEqual(rows.map((r) => [r.talk, r.clock]),
    [['chat-reply:m1@1', true]]);
  await releaseRow(h.file, 'J1', { matter: rows[0].matter, words: '',
    by: 'clock', clock: true });
  assert.equal(openRows(h.file, 'J1').length, 1, 'kept until it closes');
  mock.timers.reset();
});

test('a live run in one order keeps no other order\'s talk', async () => {
  mock.timers.enable({ apis: ['Date'], now: START });
  const busy = home();
  const dead = home();
  fs.mkdirSync(path.dirname(dead.talks), { recursive: true });
  fs.writeFileSync(dead.talks, JSON.stringify([{ id: 'chat-reply:m1@1',
    asker: 'web-developer', to: 'graphic-designer', state: 'open',
    turns: [{ by: 'web-developer', kind: 'ask', text: 'Which screen?',
      at: new Date(START).toISOString() }] }]));
  const kept = talksAt(busy.talks);
  const during = {};
  await settle(kept.talks, spec({ save: kept.save,
    read: async () => {
      mock.timers.setTime(START + 40 * 60_000);
      sweepHeld(busy.file, 'J1');
      sweepHeld(dead.file, 'J1');
      during.busy = openRows(busy.file, 'J1').length;
      during.dead = openRows(dead.file, 'J1').length;
      throw new Error('stop here');
    }, again: async () => 'For phones.' })).catch(() => {});
  assert.deepEqual(during, { busy: 0, dead: 1 });
  mock.timers.reset();
});

test('a lease of a process killed -9 holds nothing', async () => {
  const lib = new URL('lib/talk-lease.mjs', import.meta.url).href;
  const child = spawn(process.execPath, ['--input-type=module', '-e',
    `const { leaseTalk } = await import(${JSON.stringify(lib)});
    leaseTalk('k:1'); console.log('held'); setInterval(() => {}, 1000);`]);
  await new Promise((ready) => child.stdout.once('data', ready));
  assert.equal(leased('k:1'), true);
  const gone = new Promise((done) => child.once('exit', done));
  child.kill('SIGKILL');
  await gone;
  assert.equal(leased('k:1'), false);
});
