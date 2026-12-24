// No picture without a direction and the standard beside it (LEDGER 5ck):
// each block is planted and must be refused.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { buildRecord, fileRecord, requiredGuides, takeRecord }
  from './lib/prompt-record.mjs';
import { directionFaults, studies } from './lib/picture-direction-check.mjs';
import { directPicture } from './lib/picture-direction.mjs';
import { judgeTakes } from './lib/picture-takes-judge.mjs';
import { writeSet } from './lib/prompt-set.mjs';
import { answerDirector, DIRECTOR_CALLS, directorSays, standDirection,
  standReason }
  from './lib/picture-direction-testkit.mjs';

const NANO = 'google/nano-banana-3';
const WORDS = 'A chair by a window at dawn.';
const followed = fs.readFileSync(requiredGuides(NANO)[0], 'utf8')
  .split('\n').map((l) => l.replace(/^[-*#\s]+/, ''))
  .find((l) => l.length > 40);
const LINES = ['w', 'r', ...DIRECTOR_CALLS].map((callId) => ({ callId,
  outcome: 'ok' }));

/** What the gateway answers for one picture of a record with `direction`. */
function paid(direction, lines = LINES) {
  fileRecord(buildRecord({ prompt: WORDS, model: NANO, writerCallId: 'w',
    reviewCallId: 'r', followed: [followed], direction }));
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'direction-'));
  return takeRecord({ provider: 'fal', method: 'POST', path: `/${NANO}`,
    json: { prompt: WORDS } }, dir, lines);
}

test('a picture on a filed direction is paid for', () => {
  assert.equal(paid(standDirection()).why, undefined);
});

test('planted: no direction is refused', () => {
  assert.match(paid(undefined).why, /no filed direction/);
});

test('planted: a move from a study never opened is refused', () => {
  const d = standDirection();
  const unopened = [...studies().keys()]
    .find((id) => !d.opened.some((o) => o.id === id));
  d.moves.light = { study: unopened, move: 'one low side light on it' };
  assert.match(paid(d).why, /was not opened/);
});

test('planted: an opened study that is not as filed is refused', () => {
  const d = standDirection();
  d.opened[0] = { ...d.opened[0], sha: 'made-up' };
  assert.match(paid(d).why, /not opened as it stands/);
});

test('planted: a direction no call of the job wrote is refused', () => {
  assert.match(paid(standDirection(), LINES.slice(0, 2)).why,
    /not written by answered calls/);
});

test('planted: a leading picture with one idea is refused', () => {
  const d = { ...standDirection(true), takes: [{ idea: 'the one idea of it' },
    { idea: 'The one idea of it.' }] };
  assert.match(directionFaults(d, LINES).join(), /same idea/);
});

const takes = [{ id: 'take-1', idea: 'a shawl left', name: 'a.png',
  bytes: Buffer.from('a') }, { id: 'take-2', idea: 'the joint',
  name: 'b.png', bytes: Buffer.from('b') }];

test('planted: a take judged without its studies is refused', async () => {
  const asked = [];
  const bare = { ...standDirection(true), opened: [] };
  await assert.rejects(judgeTakes({ direction: bare, takes,
    ask: async (q) => asked.push(q) }), /without its studies beside it/);
  await assert.rejects(judgeTakes({ direction: undefined, takes,
    ask: async (q) => asked.push(q) }), /without its studies beside it/);
  assert.equal(asked.length, 0);
});

test('the judge reads takes beside the studies and refuses the ordinary',
  async () => {
    const direction = standDirection(true);
    let sent;
    const got = await judgeTakes({ direction, takes, ask: async (q) => {
      sent = q;
      return { text: JSON.stringify({ differ: true, takes: [
        { id: 'take-1', stands: true, ordinary: '', machine: '', change: '' },
        { id: 'take-2', stands: true, ordinary: 'flat light', machine: '',
          change: 'one low source' }] }) };
    } });
    assert.deepEqual(got.passed, ['take-1']);
    assert.equal(got.refused[0].change, 'one low source');
    for (const o of direction.opened) {
      assert.ok(sent.task.includes(`### Study opened: ${o.id}`));
    }
    assert.deepEqual(sent.files.map((f) => f.name), ['a.png', 'b.png']);
  });

test('a director opens studies by meaning, then files moves', async () => {
  const seen = [];
  const d = await directPicture({ brief: 'a chair', reason: standReason(),
    ask: async (q) => {
    seen.push(q);
    return directorSays(q);
  } });
  assert.equal(seen.length, 2);
  for (const o of d.opened) {
    assert.ok(seen[1].task.includes(`### study:${o.id}`), o.id);
  }
  assert.match(d.ownerFilms, /not studied yet/);
  assert.deepEqual(directionFaults(d, LINES), []);
});

test('a set writes a leading picture twice, on two ideas', async () => {
  let task;
  await writeSet({ maker: NANO, jobs: [{ id: 'chair', brief: 'a chair' }],
    ask: async (q) => {
      if (q.director) {
        return { text: answerDirector(q.task), callId: 'stand-d' };
      }
      if (q.set) task = q.task;
      return { text: '{}', callId: 'w', costUsd: 0 };
    } }).catch(() => {});
  assert.match(task, /\[chair~2\]/);
  assert.match(task, /the joint of the arm/);
  assert.match(task, /### Study opened: /);
});
