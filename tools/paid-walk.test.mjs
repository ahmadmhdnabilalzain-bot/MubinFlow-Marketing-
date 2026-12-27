// Kill at every file write of a real command, then two clean reruns: the
// paid calls are those of a clean run and at most the one in flight.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { tempDir } from './lib/cards-test-kit.mjs';

const repo = path.resolve(import.meta.dirname, '..');
const dir = tempDir('paid-walk-');
fs.mkdirSync(path.join(dir, 'bin'));
fs.writeFileSync(path.join(dir, 'bin', 'claude'), `#!/bin/sh
exec '${process.execPath}' '${repo}/tools/tests/walk-stand.mjs' "$@"
`, { mode: 0o755 });
const KINDS = (process.env.WALK_KINDS ?? 'site,social,card').split(',');
const WIDE = Math.max(2, Math.min(6, os.cpus().length));

/** One run of `kind` in the world `at`, killed at write `kill`. */
function run(kind, at, kill = 0) {
  const root = path.join(at, 'root');
  fs.mkdirSync(root, { recursive: true });
  const env = { ...process.env, PATH: `${path.join(dir, 'bin')}${
    path.delimiter}${process.env.PATH}`, WALK_ROOT: root,
    WALK_LOG: path.join(at, 'log'), WALK_COUNT: path.join(at, 'count'),
    WALK_KILL: String(kill), WALK_FIX: path.join(root, 'fix.json'),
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

async function walk(kind) {
  const clean = path.join(dir, `${kind}-clean`);
  const first = await run(kind, clean);
  assert.equal(first.code, 0, first.err.slice(-1500));
  const bought = paid(clean);
  const writes = Number(fs.readFileSync(path.join(clean, 'count'), 'utf8'));
  assert.ok(bought > 0 && writes > 0, `${kind}: ${bought} ${writes}`);
  const again = await run(kind, clean);
  assert.equal(again.code, 0, again.err.slice(-1500));
  assert.equal(paid(clean), bought, `${kind}: a clean rerun bought`);
  const bad = [];
  let next = 1;
  await Promise.all(Array.from({ length: WIDE }, async () => {
    while (next <= writes) {
      const k = next++;
      const at = path.join(dir, `${kind}-${k}`);
      await run(kind, at, k);
      await run(kind, at);
      const last = await run(kind, at);
      if (paid(at) > bought + 1 || last.code !== 0) {
        bad.push({ write: k, paid: paid(at), clean: bought,
          end: last.code, why: last.err.split('\n')
            .find((l) => /Error/.test(l)) });
      }
    }
  }));
  return { writes, bought, bad: bad.sort((a, b) => a.write - b.write) };
}

for (const kind of KINDS) {
  test(`${kind}: killed at any write, nothing paid is bought again`,
    { timeout: 1_800_000 }, async () => {
      const got = await walk(kind);
      console.log(`${kind}: ${got.writes} writes, ${got.bought} paid`);
      assert.deepEqual(got.bad, []);
    });
}
