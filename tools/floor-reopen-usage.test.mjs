// A floor talk released, or come back to by the clock, from the command
// line: no usage context is set, so the road itself asks the seats on the
// verdict's job and service. Real door, faked model command.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import 'tsx';
import { useSpawn } from './lib/claude-spawn.mjs';
import { reopenFloor } from './lib/floor-hold.mjs';
import { jobDir } from './lib/job-name.mjs';
import { fakeCommand } from './lib/open-talk-testkit.mjs';
import { pointed } from './lib/points-testkit.mjs';
import { talkShelf } from './lib/talk-shelf.mjs';
import { readUsage } from './lib/usage.mjs';

const { marketingTalkOpen, marketingTalkRule, marketingTalkUp } = await import(
  '../packages/engine/src/marketing/index.ts');

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'reopen-usage-'));
process.env.MF_JOBS_ROOT = root;
process.env.MF_SPEND_ROOT = path.join(root, 'spend');
delete process.env.MF_ORDER_FILE;
delete process.env.MF_USAGE_SERVICE;
const AT = '2026-12-01T00:00:00.000Z';
const BOSS = 'managing-director';

/** A verdict with a ruled talk its maker never took, on an order that
 * lists no service: the piece's kind names it. */
async function held(job) {
  const dir = jobDir(root, job);
  fs.mkdirSync(path.join(dir, 'floor'), { recursive: true });
  const order = path.join(dir, 'order.json');
  fs.writeFileSync(order, JSON.stringify({ jobNumber: job, orderId: job,
    approvals: [] }));
  const open = marketingTalkOpen({ id: 'floor:e1',
    client: 'mubinflow-floor', channel: 'floor-judge',
    opener: 'creative-director', to: 'graphic-designer',
    question: 'The mark is crowded.' }, AT);
  const ruled = marketingTalkRule({ ...open, ruler: BOSS }, BOSS,
    'Open it up.', AT, false);
  const out = path.join(dir, 'floor', 'post.verdict.json');
  talkShelf(path.dirname(out)).put(await marketingTalkUp(ruled.talk, {
    take: async () => ({ takes: false, words: '' }),
    have: async () => pointed('receipt',
      { confirmed: true, words: 'I have it.' }) }, () => AT, () => {}));
  fs.writeFileSync(out, JSON.stringify({ jobNumber: job, kind: 'post',
    orderFile: order, talk: { id: 'floor:e1' } }));
  return { dir, out };
}

for (const [name, how] of [['a release', { by: 'account-manager' }],
  ['the clock', { clock: true }]]) {
  test(`${name} from the command line asks on the verdict's job`,
    async () => {
      const job = `INT-reopen-${how.clock ? 2 : 1}`;
      const f = await held(job);
      const seen = [];
      useSpawn(fakeCommand((c) => (/"takes"/.test(c.task)
        ? '{"takes":true,"words":"I open it up."}'
        : '{"confirmed":true,"words":"I have it."}'), seen,
      'graphic-designer'));
      try {
        await reopenFloor(f.out, 'Show it once more.', undefined, how);
      } finally { useSpawn(null); }
      assert.ok(seen.length, 'a seat was asked');
      const lines = readUsage(f.dir) ?? [];
      assert.equal(lines.length, seen.length);
      assert.ok(lines.every((l) => l.job === job && l.outcome === 'ok'),
        JSON.stringify(lines.map((l) => l.reason)));
    });
}
