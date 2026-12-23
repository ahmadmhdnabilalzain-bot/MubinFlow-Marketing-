import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { applyToFiles } from './lib/arabic-apply.mjs';

test('text held by two files is refused with neither changed', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'apply-'));
  const files = ['a.ts', 'b.ts'].map((n) => path.join(dir, n));
  for (const f of files) fs.writeFileSync(f, 'const x = "نص";\n');
  assert.throws(() => applyToFiles(files, 'نص', 'نص جديد'), /in 2 of 2/);
  for (const f of files) {
    assert.equal(fs.readFileSync(f, 'utf8'), 'const x = "نص";\n');
  }
});
