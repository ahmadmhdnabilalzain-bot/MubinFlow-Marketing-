import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const tool = fileURLToPath(new URL('./lessons-export.mjs', import.meta.url));

test('the file is read when no --out is given', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lessons-'));
  const file = path.join(dir, 'lessons.json');
  fs.writeFileSync(file, '[]');
  const r = spawnSync(process.execPath, [tool, file], { encoding: 'utf8',
    env: { ...process.env, TMPDIR: dir } });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.ok(fs.existsSync(path.join(dir, 'lesson-candidates.json')));
});
