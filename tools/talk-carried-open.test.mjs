// A held fault is not closed while its talk is unconfirmed, even where the
// ruled remake mended the fault itself.
import 'tsx';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { releaseHeld } from './lib/talk-release.mjs';
import { talksAt } from './lib/talks.mjs';
import { clearCarried } from './lib/app-look/carried.mjs';
import { upSeats } from './lib/talk-seats.mjs';
import { standinSeat } from './lib/talk-standin.mjs';
import { talkProblems } from './lib/talks.mjs';
import { lifting, toTalk } from './lib/had-testkit.mjs';

test('mended faults do not close a talk nobody confirmed', async () => {
  let moved = false;
  const seat = async (agent, task) => {
    if (/"confirmed"/.test(task)) {
      return '{"confirmed":false,"words":"Say it again."}';
    }
    if (/"settled":true\|false/.test(task)) {
      return '{"settled":false,"words":"The ring is still clipped."}';
    }
    return /"stands"/.test(task) ? toTalk(task, 'Understood.')
      : standinSeat('Understood.')(agent, task);
  };
  const talks = [];
  const closed = await clearCarried(['the ring is clipped'], {
    id: 'APP-1/held/x', talks, save: () => {}, up: upSeats(seat),
    remake: async () => {
      moved = true;
      return 'I moved the ring.';
    },
    look: async () => (moved ? [] : ['the ring is clipped']) })
    .then((p) => p, () => null);
  assert.ok(talkProblems(talks).length, 'the talk is unfinished');
  assert.equal(closed, null, `closed anyway: ${JSON.stringify(closed)}`);
});

/** A clipped ring is a fault of the crop; a request is no fault. */
const CLIPPED = { 'the ring is clipped': 'crop', 'The ring is clipped': 'crop',
  'Say it again': 'none' };

test('held with one row; after the late yes a rerun makes nothing',
  async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'carried-'));
    const file = path.join(dir, 'order.json');
    fs.writeFileSync(file, JSON.stringify({ jobNumber: 'APP-1' }));
    const talkFile = path.join(dir, 'docs', 'talks.json');
    let yes = false;
    let makes = 0;
    const seat = async (agent, task) => {
      const lift = lifting(task, CLIPPED);
      if (lift) return lift;
      if (/"confirmed"/.test(task) && !yes) {
        return '{"confirmed":false,"words":"Say it again."}';
      }
      if (/"settled":true\|false/.test(task)) {
        return JSON.stringify({ settled: yes,
          words: yes ? 'My word on it.' : 'The ring is clipped.' });
      }
      return /"stands"|"confirmed"/.test(task) ? toTalk(task, 'Agreed.')
        : standinSeat('Understood.')(agent, task);
    };
    const run = () => {
      const store = talksAt(talkFile);
      return clearCarried(['the ring is clipped'], { id: 'APP-1/held/x',
        talks: store.talks, save: store.save, up: upSeats(seat),
        row: { file, order: 'APP-1' },
        remake: async () => `Moved it, ${makes += 1}.`,
        look: async () => (makes ? [] : ['the ring is clipped']) });
    };
    const rows = () => JSON.parse(fs.readFileSync(file, 'utf8')).approvals
      ?.filter((r) => r.kind === 'held') ?? [];
    await assert.rejects(run(), { name: 'TalkHeld' });
    assert.deepEqual(rows().map((r) => r.matter), ['APP-1/held/x']);
    const made = makes;
    await assert.rejects(run(), { name: 'TalkHeld' });
    assert.equal(makes, made, 'a held rerun makes nothing');
    yes = true;
    assert.deepEqual(releaseHeld(dir, 'Look again.', 'person',
      rows()[0].matter), ['APP-1/held/x']);
    const points = await run();
    assert.equal(points[0].status, 'closed');
    assert.equal(makes, made, 'no new make after the late yes');
    assert.equal(rows().length, 0, 'the row is gone');
  });
