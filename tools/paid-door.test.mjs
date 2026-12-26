// The paid door: nothing without a piece, never a wait with no end, one
// slot an ask, nothing handed to an ask that differs, and every caller
// named.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import './lib/gate-testkit.mjs';
import { paidCall } from './lib/paid-call.mjs';
import { tryLock } from './lib/file-lock.mjs';
import { atPlace } from './lib/paid-place.mjs';
import { queuedOnce } from './lib/paid-queue-door.mjs';
import { fakeFal } from './lib/paid-kill-fal.mjs';
import { jobDir, withUsage } from './lib/usage.mjs';

const media = await import('../packages/media-gen/src/index.ts');
const JOB = 'INT-door';
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'paid-door-'));

function world() {
  const root = tmp();
  const jobs = path.join(root, 'paid-jobs');
  const log = path.join(root, 'fal.log');
  const http = fakeFal(log);
  const ask = (words, more = {}) => {
    const op = media.planFalOp('nano_banana_3', 'generate',
      { prompt: words }, { check: { notes: [], sections: [] } });
    return withUsage({ job: JOB, step: 'door', root }, () => media.runFalOp(
      { client: 'agency', planId: 'p', key: 'k', http, jobs,
        timeoutMs: 10, filmDelivery: 'inline', sleep: async () => {},
        ceilings: {}, references: [], ...more }, op));
  };
  const sent = () => (fs.existsSync(log)
    ? fs.readFileSync(log, 'utf8').split('\n').filter(Boolean).length : 0);
  const rows = () => {
    const f = path.join(jobDir(root, JOB), 'held.json');
    return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : [];
  };
  return { root, jobs, ask, sent, rows };
}

test('a holder that lives and hangs holds no one for ever: one row, no buy',
  async () => {
    const w = world();
    fs.mkdirSync(w.jobs, { recursive: true });
    const release = tryLock(path.join(w.jobs, 'aa.lock'));
    let sends = 0;
    const got = await withUsage({ job: JOB, root: w.root }, () => atPlace(
      'p', () => paidCall({ jobs: w.jobs, key: 'aa', piece: 'p',
        kind: 'picture', limit: -59_500, look: async () => ({}),
        send: async () => { sends += 1; } })));
    release();
    assert.equal(got.state, 'busy');
    assert.equal(sends, 0);
    assert.equal(w.rows().length, 1);
  });

test('a second ask named by its words alone leaves one row, buys nothing',
  async () => {
    const w = world();
    let go;
    const gate = new Promise((r) => { go = r; });
    let sends = 0;
    const one = () => withUsage({ job: JOB, root: w.root }, () => paidCall({
      jobs: w.jobs, key: 'bb', piece: 'p', kind: 'json',
      look: async () => ({}), send: async () => {
        sends += 1;
        await gate;
        return { done: [Buffer.from('{}')] };
      } }));
    const first = one();
    await new Promise((r) => { setTimeout(r, 50); });
    assert.equal((await one()).state, 'busy');
    assert.equal(w.rows().length, 1);
    go();
    await first;
    assert.equal(sends, 1);
    assert.equal(w.rows().length, 0);
  });

test('a records folder that is a file: nothing bought, one row, no throw',
  async () => {
    const w = world();
    fs.writeFileSync(w.jobs, 'not a folder');
    const got = await w.ask('a loaf', { work: 'piece' });
    assert.equal(got.ok, false);
    assert.match(got.message, /cannot be written/);
    assert.equal(w.sent(), 0);
    assert.equal(w.rows().length, 1);
  });

test('an unreadable record: nothing bought, its one row only', async () => {
  const w = world();
  fs.mkdirSync(w.jobs, { recursive: true });
  fs.writeFileSync(path.join(w.jobs, 'cc.json'), '{"at":');
  fs.mkdirSync(jobDir(w.root, JOB), { recursive: true });
  await assert.rejects(withUsage({ job: JOB, root: w.root }, () => atPlace(
    'p', () => paidCall({ jobs: w.jobs, key: 'cc', piece: 'p', kind: 'json',
      look: async () => ({}), send: async () => ({}) }))));
  assert.equal(w.rows().length, 1);
  assert.doesNotMatch(w.rows()[0].why, /folder for paid records/);
});

test('a holder that died is taken over and its job collected', async () => {
  const w = world();
  fs.mkdirSync(w.jobs, { recursive: true });
  const lock = path.join(w.jobs, 'aa.lock');
  const url = new URL('./lib/file-lock.mjs', import.meta.url).href;
  spawnSync(process.execPath, ['--input-type=module', '-e',
    `import { tryLock } from '${url}'; tryLock('${lock}');`
    + 'process.kill(process.pid, "SIGKILL")']);
  fs.writeFileSync(path.join(w.jobs, 'aa.json'),
    JSON.stringify({ at: Date.now(), job: { id: 'r-1' } }));
  let sends = 0;
  const got = await atPlace('p', () => paidCall({ jobs: w.jobs, key: 'aa',
    piece: 'p', kind: 'json', send: async () => { sends += 1; },
    look: async () => ({ state: 'done', files: [Buffer.from('{}')] }) }));
  assert.equal(got.state, 'done');
  assert.equal(sends, 0);
});

test('two asks in one place have a slot each; a rerun numbers them the '
  + 'same; a new take is its own', async () => {
  const w = world();
  const make = (place) => atPlace(place, async () => [
    await w.ask('a loaf'), await w.ask('a jug')]);
  const first = await make('piece/1');
  assert.ok(first.every((x) => x.ok), first.map((x) => x.message).join());
  assert.equal(w.sent(), 2);
  assert.notDeepEqual(first[0].files[0], first[1].files[0]);
  const again = await make('piece/1');
  assert.equal(w.sent(), 2);
  assert.deepEqual(again.map((x) => x.files[0]),
    first.map((x) => x.files[0]));
  await make('piece/2');
  assert.equal(w.sent(), 4);
});

test('other words under one take are handed nothing: held, one row',
  async () => {
    const w = world();
    assert.ok((await atPlace('piece/1', () => w.ask('a loaf'))).ok);
    for (let i = 0; i < 2; i += 1) {
      const got = await atPlace('piece/1', () => w.ask('a red jug'));
      assert.equal(got.ok, false);
      assert.equal(got.files, undefined);
      assert.match(got.message, /other words/);
    }
    assert.equal(w.sent(), 1);
    assert.equal(w.rows().length, 1);
  });

test('no piece, no money: refused before anything is sent', async () => {
  const w = world();
  const got = await w.ask('a loaf');
  assert.equal(got.ok, false);
  assert.match(got.message, /names its jobs folder and its piece/);
  let sends = 0;
  await assert.rejects(queuedOnce({ jobs: w.jobs, url: 'u', body: 'b',
    send: async () => { sends += 1; }, read: async () => ({}),
    job: () => ({}), wait: async () => ({}) }), /its piece/);
  assert.equal(sends + w.sent(), 0);
});

test('a caller with no folder of its own still has one, and its lock',
  async () => {
    const w = world();
    const was = process.env.MARKETING_PAID_JOBS;
    process.env.MARKETING_PAID_JOBS = path.join(w.root, 'default');
    const got = await w.ask('a loaf', { jobs: undefined, work: 'piece' });
    process.env.MARKETING_PAID_JOBS = was ?? '';
    if (was === undefined) delete process.env.MARKETING_PAID_JOBS;
    assert.ok(got.ok, got.message);
    assert.ok(fs.readdirSync(path.join(w.root, 'default')).length);
  });

test('every start directory finds the same folder for one order', () => {
  const url = new URL('./lib/paid-jobs.mjs', import.meta.url).href;
  const from = (cwd, env) => spawnSync(process.execPath, [
    '--input-type=module', '-e', `import { paidJobsDir } from '${url}';`
    + 'process.stdout.write(paidJobsDir())'], { cwd, encoding: 'utf8',
    env: { PATH: process.env.PATH, HOME: os.homedir(), ...env } }).stdout;
  for (const env of [{ MF_JOBS_ROOT: 'jobs' },
    { MARKETING_PAID_JOBS: 'paid' }, {}]) {
    const one = from(tmp(), env);
    assert.ok(path.isAbsolute(one), one);
    assert.equal(from(tmp(), env), one);
  }
});

/** Every file that reaches a paid door, and how it names folder and piece.
 * A new one fails here until it is listed. */
const CALLERS = {
  'tools/lib/preview-image.mjs': [/jobs: paidJobsDir\(\), piece/],
  'tools/lib/people-render.mjs': [/jobs: paidJobsDir\(\)/, /placeNow\(\)/],
  'tools/lib/logo-symbol-ports.mjs': [/jobs: paidJobsDir\(\)/],
  'tools/lib/social-pictures.mjs': [/jobs: paidJobsDir\(\)/],
  'tools/lib/social-genfilm-ports.mjs': [/jobs: paidJobsDir\(\)/,
    /atPlace\(/],
  'tools/lib/social-genfilm-speech.mjs': [/p\.ctx\(\)/],
  'tools/lib/asset-3d/photo-model.mjs': [/jobs = paidJobsDir\(\)/],
  'tools/lib/fal-scribe.mjs': [/jobs = paidJobsDir\(\)/, /atPlace\(/],
  'packages/media-gen/src/matte-runpod.ts': [/d\.jobs \?\? paidJobsDir\(\)/],
  'packages/media-gen/src/runpod-studio-film.ts':
    [/deps\.jobs \?\? paidJobsDir\(\)/],
};
// loop renders take their place from the loop (gen-loop-make.mjs)
const DOOR = new RegExp('\\b(runFalOp|falCall|scribeRun|postAudio|'
  + 'matteRunpod|runpodFilm)\\(|\\beleven(Voice|Music|Sound)\\b');

test('every caller of a paid door is listed, with its folder and piece',
  () => {
    const found = fs.readdirSync('tools/lib', { recursive: true })
      .map(String).filter((n) => n.endsWith('.mjs')
        && !/(^|\/)paid-|testkit|fakes|gen-loop-scan/.test(n))
      .map((n) => `tools/lib/${n}`)
      .filter((f) => DOOR.test(fs.readFileSync(f, 'utf8')
        .replace(/^\s*(\/\/|\/\*\*|\*).*$/gm, '')
        .replace(/^(import|export)[^;]*;/gm, '')));
    assert.deepEqual(found.filter((f) => !CALLERS[f]
      && !/motion-(voice|model)/.test(f)), []);
    for (const [f, marks] of Object.entries(CALLERS)) {
      const code = fs.readFileSync(f, 'utf8');
      for (const m of marks) assert.match(code, m, f);
    }
    assert.match(fs.readFileSync('tools/lib/gen-loop-make.mjs', 'utf8'),
      /atPlace\(/);
  });
