// The command a stale business read prints runs as copied: the order
// file is one quoted word, whatever its name holds.
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { staleReadProblems } from './lib/read-brief.mjs';

test('a space and a $(...) in the order path stay one word', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mf-cmd-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const intake = path.join(dir, 'intake.json');
  fs.writeFileSync(intake, '{"version":2}');
  const file = path.join(dir, "a b's $(touch x)", 'order.json');
  const order = { intake: { kind: 'chat', file: intake },
    businessRead: { file: 'r.md', briefVersion: 1 } };
  const [line] = staleReadProblems(order, file);
  const command = line.slice(line.indexOf('node tools/'))
    .replace('node tools/visual-flow.mjs make', "printf '%s\\n'")
    .replace('<job>', 'J');
  const run = spawnSync('bash', ['-c', command], { cwd: dir,
    encoding: 'utf8' });
  assert.equal(run.status, 0, run.stderr);
  assert.equal(run.stdout.split('\n')[0], file);
  assert.equal(fs.existsSync(path.join(dir, 'x')), false);
});
