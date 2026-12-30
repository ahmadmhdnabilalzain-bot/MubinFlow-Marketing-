// An order delivered: the asks a silent seat left waiting are ended, their
// rows closed with a reason; every other row and ask stays. A stop at any
// write is finished by the next run.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { ANSWERED_SINCE, DELIVERED_WITHOUT }
  from './lib/ask-over.mjs';
import { askedRowsOver, heldMake } from './lib/social-held.mjs';

const row = (matter) => ({ kind: 'held', order: 'INT-o', matter,
  seat: 'copywriter', why: `${matter} waits`,
  at: '2027-01-01T00:00:00Z' });
const MATTERS = ['answer social-write 1a2b', 'answer social-age 3c4d',
  'paid:5e6f', 'p1/age-9f', 'answer social-look 7a7a'];

function folder() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'over-'));
  fs.writeFileSync(path.join(dir, 'held.json'),
    JSON.stringify(MATTERS.map(row)));
  fs.mkdirSync(path.join(dir, 'answers'));
  const put = (name, matter, silent) => fs.writeFileSync(
    path.join(dir, 'answers', name),
    JSON.stringify({ state: 'held', matter, silent }));
  put('a-1.json', MATTERS[0], true);
  // a seat that failed: held, and not by a silence
  put('b-1.json', MATTERS[1], undefined);
  // answered since, its row never lifted
  fs.writeFileSync(path.join(dir, 'answers', 'c-1.json'), JSON.stringify(
    { state: 'unread', matter: MATTERS[4], got: { is_error: false } }));
  return dir;
}

const read = (dir, f) => JSON.parse(fs.readFileSync(path.join(dir, f),
  'utf8'));

function ended(dir) {
  assert.deepEqual(read(dir, 'held.json').map((r) => r.matter),
    MATTERS.slice(1, 4));
  assert.deepEqual(read(dir, 'closed.json').map((r) => [r.matter, r.why]),
    [[MATTERS[0], DELIVERED_WITHOUT], [MATTERS[4], ANSWERED_SINCE]]);
  assert.equal(read(dir, 'answers/c-1.json').state, 'unread');
  assert.equal(read(dir, 'answers/a-1.json').state, 'closed');
  assert.equal(read(dir, 'answers/b-1.json').state, 'held');
}

test('only the silent ask and its row end, with the reason', () => {
  const dir = folder();
  askedRowsOver(dir);
  askedRowsOver(dir);
  ended(dir);
  askedRowsOver(path.join(dir, 'no-such-job'));
});

test('a stop at any write is finished by the next run', () => {
  const real = { writeFileSync: fs.writeFileSync,
    renameSync: fs.renameSync };
  let cut = true;
  for (let n = 1; cut && n < 30; n += 1) {
    const dir = folder();
    let at = 0;
    for (const [name, call] of Object.entries(real)) {
      fs[name] = (...args) => {
        at += 1;
        if (at >= n) throw new Error('cut');
        return call(...args);
      };
    }
    try { askedRowsOver(dir); } catch { /* the run died */ } finally {
      Object.assign(fs, real);
    }
    cut = at >= n;
    askedRowsOver(dir);
    ended(dir);
  }
  assert.equal(cut, false, 'every write was cut');
});

test('a make stopped by a silence is thrown on, not held', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'over-'));
  fs.writeFileSync(path.join(dir, 'order.json'), '{"jobNumber":"INT-o"}');
  fs.writeFileSync(path.join(dir, 'held.json'),
    JSON.stringify([row(MATTERS[0])]));
  await assert.rejects(heldMake(dir, 'INT-o', async () => {
    throw Object.assign(new Error('waits'), { held: true,
      noAnswer: true });
  }), { noAnswer: true });
});
