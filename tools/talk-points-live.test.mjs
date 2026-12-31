// The points call on the real road: no stand-in seat, the real doors up to
// the model command, which is faked (nothing is paid). Each shape of home a
// road gives its talks must put the call on the true job, step and seat.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { useSpawn } from './lib/claude-spawn.mjs';
import { jobDir } from './lib/job-name.mjs';
import { fakeCommand } from './lib/open-talk-testkit.mjs';
import { pointsFor } from './lib/points-testkit.mjs';
import { atHome, homed } from './lib/talk-home.mjs';
import { filedWhole, POINTS_SEAT } from './lib/talk-points.mjs';
import { LATER, settle } from './lib/talks.mjs';
import { readUsage } from './lib/usage.mjs';

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'points-live-'));
process.env.MF_JOBS_ROOT = root;
process.env.MF_SPEND_ROOT = path.join(root, 'spend');
delete globalThis[POINTS_SEAT];
delete process.env.MF_ORDER_FILE;

const AT = '2026-12-31T00:00:00.000Z';
let n = 0;
/** A website order in its own job folder. */
function order() {
  const job = `INT-walk-${n += 1}`;
  const dir = jobDir(root, job);
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, JSON.stringify({ jobNumber: job, orderId: job,
    services: ['website'], approvals: [] }));
  return { job, dir, file, sides: ['seo-specialist', 'copywriter'] };
}

async function walked(o, road) {
  const seen = [];
  useSpawn(fakeCommand((c) => JSON.stringify({
    points: pointsFor(/decision/.test(c.task) ? 'decision' : 'question') }),
  seen, 'copywriter'));
  try { await road(); } finally { useSpawn(null); }
  assert.ok(seen.length, 'the seat was asked');
  const lines = (readUsage(o.dir) ?? [])
    .filter((l) => l.step === 'talk-points');
  assert.equal(lines.length, seen.length, JSON.stringify(readUsage(o.dir)));
  for (const l of lines) {
    assert.equal(l.job, o.job);
    // the author of the turn, one of the two sides
    assert.ok(o.sides.includes(l.role), l.role);
    assert.equal(l.outcome, 'ok', l.reason);
  }
}

const spec = (id) => ({ id, channel: 'site-return', opener: 'seo-specialist',
  answerer: 'copywriter', about: 'The title is long.',
  answer: 'I shortened it.', read: async () => null, act: async () => LATER,
  again: async () => null });

// the homes the roads give; a road may name no job beside its file
for (const [name, home] of [
  ['rows: the order file', (o) => ({ rows: o.file })],
  ['on: the order held', (o) => ({ on: { jobNumber: o.job,
    approvals: [] } })],
  ['dir: the job folder', (o) => ({ dir: o.dir })],
  ['file: the file it is kept in', (o) => ({ file: o.file })],
]) {
  test(`a turn of a talk homed by ${name} is pointed on its job`,
    async () => {
      const o = order();
      await walked(o, () => settle(atHome([], home(o)), spec('copy:1')));
    });
}

// a contact ruling is written on a copy, on our own work (client "us")
test('a ruling written beside the engine is pointed on its job',
  async () => {
    const o = order();
    const was = homed({ id: 'contact:ask:audit', client: 'us',
      channel: 'contact-check', asker: 'cro-specialist', to: 'seo-specialist',
      question: 'An answer is asked for.', state: 'answered', turns: [] },
    o.file);
    const ruled = { ...was, turns: [{ by: 'seo-specialist',
      kind: 'ruling', text: 'This stays stopped.', at: AT }] };
    await walked(o, () => filedWhole(ruled, was));
  });

// run without tools/tmp.mjs there is no stand-in seat: say so, at once
test('under a test runner the live seat says how to run', async () => {
  const o = order();
  await assert.rejects(settle(atHome([], { dir: o.dir }), spec('copy:1')),
    /run through tools\/tmp\.mjs/);
});
