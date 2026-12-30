// No model process waits for ever. A real command that neither prints nor
// exits, with a child of its own: past the seat's quiet limit both are
// gone and the caller has the silence error. Each road that starts the
// command is run; the scan holds every start to the shared ways.
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { tempDir } from './lib/cards-test-kit.mjs';
import { marketingClaudeSeat }
  from '../packages/arabic-gate/src/seats-live.ts';
import { seatCall }
  from '../packages/worker-service/src/support-draft.ts';
import { runClaude } from './lib/claude-run.mjs';
import { useSpawn } from './lib/claude-spawn.mjs';
import { runSeat } from './lib/door-ab-run.mjs';
import { killDescendants } from './lib/kill-tree.mjs';
import { askSenior } from './lib/second-read.mjs';
import { useQuietLimit } from './lib/seat-silence.mjs';
import { plainAsk } from './social-briefing-ask.mjs';

const MODEL = 'claude-sonnet-5-6';
const silent = (e) => e.noAnswer === true && /no output/.test(e.message);

const alive = (pid) => {
  try { process.kill(pid, 0); } catch { return false; }
  // a killed child that waits to be collected is over
  if (!fs.existsSync('/proc/self/stat')) return true;
  try {
    return !/\) Z /.test(fs.readFileSync(`/proc/${pid}/stat`, 'utf8'));
  } catch { return false; } // collected since the look above
};

async function gone(files) {
  for (const f of files) {
    const pid = Number(fs.readFileSync(f, 'utf8'));
    assert.ok(pid > 1, f);
    for (let i = 0; i < 200 && alive(pid); i += 1) {
      await new Promise((r) => setTimeout(r, 10));
    }
    assert.equal(alive(pid), false, `${path.basename(f)} still runs`);
  }
}

/** The command: it says nothing, starts a child, and waits on it. */
const hung = (dir) => `echo $$ > ${dir}/seat; sleep 60 & `
  + `echo $! > ${dir}/under; wait`;

/** `call` with the Claude command replaced by the hung one. */
async function hungUnder(call) {
  const dir = tempDir('spawn-limit-');
  useSpawn((_c, _args, opts) => spawn('sh', ['-c', hung(dir)], opts));
  useQuietLimit(400);
  try {
    await assert.rejects(call(), silent);
    await gone([`${dir}/seat`, `${dir}/under`]);
  } finally {
    useSpawn(null);
    useQuietLimit();
  }
}

const ROADS = {
  'the shared run': () => runClaude(['-p', '--model', MODEL], 'task'),
  'the door A/B seat': () => runSeat(MODEL, 'system', 'task'),
  'the briefing asks, both tries': () => plainAsk('client', 's', 't'),
};
for (const [name, call] of Object.entries(ROADS)) {
  test(`a hung command on ${name} is killed whole and is silence`,
    { timeout: 20_000 }, () => hungUnder(call));
}

test('output resets the limit: a slow seat that speaks is let finish',
  { timeout: 20_000 }, async () => {
    useSpawn((_c, _args, opts) => spawn('sh', ['-c',
      'for i in 1 2 3 4 5 6; do echo $i; sleep 0.2; echo $i >&2; done'],
    opts));
    useQuietLimit(700);
    try {
      const r = await runClaude(['-p', '--model', MODEL], 'task');
      assert.equal(r.code, 0);
      assert.equal(r.out.trim().split('\n').length, 6);
    } finally { useSpawn(null); useQuietLimit(); }
  });

test('a command that ends without reading its input is told by its exit',
  async () => {
    useSpawn((_c, _args, opts) => spawn('sh', ['-c', 'exit 2'], opts));
    try {
      const r = await runClaude(['-p', '--model', MODEL],
        'x'.repeat(8 * 1024 * 1024));
      assert.equal(r.code, 2);
    } finally { useSpawn(null); }
  });

/** A stand-in seat command: it starts its own group, as the real one
 * does for its Claude command, then does `end`. */
function seatCommand(dir, end) {
  fs.mkdirSync(path.join(dir, 'tools'));
  fs.writeFileSync(path.join(dir, 'tools/claude-seat.mjs'), `
import { spawn } from 'node:child_process';
import fs from 'node:fs';
const p = spawn('sh', ['-c', ${JSON.stringify(hung(dir))}],
  { detached: true, stdio: 'ignore' });
fs.writeFileSync(${JSON.stringify(`${dir}/node`)}, String(process.pid));
${end}
`);
}
const senior = (root) => askSenior({ root, seat: 'creative-director',
  job: 'INT-silent', artifact: 'a', task: 'case' });

test('a hung seat command of the second read is killed with the group '
  + 'its own child made', { timeout: 20_000 }, async () => {
  const dir = tempDir('spawn-limit-');
  seatCommand(dir, 'setInterval(() => {}, 1000);');
  useQuietLimit(1500);
  try {
    await assert.rejects(senior(dir), silent);
    await gone([`${dir}/node`, `${dir}/seat`, `${dir}/under`]);
  } finally { useQuietLimit(); }
});

test('the seat command\'s silent exit is silence to the second read, '
  + 'any other exit is a failure', async () => {
  for (const [code, mute] of [[75, true], [1, false]]) {
    const dir = tempDir('spawn-limit-');
    fs.mkdirSync(path.join(dir, 'tools'));
    fs.writeFileSync(path.join(dir, 'tools/claude-seat.mjs'),
      `console.error('nothing'); process.exit(${code});`);
    await assert.rejects(senior(dir),
      (e) => Boolean(e.noAnswer) === mute && /nothing/.test(e.message));
  }
});

test('the support draft\'s own limit ends the group its seat made',
  { timeout: 20_000 }, async () => {
    const dir = tempDir('spawn-limit-');
    seatCommand(dir, 'setInterval(() => {}, 1000);');
    // a hung seat has given no answer: thrown on as silence
    await assert.rejects(seatCall({ root: dir, jobs: dir, job: 'INT-silent',
      role: 'copywriter', step: 'support', system: 's', task: {},
      limitMs: 1500 }),
    (e) => e.noAnswer === true && /time limit/.test(e.message));
    await gone([`${dir}/node`, `${dir}/seat`, `${dir}/under`]);
  });

test('the seat command\'s silent exit is silence to the Arabic gate seat',
  async () => {
    const dir = tempDir('spawn-limit-');
    fs.mkdirSync(path.join(dir, 'tools'));
    fs.writeFileSync(path.join(dir, 'tools/claude-seat.mjs'),
      'process.exit(75);');
    const seat = marketingClaudeSeat('second', { repo: dir, jobsRoot: dir,
      role: 'arabic-editor', step: 'gate', job: 'INT-silent' }, MODEL);
    await assert.rejects(seat.ask('t'), (e) => e.noAnswer === true);
  });

test('a signal that ends the run ends its command\'s group too',
  { timeout: 20_000 }, async () => {
    const dir = tempDir('spawn-limit-');
    const run = path.resolve(import.meta.dirname, 'lib');
    fs.writeFileSync(`${dir}/run.mjs`, `
import { spawn } from 'node:child_process';
import { runClaude } from ${JSON.stringify(`${run}/claude-run.mjs`)};
import { useSpawn } from ${JSON.stringify(`${run}/claude-spawn.mjs`)};
useSpawn((_c, _a, opts) => spawn('sh', ['-c',
  ${JSON.stringify(hung(dir))}], opts));
await runClaude(['-p', '--model', '${MODEL}'], 'task');
`);
    const p = spawn(process.execPath, [`${dir}/run.mjs`],
      { stdio: 'ignore' });
    const ended = new Promise((done) => p.on('close',
      (_c, signal) => done(signal)));
    while (!fs.existsSync(`${dir}/under`)
      || !fs.readFileSync(`${dir}/under`, 'utf8')) {
      await new Promise((r) => setTimeout(r, 10));
    }
    p.kill('SIGTERM');
    assert.equal(await ended, 'SIGTERM');
    await gone([`${dir}/seat`, `${dir}/under`]);
  });

test('killDescendants leaves the process itself', () => {
  assert.doesNotThrow(() => killDescendants(process.pid + 10_000_000));
});

// every file that may start the model, and why
const SPAWNERS = {
  'tools/lib/claude-spawn.mjs': 'the one start of the command',
  'tools/lib/claude-run.mjs': 'the plain seat run, under the quiet limit',
  'tools/lib/claude-ask.mjs': 'the seat with pictures, under the limit',
  'lab/w-pool-use/run.mjs': 'a filed proof script, run by hand only',
};

test('no model process is started outside the shared ways', () => {
  const top = path.resolve(import.meta.dirname, '..');
  const files = execFileSync('git', ['ls-files', '*.mjs', '*.js', '*.ts',
    '*.tsx'], { cwd: top, encoding: 'utf8' }).split('\n')
    .filter((f) => f && !/\.test\.|(^|\/)(tests|fixtures)\//.test(f));
  const starts = /spawnClaude\(|(spawn|execFile|exec)(Sync)?\(\s*['"`]claude\b/;
  const found = [];
  const bare = [];
  for (const f of files) {
    const at = path.join(top, f);
    if (!fs.existsSync(at)) continue;
    const text = fs.readFileSync(at, 'utf8');
    if (starts.test(text)) found.push(f);
    // an SDK session is read through heardFrom, which has the limit
    if (/from "@anthropic-ai\/claude-agent-sdk"/.test(text)
      && /(?<![.\w])query\(/.test(text) && !/heardFrom\(/.test(text)) {
      bare.push(f);
    }
  }
  assert.deepEqual(found.filter((f) => !SPAWNERS[f]), [],
    'starts the model outside the shared ways');
  assert.deepEqual(Object.keys(SPAWNERS).filter((f) => !found.includes(f)
    && f !== 'tools/lib/claude-spawn.mjs'), [], 'a stale allowance');
  assert.deepEqual(bare, [], 'an SDK session read without the limit');
});
