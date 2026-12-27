// Every write of a paid road is a place to die: the cases of one road, for
// the paid-kill-<road> test files (one file a road, so each ends in time).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { PIECE, seed } from './paid-kill-roads.mjs';
import { releasePaid } from './paid-call.mjs';
import { paidDirFor } from './paid-jobs.mjs';
import { submits } from './paid-kill-fal.mjs';

const RUN = new URL('./paid-kill-run.mjs', import.meta.url).pathname;
const AT_ONCE = Math.max(2, Math.floor(os.availableParallelism() / 2));
const LOST = /sent, answer lost/i;
const CLOCK = /first judging is waiting for its clock/;
// past the common clock's first times: 10 minutes, 1, 6 and 12 hours
const LATER = [11, 72, 440, 1170].map((minutes) => minutes * 60_000);

const run = (road, root, at = 0, env = {}) => new Promise((done, fail) => {
  const p = spawn(process.execPath, ['--import', 'tsx', RUN, road, root,
    String(at)], { env: { ...process.env, ...env },
    stdio: ['ignore', 'pipe', 'pipe'] });
  let out = '';
  p.stdout.on('data', (d) => (out += d));
  p.stderr.on('data', (d) => (out += d));
  p.on('error', fail);
  p.on('close', (_code, signal) => {
    const line = out.split('\n').find((l) => l.startsWith('@@'));
    if (signal === 'SIGKILL') return done({ killed: true });
    if (!line) return fail(new Error(`no answer:\n${out.slice(-2000)}`));
    done(JSON.parse(line.slice(2)));
  });
});

/** A clean run, and the host's later ones while a judging waits for its
 * clock: a wait is no stuck point, one that never ends is. */
async function settled(road, root) {
  let out = await run(road, root);
  for (const ahead of LATER) {
    if (out.ok || !CLOCK.test(out.why)) break;
    out = await run(road, root, 0, { CLOCK_AHEAD_MS: String(ahead) });
  }
  return out;
}

const fresh = () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'paid-kill-'));
  seed(path.join(root, 'work'));
  return root;
};
const files = (dir) => fs.readdirSync(dir, { recursive: true,
  withFileTypes: true }).filter((e) => e.isFile())
  .map((e) => path.join(e.parentPath, e.name));
const log = (root) => path.join(root, 'fal.log');

/** Whether what was bought can still be had without buying: the job's id
 * or the made bytes are saved (a part file not yet renamed saves nothing). */
const known = (root) => files(path.join(root, 'work'))
  .filter((f) => !/\.(part|tmp)$/.test(f)).some((f) => {
  const text = fs.readFileSync(f, 'latin1');
  return /"job":\s*\{/.test(text) || text.includes('made-');
});

const rows = (root) => files(path.join(root, 'work'))
  .filter((f) => /(held|order)\.json$/.test(f))
  .flatMap((f) => {
    const x = JSON.parse(fs.readFileSync(f, 'utf8'));
    return (Array.isArray(x) ? x : x.approvals ?? [])
      .map((r) => ({ ...r, dir: path.dirname(f) }));
  }).filter((r) => r.kind === 'held');

// a release looks where the door filed: the order's folder, else the run's
const release = (root) => rows(root).forEach((r) => releasePaid(r.matter,
  paidDirFor(r.dir, path.join(root, 'work', 'paid-jobs'))));

/** What is wrong after a kill at write `at` and clean reruns, or ''. A send
 * whose id was never saved is held with one row, never sent again by
 * itself; a release buys exactly one more. */
async function fault(road, at, paid) {
  const root = fresh();
  try {
    if (!(await run(road, root, at)).killed) return `${at}: not killed`;
    const had = { sent: submits(log(root)), known: known(root) };
    let last = await settled(road, root);
    const where = () => `${at}: sent ${had.sent} at death, ${
      submits(log(root))} in all`;
    let more = 0;
    if (!last.ok && LOST.test(last.why)) {
      // the mark is the last write before the call: held means it left
      if (had.sent === 0) return `${where()}; held, and nothing was sent`;
      if (had.known && paid === 1) return `${where()}; held though known`;
      const sent = submits(log(root));
      await settled(road, root);
      if (submits(log(root)) !== sent) return `${where()}; sent by itself`;
      const held = rows(root);
      if (held.length !== 1) return `${where()}; ${held.length} rows`;
      release(root);
      more = 1;
      last = await settled(road, root);
    }
    if (!last.ok) return `${where()}; stuck: ${last.why}`;
    // a clean run's sends, and one more for a release: no other number
    if (submits(log(root)) !== paid + more) {
      return `${where()}; not ${paid + more} sends`;
    }
    if (rows(root).length) return `${where()}; a row left standing`;
    const piece = fs.readFileSync(path.join(root, 'work', PIECE[road]));
    if (!/made-\d+$/.test(piece.toString('latin1'))) {
      return `${where()}; wrong piece`;
    }
    return '';
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
}

async function each(n, fn) {
  const out = [];
  let next = 0;
  await Promise.all(Array.from({ length: AT_ONCE }, async () => {
    while (next < n) {
      const i = (next += 1);
      out[i - 1] = await fn(i);
    }
  }));
  return out;
}

export function killCases(road) {
  test(`${road}: a kill at every write, then clean reruns`, async () => {
    const root = fresh();
    const clean = await run(road, root);
    assert.equal(clean.ok, true, clean.why);
    const paid = submits(log(root));
    // the 3D model is a picture and then its mesh; the logo road draws
    // two candidates
    assert.equal(paid, ['model3d', 'logo'].includes(road) ? 2 : 1);
    assert.ok(clean.writes > 5);
    fs.rmSync(root, { recursive: true, force: true });
    const bad = (await each(clean.writes, (at) => fault(road, at, paid)))
      .filter(Boolean);
    assert.deepEqual(bad, [], `${clean.writes} writes`);
  });

  test(`${road}: a lost answer is held, one row, until a release`,
    async () => {
      const root = fresh();
      const die = () => run(road, root, 0, { DIE_ON_SUBMIT: '1' });
      const heldAt = async (sends) => {
        for (let i = 0; i < 2; i += 1) {
          const out = await settled(road, root);
          assert.equal(out.ok, false);
          assert.match(out.why, LOST);
        }
        assert.equal(submits(log(root)), sends);
        const held = rows(root);
        assert.equal(held.length, 1, JSON.stringify(held));
        assert.match(held[0].why, LOST);
        assert.equal(held[0].to, 'account-manager');
      };
      assert.ok((await die()).killed);
      await heldAt(1);
      // one release, one more send, and no more if that is lost too
      release(root);
      assert.ok((await die()).killed);
      await heldAt(2);
      fs.rmSync(root, { recursive: true, force: true });
    });
}

export function twoAtOnce() {
  test('film-direct: two runs at once buy once, every time', async () => {
    const pairs = Number(process.env.PAID_PAIRS ?? 6);
    const bad = [];
    for (let i = 0; i < pairs; i += 1) {
      const root = fresh();
      const both = await Promise.all([run('film-direct', root),
        run('film-direct', root)]);
      const sent = submits(log(root));
      if (sent !== 1 || !both.every((x) => x.ok)) {
        const whys = JSON.stringify(both.map((x) => x.why));
        bad.push(`${i}: sent ${sent} ${whys}`);
      }
      fs.rmSync(root, { recursive: true, force: true });
    }
    assert.deepEqual(bad, [], `${pairs} pairs`);
  });
}
