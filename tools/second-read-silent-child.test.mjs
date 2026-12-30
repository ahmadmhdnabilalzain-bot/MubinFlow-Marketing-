// The second read's seat runs in a process of its own: where its client
// gives nothing, or says it is only too busy, the caller hears silence;
// a refusal of the request is a failure.
import 'tsx';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { askSenior, SILENT_EXIT } from './lib/second-read.mjs';
import { isSilence } from './lib/seat-silence.mjs';
import { writeCap } from './lib/usage.mjs';
import { tempDir } from './lib/cards-test-kit.mjs';

const root = path.resolve(import.meta.dirname, '..');
const dir = tempDir('silent-child-');
const says = path.join(dir, 'says');
fs.mkdirSync(path.join(dir, 'bin'));
fs.writeFileSync(path.join(dir, 'bin', 'claude'), `#!/usr/bin/env node
const fs = require("fs");
process.stdin.resume();
process.stdin.on("end", () => {
  const status = Number(fs.readFileSync(${JSON.stringify(says)}, "utf8"));
  if (status) console.log(JSON.stringify({ type: "result", is_error: true,
    api_error_status: status, result: "no" }));
  process.exit(1);
});
`, { mode: 0o755 });
process.env.PATH = `${path.join(dir, 'bin')}${path.delimiter}${
  process.env.PATH}`;
process.env.MF_JOBS_ROOT = path.join(dir, 'jobs');
process.env.MF_SPEND_ROOT = path.join(dir, 'spend');
process.env.MF_WARM_FILE = path.join(dir, 'warm.json');
process.env.MF_USAGE_SERVICE = 'social-content';
writeCap(path.join(dir, 'jobs', 'internal', 'INT-arabic-gate'), 100);

/** The child run by hand, on the one step a test may run. */
const child = (status) => {
  fs.writeFileSync(says, String(status));
  const task = path.join(dir, 'task.md');
  fs.writeFileSync(task, `Case ${status}.`);
  return spawnSync('node', [path.join(root, 'tools/claude-seat.mjs'),
    '--model', 'claude-opus-5-6', '--task', task, '--out',
    path.join(dir, 'out.md'), '--job', 'INT-arabic-gate', '--step',
    'gate-second-read', '--role', 'creative-director', '--read',
    'second-read'], { cwd: root, env: process.env, encoding: 'utf8' });
};

for (const [name, status, exit] of [['nothing at all', 0, SILENT_EXIT],
  ['too busy', 529, SILENT_EXIT], ['a refused request', 400, 1]]) {
  test(`a seat child that gives ${name}`, () => {
    const got = child(status);
    assert.equal(got.status, exit, got.stderr);
  });
}

test('the second read hears the child\'s silence, not its failure',
  async () => {
    // a stand-in seat tool that only ends with the code it is told
    const at = path.join(dir, 'stub');
    fs.mkdirSync(path.join(at, 'tools'), { recursive: true });
    for (const [code, silent] of [[SILENT_EXIT, true], [1, false]]) {
      fs.writeFileSync(path.join(at, 'tools', 'claude-seat.mjs'),
        `process.exit(${code});\n`);
      await assert.rejects(askSenior({ root: at, seat: 'creative-director',
        job: 'INT-arabic-gate', artifact: 'brief', task: 'A case.' }),
      (e) => isSilence(e) === silent);
    }
  });
