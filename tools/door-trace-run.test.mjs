// The free door-trace run still passes the door's own rules (it went
// stale when a call had to name its service; W-ACCEPT-REOPEN).
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('the trace run files each call with its packs and rules', () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'trace-'));
  execFileSync(process.execPath, ['--import', 'tsx',
    'lab/w-t2-door/run.mjs', out], { cwd: ROOT, stdio: 'pipe' });
  const lines = fs.readFileSync(path.join(out, 'trace.jsonl'), 'utf8')
    .trim().split('\n').map((l) => JSON.parse(l));
  assert.deepEqual(lines.map((l) => l.outcome), ['ok', 'ok', 'breach']);
  for (const l of lines) {
    assert.ok(l.packs.length > 0, l.step);
    assert.ok(l.rules.version, l.step);
  }
});
