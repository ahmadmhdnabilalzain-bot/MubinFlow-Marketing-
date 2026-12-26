// Fifty rounds, four processes writing rows, releases and talks at once:
// nothing is lost and no row is there twice.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const WRITER = fileURLToPath(new URL('./fixtures/lock-writer.mjs',
  import.meta.url));
const ROUNDS = 50;
const NAMES = ['a', 'b', 'c', 'd'];

const run = (dir, me) => new Promise((done, fail) => {
  const child = spawn(process.execPath, ['--import', 'tsx', WRITER, dir, me,
    String(ROUNDS)], { stdio: ['ignore', 'ignore', 'pipe'] });
  let said = '';
  child.stderr.on('data', (d) => { said += d; });
  child.on('close', (code) => (code ? fail(new Error(said)) : done()));
});

test('four processes, fifty rounds: nothing lost, nothing twice',
  async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lock-proof-'));
    fs.mkdirSync(path.join(dir, 'people'));
    fs.writeFileSync(path.join(dir, 'people', 'releases.json'),
      JSON.stringify(Array.from({ length: ROUNDS * NAMES.length }, () => ({
        talk: 'J1/talk', by: 'A. Person', on: '2026-12-25' }))));
    await Promise.all(NAMES.map((me) => run(dir, me)));
    const json = (...p) => JSON.parse(fs.readFileSync(path.join(dir, ...p)));
    const all = NAMES.flatMap((me) => Array.from({ length: ROUNDS },
      (_, n) => `${me}-${n}`)).sort();
    assert.deepEqual(json('held.json').map((r) => r.matter).sort(), all);
    assert.deepEqual(json('people', 'held.json').map((r) => r.matter).sort(),
      all);
    assert.deepEqual(json('people', 'spent.json').map((r) => r.slot).sort(),
      all);
    assert.deepEqual(json('people', 'talks.json').map((t) => t.id).sort(), all);
  });
