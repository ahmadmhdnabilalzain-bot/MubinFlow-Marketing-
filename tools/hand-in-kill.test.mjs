// A run that dies at any write, for the two kinds that wait on a hand-in:
// the same command run again ends where an unbroken run ends. The talk is
// acted once the new piece is handed in, and no row is left.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { had, ruled } from './lib/had-testkit.mjs';
import { mediaTalk } from './lib/media-talk.mjs';
import { pairTalk } from './lib/pair-talk.mjs';

const WRITES = ['writeFileSync', 'renameSync', 'appendFileSync'];
const real = Object.fromEntries(WRITES.map((k) => [k, fs[k]]));
/** `left` writes succeed; after them the process is dead to the disk. */
const life = { left: Infinity, done: 0 };
for (const k of WRITES) {
  fs[k] = (...a) => {
    if (life.left <= 0) throw new Error('killed');
    life.left -= 1;
    life.done += 1;
    return real[k](...a);
  };
}

const say = async (_who, c) => {
  if (c.task.startsWith('The manager ruled')) {
    return '{"takes":true,"words":"I will."}';
  }
  if (c.task.startsWith('Rule on')) {
    return ruled('Move the named thing.', false);
  }
  return c.task.includes('"settled"')
    ? '{"settled":true,"words":"Right."}' : had('I have it');
};
const json = (f, none) => (fs.existsSync(f)
  ? JSON.parse(fs.readFileSync(f, 'utf8')) : none);
const png = (words) => Buffer.concat([Buffer.from(words),
  Buffer.from('49454e44ae426082', 'hex')]);

const judge = (at, v) => pairTalk(at, v, { maker: 'logo-designer', say,
  pictures: [{ name: 'a.png', bytes: new Uint8Array([1]) }],
  job: 'INT-logo-beat' });
const round = (n, more) => ({ template: 't', round: n, rival: { slug: 'r' },
  outcome: 'lose', reasons: { verdict: ['weak type'] }, version: 'v1',
  ...more });

/** A beat: `lost(n)` a losing round, `won` the new piece's. */
const beat = (file, lost, won) => (dir) => {
  const at = path.join(dir, 'v.json');
  const held = path.join(dir, 'jobs', 'INT-logo-beat', 'held.json');
  return { first: (n) => file(at, lost(n)), again: () => file(at, won),
    talk: () => json(at, {}).talks?.[0], rows: () => json(held, []) };
};

function media(dir) {
  const [take, order] = ['a.png', 'order.json'].map((n) => path.join(dir, n));
  real.writeFileSync(take, png('one'));
  real.writeFileSync(order, '{"jobNumber":"J1"}');
  const a = { out: path.join(dir, 'r.md'), job: 'J1', step: 's', order,
    role: 'creative-director', maker: 'film-editor', media: [take],
    piece: 'one' };
  const run = () => mediaTalk({ a, returned: true, say,
    text: 'Judged.\nVerdict: returned' });
  return { first: run, again: () => {
    real.writeFileSync(take, png('two, a new take'));
    return run();
  }, talk: () => json(path.join(dir, 'J1-s.talks.json'), [])[0],
  rows: () => json(order).approvals ?? [] };
}

const KINDS = {
  'media review': media,
  'pair judge': beat(judge, (n) => round(n),
    round(9, { outcome: 'win', version: 'v2' })),
};

/** The whole road with the process dying after `writes` of them: each
 * command that died is run again, as a person or the clock would, once
 * the wait of a call the dead run made is over (6 h at most). */
async function road(t, make, writes) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kill-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  process.env.MF_JOBS_ROOT = path.join(dir, 'jobs');
  const w = make(dir);
  life.left = writes;
  life.done = 0;
  // the command may swallow the death: it died all the same
  const run = async (fn) => {
    try { await fn(); } catch (e) {
      if (life.left > 0) throw e;
    }
    if (life.left > 0) return;
    life.left = Infinity;
    t.mock.timers.tick(360 * 60_000);
    await fn();
  };
  for (let n = 1; n <= 5; n += 1) await run(() => w.first(n));
  await run(w.again);
  await run(w.again);
  life.left = Infinity;
  process.exitCode = 0;
  // the rows of the met ruling; a later "returned" opens its own talk
  const met = w.talk()?.id;
  return { acted: Boolean(w.talk()?.acted),
    rows: w.rows().filter((r) => r.matter === met).length,
    writes: life.done };
}

for (const [name, make] of Object.entries(KINDS)) {
  test(`${name}: a death at any write ends the same`, async (t) => {
    t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
    const whole = await road(t, make, Infinity);
    assert.deepEqual([whole.acted, whole.rows], [true, 0]);
    const bad = [];
    for (let at = 0; at < whole.writes; at += 1) {
      const got = await road(t, make, at).catch((e) => ({ threw: e.message }));
      if (!got.acted || got.rows) bad.push(`${at}: ${JSON.stringify(got)}`);
    }
    assert.deepEqual(bad, [], `${whole.writes} writes`);
  });
}
