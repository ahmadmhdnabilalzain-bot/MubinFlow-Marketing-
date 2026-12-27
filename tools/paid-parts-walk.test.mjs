// The film's piece row, answered goOn: each part it frees is bought
// exactly once more and no part is left with neither a row nor a buy,
// however the run dies, and with two runs at once. The real caller, the
// real parts door and the real paid door.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const RUN = new URL('./lib/paid-parts-walk-run.mjs', import.meta.url)
  .pathname;
const AT_ONCE = Math.max(2, Math.floor(os.availableParallelism() / 2));

const run = (mode, root, at = 0, env = {}) => new Promise((done, fail) => {
  const p = spawn(process.execPath, ['--import', 'tsx', RUN, mode, root,
    String(at)], { env: { ...process.env, ...env },
    stdio: ['ignore', 'pipe', 'pipe'] });
  let out = '';
  p.stdout.on('data', (d) => (out += d));
  p.stderr.on('data', (d) => (out += d));
  p.on('error', fail);
  p.on('close', (_code, signal) => {
    const line = out.split('\n').find((l) => l.startsWith('@@'));
    if (signal === 'SIGKILL') return done({ killed: true });
    if (!line) return fail(new Error(out.slice(-2000)));
    done(JSON.parse(line.slice(2)));
  });
});

async function seeded() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'parts-walk-'));
  await run('seed', root);
  return root;
}
const sent = (root) => {
  const all = fs.readFileSync(path.join(root, 'sends.log'), 'utf8')
    .split('\n').filter(Boolean);
  return Object.fromEntries(['A', 'B', 'C'].map((p) =>
    [p, all.filter((x) => x === p).length]));
};
const files = (dir) => fs.readdirSync(dir, { recursive: true,
  withFileTypes: true }).filter((e) => e.isFile())
  .map((e) => path.join(e.parentPath, e.name));
/** The parts a person can still answer a row for. */
const rowed = (root) => files(path.join(root, 'work'))
  .filter((f) => /(held|order)\.json$/.test(f))
  .flatMap((f) => {
    const x = JSON.parse(fs.readFileSync(f, 'utf8'));
    return Array.isArray(x) ? x : x.approvals ?? [];
  }).filter((r) => r.kind === 'held')
  .map((r) => r.matter.replace('paid:walk-', ''));

/** What is wrong once the runs are over, or ''. A lost or refused part
 * is bought once more (twice in all), or still has its row; the part
 * that was made is never bought again. */
function fault(root, where) {
  const n = sent(root);
  const left = rowed(root);
  const bad = [];
  if (n.C !== 1) bad.push(`C bought ${n.C} times`);
  for (const p of ['A', 'B']) {
    if (n[p] > 2) bad.push(`${p} bought ${n[p]} times`);
    if (n[p] < 2 && !left.includes(p)) bad.push(`${p}: no buy, no row`);
  }
  return bad.length ? `${where}: ${bad.join('; ')}` : '';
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

test('the seed leaves a lost part, a refused one and a made one',
  async () => {
    const root = await seeded();
    assert.deepEqual(sent(root), { A: 1, B: 1, C: 1 });
    assert.deepEqual(rowed(root).sort(), ['A', 'B']);
  });

test('a kill at every write of the free and the make, then restarts',
  async () => {
    const root = await seeded();
    const clean = await run('walk', root);
    assert.equal(fault(root, 'clean'), '');
    assert.deepEqual(sent(root), { A: 2, B: 2, C: 1 });
    assert.ok(clean.writes > 10, `${clean.writes} writes`);
    const bad = (await each(clean.writes, async (at) => {
      const r = await seeded();
      const died = await run('walk', r, at);
      if (!died.killed) return `${at}: not killed`;
      await run('walk', r);
      await run('walk', r);
      return fault(r, at);
    })).filter(Boolean);
    assert.deepEqual(bad, [], `${clean.writes} writes`);
  });

test('two runs at once buy each freed part once more', async () => {
  const bad = (await each(12, async (i) => {
    const root = await seeded();
    const env = { PAUSE: '40' };
    await Promise.all([run('walk', root, 0, env), run('walk', root, 0, env)]);
    await run('walk', root);
    return fault(root, i);
  })).filter(Boolean);
  assert.deepEqual(bad, []);
});
