// The second read runs its seat in a process of its own: it goes through
// the same store, and an answer the read cannot take is never kept.
import 'tsx';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { askSenior } from './lib/second-read.mjs';
import { writeCap } from './lib/usage.mjs';
import { tempDir } from './lib/cards-test-kit.mjs';

const root = path.resolve(import.meta.dirname, '..');
const dir = tempDir('paid-seat-');
const calls = path.join(dir, 'calls');
const say = path.join(dir, 'say');
fs.mkdirSync(path.join(dir, 'bin'));
fs.writeFileSync(calls, '');
fs.writeFileSync(path.join(dir, 'bin', 'claude'), `#!/usr/bin/env node
const fs = require("fs");
const a = process.argv.slice(2);
process.stdin.resume();
process.stdin.on("end", () => {
  fs.appendFileSync(${JSON.stringify(calls)}, "x");
  console.log(JSON.stringify({ type: "result", total_cost_usd: 0.01,
    result: fs.readFileSync(${JSON.stringify(say)}, "utf8"),
    session_id: "s", usage: {},
    modelUsage: { [a[a.indexOf("--model") + 1]]: {} } }));
});
`, { mode: 0o755 });
process.env.PATH = `${path.join(dir, 'bin')}${path.delimiter}${
  process.env.PATH}`;
process.env.MF_JOBS_ROOT = path.join(dir, 'jobs');
process.env.MF_SPEND_ROOT = path.join(dir, 'spend');
process.env.MF_WARM_FILE = path.join(dir, 'warm.json');
process.env.MF_USAGE_SERVICE = 'social-content';
writeCap(path.join(dir, 'jobs', 'internal', 'INT-arabic-gate'), 100);

const bought = () => fs.readFileSync(calls, 'utf8').length;
// the owner's one open scope (4vr) lets this seat run in a test
const SEAT = { job: 'INT-arabic-gate', step: 'gate-second-read' };
fs.writeFileSync(path.join(dir, 'task.md'), 'The case.');
const run = (task) => {
  const was = bought();
  fs.writeFileSync(path.join(dir, 'task.md'), task);
  const r = spawnSync('node', [path.join(root, 'tools/claude-seat.mjs'),
    '--model', 'claude-opus-5-6', '--task', path.join(dir, 'task.md'),
    '--out', path.join(dir, 'out.md'), '--job', SEAT.job, '--step',
    SEAT.step, '--role', 'creative-director', '--read', 'second-read'],
  { cwd: root, env: process.env, encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  return bought() - was;
};

test('a second read already paid is not paid again', () => {
  fs.writeFileSync(say, JSON.stringify({ road: 'another-road',
    words: 'Mend it.' }));
  assert.equal(run('The case.'), 1);
  assert.equal(run('The case.'), 0);
});

test('an answer the read cannot take is asked again', () => {
  fs.writeFileSync(say, 'no road here');
  assert.equal(run('Another case.'), 1);
  assert.equal(run('Another case.'), 1);
});

test('the second read says who reads its answer', async () => {
  // a stand-in seat tool keeps what it was started with and answers
  const at = path.join(dir, 'stub');
  fs.mkdirSync(path.join(at, 'tools'), { recursive: true });
  fs.writeFileSync(path.join(at, 'tools', 'claude-seat.mjs'), `
import fs from 'node:fs';
const a = process.argv.slice(2);
fs.writeFileSync('argv.json', JSON.stringify(a));
fs.writeFileSync(a[a.indexOf('--out') + 1],
  '{"road":"another-road","words":"Mend it."}');
`);
  const got = await askSenior({ root: at, seat: 'creative-director',
    job: SEAT.job, artifact: 'brief', task: 'A third case.' });
  assert.equal(got.road, 'another-road');
  const argv = JSON.parse(fs.readFileSync(path.join(at, 'argv.json'),
    'utf8'));
  assert.equal(argv[argv.indexOf('--read') + 1], 'second-read');
});
