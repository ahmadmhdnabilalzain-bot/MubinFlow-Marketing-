// Kill at every file write of a real command, then two clean reruns, the
// second after the wait a talk sets on a call that died: the paid calls are
// those of a clean run and at most the one in flight.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { tempDir } from './cards-test-kit.mjs';

const repo = path.resolve(import.meta.dirname, '../..');
const dir = tempDir('paid-walk-');
fs.mkdirSync(path.join(dir, 'bin'));
fs.writeFileSync(path.join(dir, 'bin', 'claude'), `#!/bin/sh
exec '${process.execPath}' '${repo}/tools/tests/walk-stand.mjs' "$@"
`, { mode: 0o755 });
const KINDS = (process.env.WALK_KINDS ?? 'site,social,card').split(',');
const WIDE = Math.max(2, Math.min(6, os.cpus().length));
// a walk too long for one file is run in parts: writes PART, PART + OF, ...
const [PART, OF] = (process.env.WALK_PART ?? '1/1').split('/').map(Number);

/** Just past the talk clock's first wait, in minutes. */
const WOKEN = 11;

/** One run of `kind` in the world `at`, killed at write `kill`, `ahead`
 * minutes from now. */
function run(kind, at, kill = 0, ahead = 0) {
  const root = path.join(at, 'root');
  fs.mkdirSync(root, { recursive: true });
  const env = { ...process.env, PATH: `${path.join(dir, 'bin')}${
    path.delimiter}${process.env.PATH}`, WALK_ROOT: root,
    WALK_LOG: path.join(at, 'log'), WALK_COUNT: path.join(at, 'count'),
    WALK_KILL: String(kill), WALK_FIX: path.join(root, 'fix.json'),
    WALK_AHEAD: String(ahead),
    MF_JOBS_ROOT: path.join(root, 'jobs'),
    MF_SPEND_ROOT: path.join(root, 'spend'),
    MF_WARM_FILE: path.join(root, 'warm.json'),
    MARKETING_PAID_JOBS: path.join(root, 'paid'),
    ANTHROPIC_BASE_URL: 'http://127.0.0.1:9', NO_PROXY: '127.0.0.1' };
  delete env.NODE_TEST_CONTEXT;
  return new Promise((done) => {
    const p = spawn(process.execPath, ['--import', 'tsx', '--import',
      './tools/tests/walk-kill.mjs', 'tools/tests/walk-command.mjs', kind,
      root], { env, cwd: repo });
    let err = '';
    p.stderr.on('data', (d) => (err += d));
    p.on('close', (code, signal) => done({ code, signal, err }));
  });
}

const paid = (at) => (fs.existsSync(path.join(at, 'log'))
  ? fs.readFileSync(path.join(at, 'log'), 'utf8').split('\n')
    .filter(Boolean).length : 0);

/** Whether the run died with a send out and no id on disk: the one death
 * nothing can recover from, as the provider cannot be asked for it. */
function sentUnnamed(at) {
  const jobs = path.join(at, 'root', 'paid');
  const last = fs.existsSync(path.join(at, 'log'))
    ? fs.readFileSync(path.join(at, 'log'), 'utf8').trim().split('\n').at(-1)
    : '';
  return last.startsWith('picture ') && fs.existsSync(jobs)
    && fs.readdirSync(jobs).filter((n) => n.endsWith('.json')).some((n) => {
      const r = JSON.parse(fs.readFileSync(path.join(jobs, n), 'utf8'));
      return r.unknown === true && !r.job && !r.saved;
    });
}

/** Its honest end: nothing sent again, and the piece held with the words
 * that send a person to the provider's list. */
const heldHonestly = (at, last, before) => paid(at) === before
  && /sent, answer lost \(no answer came\)/.test(last.err);

const lines = (file) => fs.readFileSync(file, 'utf8').split('\n')
  .filter(Boolean).map((l) => JSON.parse(l));

/** What the logs of a finished run have wrong about its picture calls:
 * each picture sent is booked once in the usage log, and the spend ledger
 * holds the same answers, none missing and none twice. A run that died
 * before its send leaves a pending line for a call that never went. */
function ledgerFaults(at) {
  const all = fs.readdirSync(path.join(at, 'root'), { recursive: true })
    .map((n) => path.join(at, 'root', n)).filter((n) => n.endsWith('.jsonl'));
  const of = (test) => all.filter(test).flatMap(lines)
    .filter((l) => l.provider === 'fal' && l.outcome !== 'pending');
  const usage = of((f) => path.basename(f) === 'usage.jsonl');
  const spent = of((f) => path.basename(path.dirname(f)) === 'spend');
  const sent = fs.readFileSync(path.join(at, 'log'), 'utf8').split('\n')
    .filter((l) => l.startsWith('picture ')).length;
  const booked = usage.filter((l) => !l.corrects).map((l) => l.callId);
  const by = (rows) => rows.map((l) => l.callId).sort().join();
  return booked.length === sent && new Set(booked).size === sent
    && by(spent) === by(usage) ? []
    : [`sent ${sent}, booked ${booked.length}, usage ${usage.length}, `
      + `spend ${spent.length}`];
}

async function walk(kind) {
  const clean = path.join(dir, `${kind}-clean`);
  const first = await run(kind, clean);
  assert.equal(first.code, 0, first.err);
  const bought = paid(clean);
  const writes = Number(fs.readFileSync(path.join(clean, 'count'), 'utf8'));
  assert.ok(bought > 0 && writes > 0, `${kind}: ${bought} ${writes}`);
  const again = await run(kind, clean);
  assert.equal(again.code, 0, again.err);
  assert.equal(paid(clean), bought, `${kind}: a clean rerun bought`);
  assert.deepEqual(ledgerFaults(clean), [], `${kind}: a clean run's logs`);
  const bad = [];
  const lostAt = [];
  let next = PART;
  await Promise.all(Array.from({ length: WIDE }, async () => {
    while (next <= writes) {
      const k = next;
      next += OF;
      const at = path.join(dir, `${kind}-${k}`);
      await run(kind, at, k);
      const lost = sentUnnamed(at);
      const before = paid(at);
      await run(kind, at);
      const last = await run(kind, at, 0, WOKEN);
      const honest = lost && last.code !== 0
        && heldHonestly(at, last, before);
      if (honest) lostAt.push(k);
      const books = last.code === 0 ? ledgerFaults(at) : [];
      if (paid(at) > bought + 1 || (last.code !== 0 && !honest)
        || books.length) {
        bad.push({ write: k, paid: paid(at), clean: bought,
          end: last.code, books, why: last.err.split('\n')
            .find((l) => /Error/.test(l)) });
      }
    }
  }));
  return { writes, bought, lostAt: lostAt.sort((a, b) => a - b),
    bad: bad.sort((a, b) => a.write - b.write) };
}

for (const kind of KINDS) {
  test(`${kind}: killed at any write, nothing paid is bought again`,
    { timeout: 1_800_000 }, async () => {
      const got = await walk(kind);
      console.log(`${kind}: ${got.writes} writes, ${got.bought} paid, `
        + `held for a person at ${got.lostAt.join(' ') || 'none'}`);
      assert.deepEqual(got.bad, []);
      // only the death between the answer and the id on disk: the
      // record's own write and its move into place
      assert.ok(got.lostAt.length <= 2, `lost at ${got.lostAt.join(' ')}`);
    });
}
